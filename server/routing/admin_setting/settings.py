from fastapi import APIRouter
from fastapi import File, UploadFile, Form
admin_settings = APIRouter(prefix="/admin_setting", tags=["Admin_setting"])
from model.body.payload.add_friend import AddFriend,UserInfo,ReqResponseInfo,ChnageAccessElement,AddAccessPath
from typing import Optional
from data.controller.get_item import getItem
from data.controller.savePathActivity import savePathActivity,addAccessPath,deleteAccessPath,updateAccessPath
from data.controller.getPathActivity import getPathActivity

@admin_settings.post("/get_info")
def get_path_info_and_request(body:UserInfo = Form(...)):
    fstCheck  = getItem(email=body.email,username=body.id)
    if fstCheck ==None:
            return {
        "request_item":[],
        "success":False
            }
    else:
        if fstCheck['role']=='USER':
                return {
                     "request_item":[],
                     "success":False
                         }
    getchatItems = getItem()
    filtered_data = []
    for item in getchatItems['data']:
        if   item.get("request") is  True:
            filtered_data.append(item)

    pathItems = getPathActivity()
    return {
        "request_item":filtered_data,
        "path_items":pathItems["data"]
    }


@admin_settings.post("/responseOfReq")
def response_of_request(body:ReqResponseInfo = Form(...)):
    
     fstCheck  = getItem(email=body.email,username=body.username)
     if fstCheck ==None:
             return {
         "success":False
             }
     else:
        if fstCheck['role']=='USER':
                return {
                     "success":False
                         }
     new_users = []
     listOfUsers = getItem()
     for item in listOfUsers['data']:
              if   item.get("email") ==  body.t_email and item.get("username") ==  body.t_username:
                    if body.accept:
                          
                          tempdata = item
                          tempdata['request'] = False
                          tempdata['block'] = False
                          new_users.append(tempdata)
                          savePathActivity({"email":body.t_email,"username":body.t_username,"img":None})
              else:
                  new_users.append(item)  
     with open(f"data/database/users/data.json","w") as  file:
           import json
           json.dump({"data":new_users}, file, indent=4)
     getchatItems = getItem()
     filtered_data = []
     for item in getchatItems['data']:
         if   item.get("request") is  True:
             filtered_data.append(item)
     pathItems = getPathActivity()
     return {
         "request_item":filtered_data,
        "path_items":pathItems["data"]

    }





@admin_settings.post("/add_access_path")
def pathAccessPath(body:AddAccessPath = Form(...)):
      fstCheck  = getItem(email=body.email,username=body.username)
      if fstCheck ==None:
              return {
          "success":False
              }
      else:
          if fstCheck['role']=='USER':
                  return {
                       "success":False                       
                       }
      
      result  = addAccessPath({
            "email":body.t_email,
            "username":body.t_username,
      },body.value)

      return {
        "path_items":result['data']
        }
      
      


@admin_settings.post("/delete_access_path")
def deletePath(body:AddAccessPath = Form(...)):
      fstCheck  = getItem(email=body.email,username=body.username)
      if fstCheck ==None:
              return {
          "success":False
              }
      else:
          if fstCheck['role']=='USER':
                  return {
                       "success":False                       
                       }
      
      result  = deleteAccessPath({
            "email":body.t_email,
            "username":body.t_username,
      },body.value)

      return {
        "path_items":result['data']
        }
      
      

@admin_settings.post("/chagestatus")
def updatePathinfo(body:AddAccessPath = Form(...)):
      print(body)
      fstCheck  = getItem(email=body.email,username=body.username)
      if fstCheck ==None:
              return {
          "success":False
              }
      else:
          if fstCheck['role']=='USER':
                  return {
                       "success":False                       
                       }
      
      result  = updateAccessPath({
            "email":body.t_email,
            "username":body.t_username,
            "index":body.value
      },body.id)

      return {
        "path_items":result['data']
        }