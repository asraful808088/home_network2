

@echo off


echo Killing process 
taskkill /PID 2628 /F /T

echo Restarting Uvicorn server...

start "" uvicorn main:app --reload --port 9102

echo Done.