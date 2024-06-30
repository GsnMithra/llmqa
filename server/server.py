import bcrypt
from fastapi import FastAPI, APIRouter
from fastapi.responses import JSONResponse
from routes.service import service
from fastapi.middleware.cors import CORSMiddleware

server = FastAPI ()
server.include_router (service, prefix='/api/service')

server.add_middleware (
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@server.get ('/')
async def root ():
    return { 'message': 'Hello World' }

if __name__ == '__main__':
    import uvicorn
    uvicorn.run ("server:server",
                 host='localhost',
                 port=3001)