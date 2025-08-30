import mimetypes
import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
import subprocess
from fastapi import Body, FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import StreamingResponse
from routing.includes import router_includer
from socketModule.wsocket import ConnectionManager
import signal
app = FastAPI()
manager = ConnectionManager()
import psutil



def iterfile(file_path: str):
    with open(file_path, mode="rb") as file:
        while chunk := file.read(1024 * 1024):
            yield chunk





app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"], 
)

router_includer(app)

@app.get("/")
def root():
    return {"success": True}

@app.get("/shutdown")
def shutdown():
    current_pid = os.getpid()
    parent_pid = psutil.Process(current_pid).ppid()
    subprocess.run(["taskkill", "/PID", str(parent_pid), "/F", "/T"])

@app.get("/restart")
def restart():
       subprocess.Popen(f'start "" restart.bat {parent_pid}', shell=True)



       




@app.post("/media")
def get_media(data: dict = Body(...)):
    filename = data.get("filename")
    path = data.get("path")
    file_path = f"{path}\\{filename}"
    mime_type, _ = mimetypes.guess_type(file_path)
    return StreamingResponse(
        iterfile(file_path),
        media_type=mime_type or "application/octet-stream"
    )















app.mount("/file", StaticFiles(directory="file"), name="file")
def restartBuilder(code=92220):
    code  = f"""

@echo off


echo Killing process 
taskkill /PID {code} /F /T

echo Restarting Uvicorn server...

start "" uvicorn main:app --reload --port 9102

echo Done."""
    return code
with open("restart.bat", "w") as f:
    current_pid = os.getpid()
    parent_pid = psutil.Process(current_pid).ppid()
    f.write(str(restartBuilder(parent_pid)))




@app.websocket("/ws/{username}")
async def websocket_endpoint(websocket: WebSocket, username: str):
    await manager.connect(websocket, username)
    
    import json
    await manager.broadcast(json.dumps({"type": "init-b"}))

    try:
        while True:
            data = await websocket.receive_text()
            await manager.send_personal_message(data, websocket)
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        await manager.broadcast(json.dumps({"type": "disconnect"}))
