# AI-Driven Document QA System

This project is a full-stack application that allows users to upload PDF documents, process them for text extraction, and then ask questions based on the content of the uploaded documents. The backend is built with FastAPI, while the frontend is developed using React.js. The application uses AWS S3 for document storage, and LangChain for text processing and retrieval.

Demo video: [Click Here](https://streamable.com/g6ecgv)

## Table of Contents
- [Overview](#overview)
- [Architecture](#architecture)
- [Setup Instructions](#setup-instructions)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [API Documentation](#api-documentation)

## Overview

The application allows users to:
1. Upload PDF documents.
2. Store these documents in AWS S3.
3. Extract and process the text from these documents.
4. Ask questions based on the content of the documents.
5. Retrieve answers using an AI-driven QA system.

## Architecture

- **Frontend**: Built with React.js.
- **Backend**: Built with FastAPI.
- **Storage**: AWS S3 for storing PDF files.
- **Text Processing**: LangChain for text splitting and retrieval.
- **Database**: Chroma for storing and retrieving document vectors.
- **LLM**: OpenAI for generating responses.

## Setup Instructions

### Backend Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/gsnmithra/llmqa.git
   cd llmqa
   ```

2. **Create and activate a virtual environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate   # On Windows use `venv\Scripts\activate`
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**:
   Create a `.env` file in the backend directory with the following content:
   ```env
   AWS_ACCESS_KEY_ID=your_aws_access_key_id
   AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
   AWS_REGION=your_aws_region
   S3_BUCKET_NAME=your_s3_bucket_name
   ```

5. **Run the FastAPI application**:
   ```bash
   python server/server.py
   ```

### Frontend Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run the React application**:
   ```bash
   npm run dev
   ```

## API Documentation

### POST /upload

Upload a PDF document.

- **Request**:
  - Method: POST
  - URL: `/upload`
  - Headers: `Content-Type: multipart/form-data`
  - Body: `file` (UploadFile)

- **Response**:
  - Status: 200
  - Body: 
    ```json
    {
      "message": "File uploaded successfully",
      "session": "session_id"
    }
    ```

### POST /question

Ask a question based on the uploaded document.

- **Request**:
  - Method: POST
  - URL: `/question`
  - Headers: `Content-Type: application/json`
  - Body:
    ```json
    {
      "session": "session_id",
      "question": "Your question here"
    }
    ```

- **Response**:
  - Status: 200
  - Body: 
    ```json
    {
      "session": [
        {
          "question": "Your question here",
          "answer": "Answer from the AI"
        }
      ],
      "llm_response": "Answer from the AI"
    }
    ```

### POST /sessions

Retrieve session context.

- **Request**:
  - Method: POST
  - URL: `/sessions`
  - Headers: `Content-Type: application/json`
  - Body:
    ```json
    {
      "session": "session_id"
    }
    ```

- **Response**:
  - Status: 200
  - Body: 
    ```json
    {
      "session": [
        {
          "question": "Previous question",
          "answer": "Previous answer"
        },
        ...
      ]
    }
    ```

### DELETE /delete

Delete a session and its associated data.

- **Request**:
  - Method: DELETE
  - URL: `/delete`
  - Headers: `Content-Type: application/json`
  - Body: `session` (string)

- **Response**:
  - Status: 200
  - Body: 
    ```json
    {
      "message": "Session deleted successfully"
    }
    ```