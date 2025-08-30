from fastapi import APIRouter
from fastapi import File, UploadFile, Form
chat_router = APIRouter(prefix="/chat", tags=["Chat"])
from model.body.payload.add_friend import AddFriend,User_id
from typing import Optional
from data.controller.get_chat_items import getMsgItem,getChatInboxitem


@chat_router.get("/get_conv")
def get_chat_user(target:str,from_t:str):
    getchatItems = getMsgItem(target,from_t)
    
    return {
        "chats":getchatItems[0],
        "info":getchatItems[1]
    }



@chat_router.post("/send_msg")
def add_friend(body:AddFriend = Form(...)):
    # print(body.age)
    return {
        "success":True
    }



@chat_router.post("/get_inbox_items")
def add_friend(body:User_id = Form(...)):
    items =  getChatInboxitem(body.id)
    if items:
        return {
            "success":True,
            "item":items
        }
    else:
        return {
            "success":True
        }
