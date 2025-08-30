from fastapi import APIRouter
from typing import Optional
from fastapi import File, UploadFile, Form , HTTPException,status
import json
from model.body.payload.add_user import UserMetadata
from pydantic import ValidationError
from model.validation.add_user import UserForm
from fastapi.responses import JSONResponse
from model.body.payload.add_friend import DeleteBotname,UpdateChatBot
from data.controller.saveuser import saveuser
from model.validation.check_user import check_auth
from data.controller.get_item import getItem
from utils.zip_to_unzip import unzip_and_remove,check_required_structure,clear_folder_contents,write_json,read_json
bot_route = APIRouter(prefix="/bot",tags=["BOT"])


@bot_route.post("/add_bot")
async def add_bot(
    file: UploadFile = File(...)
):  
    
    filename = file.filename
    path_with_filename = f'chat_models\pack'
    config_filename = f'conf.json'
    if filename.endswith(".zip"):
        contents = await file.read()
        with open(f"{path_with_filename}/{file.filename}", "wb") as f:
            f.write(contents)
        unzip_and_remove(f"{path_with_filename}/{file.filename}")
        result  = check_required_structure(f"{path_with_filename}/{file.filename.replace('.zip','')}")
        list_of_items = []
        if  result["valid"]:
            result2  = read_json(config_filename)
            result2['bot_list'].append( {
                  "name": file.filename.replace('.zip',''),
                  "active":True,
                  "user":False,
                  "admin":False,
                  "counts":result['folder_item_counts']
                })
            for item in  result2['bot_list']:
                list_of_items.append(item)
            write_json(config_filename,result2)
            return {"success": True, "filename": file.filename,"items":list_of_items}
        else:
            clear_folder_contents(f"{path_with_filename}/{file.filename.replace('.zip','')}")
            return {"success": False, "filename": file.filename}

        
    else:
        return {"success": False, "filename": file.filename}
    



@bot_route.get("/get_c_bots")
def get_c_bots():
    list_of_items = []
    config_filename = f'conf.json'
    result2  = read_json(config_filename)
    for item in  result2['bot_list']:
        list_of_items.append(item)
    return {"success": True, "filename": "file.filename","items":list_of_items}



@bot_route.post("/delete_bot")
def bot_delete(body:DeleteBotname = Form(...)):
    list_of_items = []
    config_filename = f'conf.json'
    result2  = read_json(config_filename)
    for item in  result2['bot_list']:
        if body.name != item['name']:
            list_of_items.append(item)
    result2['bot_list'] = list_of_items
    write_json(config_filename,result2)
    return {"success": True,"items":list_of_items}



@bot_route.put("/update")
def bot_delete(body:UpdateChatBot = Form(...)):
    list_of_items = []
    config_filename = f'conf.json'
    result2  = read_json(config_filename)
    for item in  result2['bot_list']:
        if body.name == item['name'] and body.key != 'active':
            dist_n = item
            if body.key == 'user':
                 dist_n['user'] = dist_n['user'] == False
            elif body.key == 'admin':
                 dist_n['admin'] = dist_n['admin'] == False
            list_of_items.append(dist_n)
        else:
            if body.key == 'active' and body.name == item['name']:
                item['active'] = item['active'] ==  False
            else:
                item['active'] = False
            list_of_items.append(item)
        result2['bot_list'] = list_of_items
        write_json(config_filename,result2)
    return {"success": False ,"items":list_of_items}
