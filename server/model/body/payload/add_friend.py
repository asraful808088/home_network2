from pydantic import BaseModel
from typing import Optional
class AddFriend(BaseModel):
    name: Optional[str] = None
    email: str
    age: int

class User_id(BaseModel):
    id: str

class UserInfo(BaseModel):
    email: str  = None
    id: str  = None


class ReqResponseInfo(BaseModel):
    email: str  = None
    username: str  = None
    accept: bool  = None
    t_email:str = None
    t_username:str = None
    
class ChnageAccessElement(BaseModel):
    email: str  = None
    username: str  = None
    t_email:str = None
    t_username:str = None
    index:str = None
    value:str = None

class AddAccessPath(BaseModel):
    email: str  = None
    username: str  = None
    t_email:str = None
    t_username:str = None
    value:str = None
    id:str = None




class ChatSendInfo(BaseModel):
   from_t:str
   to:str
   txt:Optional[str] = None
   id:Optional[str] = None
   react:Optional[str] = None
   select_list:Optional[str] = None
   is_forword:Optional[bool] = False
   time:int
   
class DeleteBotname(BaseModel):
    name: str  = None

class UpdateChatBot(BaseModel):
    name: str  = None
    key: str  = None
    value: bool  = None