import os
import json
import boto3
from dotenv import load_dotenv

from uuid import uuid4
from pydantic import BaseModel

from fastapi.responses import JSONResponse
from fastapi import APIRouter, File, UploadFile, HTTPException

from langchain.vectorstores import Chroma
from langchain.embeddings import OpenAIEmbeddings
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.llms import OpenAI
from langchain.chains import RetrievalQA
from langchain.document_loaders import PyMuPDFLoader

load_dotenv ()

AWS_ACCESS_KEY_ID = os.getenv ('AWS_ACCESS_KEY_ID')
AWS_SECRET_ACCESS_KEY = os.getenv ('AWS_SECRET_ACCESS_KEY')
AWS_REGION = os.getenv ('AWS_REGION')
S3_BUCKET_NAME = os.getenv ('S3_BUCKET_NAME')

service = APIRouter ()

s3_client = boto3.client (
    's3',
    aws_access_key_id=AWS_ACCESS_KEY_ID,
    aws_secret_access_key=AWS_SECRET_ACCESS_KEY,
    region_name=AWS_REGION
)

embedding = OpenAIEmbeddings ()
splitter = RecursiveCharacterTextSplitter (chunk_size=1000,
                                           chunk_overlap=200)
sessions = {}
session_contexts = {}

class QuestionRequest (BaseModel):
    session: str
    question: str

class SessionRequest (BaseModel):
    session: str

@service.post ('/sessions')
def get_sessions (session: SessionRequest):
    entry = session.session.replace ('"', '')
    return JSONResponse (content={"session": session_contexts.get (entry)})

@service.delete ('/delete')
async def delete_session (session: str):
    del sessions[session]
    del session_contexts[session]
    
    persist_directory = f'db/{session}'
    if os.path.exists (persist_directory):
        os.system (f'rm -rf {persist_directory}')
    
    try:
        s3_client.delete_object (
            Bucket=S3_BUCKET_NAME,
            Key=f'{session}.pdf'
        )
        
        return JSONResponse (content={"message": "Session deleted successfully"})
    except Exception as e:
        raise HTTPException (status_code=400, detail=str(e))

@service.post ('/upload')
async def upload_file (file: UploadFile = File(...)):
    session = str (uuid4 ())
    
    if file.filename.split ('.')[-1] != 'pdf':
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    try:
        s3_client.upload_fileobj (
            file.file,
            S3_BUCKET_NAME,
            f'{session}.pdf'
        )
        
        response = s3_client.get_object (
            Bucket=S3_BUCKET_NAME,
            Key=f'{session}.pdf'
        )
        
        file_content = response['Body'].read ()
        with open (file.filename, 'wb') as f:
            f.write (file_content)
            
        loader = PyMuPDFLoader (file.filename)
        documents = loader.load ()
        texts = splitter.split_documents (documents)
        
        os.remove (file.filename)
        
        persist_directory = f'db/{session}'
        vectordb = Chroma.from_documents (
            documents=texts, 
            embedding=embedding,
            persist_directory=persist_directory
        )
        
        vectordb.persist ()
        sessions[session] = persist_directory
        
        return JSONResponse (content={
            'message': 'File uploaded successfully', 
            'session': session
        })
    except Exception as e:
        raise HTTPException (status_code=400, detail=str(e))

@service.post ('/question')
async def ask_question (question: QuestionRequest):
    try:
        persist_directory = sessions.get (question.session)
        if not persist_directory:
            raise HTTPException (status_code=400, detail="Session not found")
        
        vectordb = Chroma (
            persist_directory=persist_directory, 
            embedding_function=embedding
        )
        
        retriever = vectordb.as_retriever (search_kwargs={
            "k": 3
        })
        
        chain = RetrievalQA.from_chain_type (
            llm=OpenAI (), 
            chain_type="stuff", 
            retriever=retriever, 
            return_source_documents=True
        )

        if question.session not in session_contexts:
            session_contexts[question.session] = list ()
        
        session_contexts[question.session].append ({
            'question': question.question,
            'answer': ''
        })
        
        concrete_question = ''
        for context in session_contexts[question.session]:
            for key, value in context.items ():
                concrete_question += f'{key}: {value}\n'
        
        llm_response = chain (concrete_question)
        llm_response = llm_response['result'].strip ()
        
        answer = llm_response
        session_contexts[question.session][-1]['answer'] = answer
    
        return JSONResponse (content={ "session": session_contexts[question.session], "llm_response": llm_response })
    except Exception as e:
        raise HTTPException (status_code=400, detail=str(e))