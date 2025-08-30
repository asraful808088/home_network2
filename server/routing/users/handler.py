from fastapi import APIRouter
from typing import Optional
from fastapi import File, UploadFile, Form , HTTPException,status
import json
from model.body.payload.add_user import UserMetadata
from pydantic import ValidationError
from model.validation.add_user import UserForm
from fastapi.responses import JSONResponse
user_router = APIRouter(prefix="/user",tags=["User"])
from data.controller.saveuser import saveuser
from model.validation.check_user import check_auth
from data.controller.get_item import getItem




@user_router.get("/getusers")
async def getusers():
    items = getItem()
    list_of_items = []
    for item in items["data"]:
       list_of_items.append({  
           "id":item["_id"],
           "email":item["email"],
           "username":item["username"],
       })
    return { "success":False,"items":list_of_items}
        


@user_router.post("/login")
async def login(email: str = Form(None) ,username: str = Form(None), password: str = Form(...)):
    result  = check_auth(email,username,password)
    if result:
        if result['request'] == False: 
            if result['block'] == False:
                del result["password"]
                return {"token":result}
            else:
                return { "success":False,"msg":"Your account is currently blocked, so you cannot access it."}
        else:
            return { "success":False,"msg":"Wait for appropriate information."}
            
    else:
        return { "success":False,"msg":"Authentication Failed" }
    
  
    
@user_router.post("/check_token")
async def login(email: str = Form(None) ,username: str = Form(None), id: str = Form(...)):
    result  = check_auth(email,username,None,id)
    if result:
        if result['request'] == False:
            if result['block'] == False:
                del result["password"]
                return {"token":result}
            else:
                return { "success":False}
        else:
            return { "success":False}
    else:
        return { "success":False}



@user_router.post("/add_user")
async def add_account(
    username: Optional[str] = Form(None), 
    email: Optional[str] = Form(None), 
    password: Optional[str] = Form(None), 
    co_password: Optional[str] = Form(None), 
    file: UploadFile = File(None)
):

   
    try:
        user_data = UserForm(
            username=username,
            email=email,
            password=password,
            co_password=co_password
        )
        saveuser({
            "username":user_data.username,
            "email":user_data.email,
            "password":user_data.password,

        })
    
    except Exception as e:
        print(e)
        error_map = {
            err["loc"][-1]: err["msg"]
            for err in e.errors()
        }
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "errors": error_map
            }
        )


    








    return {
        "success":True
    }