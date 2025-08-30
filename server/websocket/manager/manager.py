
from fastapi import  WebSocket
from typing import List
import json
import asyncio
import uuid
from data.controller.save_chat_items import saveChat
import struct
import re
from json import loads
from typing import List, Dict, Union
from utils.buffer_ex import split_by_zeros
from utils.filesystem.filesystem import getFileInfoByPath,fileSystemOps
import base64

from data.controller.getPathActivity import getPathActivity 





def is_valid_path(access_path, current_path):
    import os
    access_path = os.path.abspath(access_path.replace("**", "")).lower()
    current_path = os.path.abspath(current_path).lower()
    return current_path.startswith(access_path)





















def parse_message(msg: bytes) -> List[Dict[str, Union[str, bytes, Dict]]]:
    # Pattern to match either:
    # 1. Simple text (no metadata)
    # 2. Text with metadata (starts with $ and % markers)
    # 3. File with metadata (starts with letter then \x00)
    pattern = re.compile(
        rb'(?:'
        rb'(?P<simple_text>[^$\x00a-z][^$%\x00]*)'  # Simple text
        rb'|'
        rb'\$(?P<text_meta1>\x00.{4}\{.+?\})'  # Text metadata part 1
        rb'\%(?P<text_meta2>\x00.{4}\{.+?\})'  # Text metadata part 2
        rb'(?P<text_content>[^$%\x00]*)'  # Text content
        rb'|'
        rb'(?P<file_start>[a-z])\x00'  # File type indicator
        rb'(?P<file_meta_len>.{4})'  # File metadata length (4 bytes)
        rb'(?P<file_meta>\{.+?\})'  # File metadata (JSON)
        rb'(?P<file_content>.+?)'  # File content (non-greedy)
        rb'(?=\$|%|[a-z]\x00|\Z)'  # Lookahead for next message
        rb')',
        re.DOTALL
    )
    
    results = []
    for match in pattern.finditer(msg):
        if match.group('simple_text'):
            # Simple text message
            content = match.group('simple_text').decode('utf-8', errors='replace')
            results.append({
                'type': 'text',
                'content': content,
                'metadata': None
            })
        
        elif match.group('text_meta1') and match.group('text_meta2'):
            # Text message with metadata
            try:
                meta1 = json.loads(match.group('text_meta1')[5:].decode('utf-8'))
                meta2 = json.loads(match.group('text_meta2')[5:].decode('utf-8'))
                content = match.group('text_content').decode('utf-8', errors='replace')
                
                results.append({
                    'type': 'text',
                    'content': content,
                    'metadata': {**meta1, **meta2}
                })
            except (json.JSONDecodeError, UnicodeDecodeError) as e:
                print(f"Error parsing text metadata: {e}")
        
        elif match.group('file_start'):
            # File message
            try:
                meta_len = int.from_bytes(match.group('file_meta_len'), 'little')
                meta = json.loads(match.group('file_meta').decode('utf-8'))
                content = match.group('file_content')
                
                # Verify length matches metadata
                if 'length' in meta and len(content) != meta['length']:
                    print(f"Warning: Content length {len(content)} doesn't match metadata {meta['length']}")
                
                results.append({
                    'type': meta.get('type', 'file'),
                    'content': content,
                    'metadata': meta
                })
            except (json.JSONDecodeError, UnicodeDecodeError, KeyError) as e:
                print(f"Error parsing file metadata: {e}")
    
    return results


class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.active_connections_info: List = []
        self.usernames: dict[WebSocket, str] = {}
        self.tmpmsg: dict[WebSocket, dict]  = {}

    async def connect(self, websocket: WebSocket, username: str):
        await websocket.accept()
        self.active_connections.append(websocket)
        self.usernames[websocket] = {"username":username}
        self.tmpmsg[websocket] = {}

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            del self.usernames[websocket]
            del self.tmpmsg[websocket]
        asyncio.create_task(self.broadcast_disconnect_notice(websocket))
    
    def messageScm(self,msg=None,f=None,t=None,role="user",send_time=None,target=[]):
        return {
            "id":str(uuid.uuid1()),
            "username":f["username"],
            "img":f["img"],
            "msg":msg,
            "send_time":send_time,
            "role":role,
            "react":None,
            "is_forword":False,
            "target":target,
            "user_1_access":{
                "id":f["id"],
                "access":True,
                "img":f["img"]
            },
            "user_2_access":{
                "id":t["id"],
                "access":True,
                "img":t["img"]
            },
        }
    
    async def broadcast_disconnect_notice(self, websocket: WebSocket):
        disconnected = []
        list_of_active_obj = []
        for item in  self.usernames:
            list_of_active_obj.append(self.usernames[item])
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps({"list_of_users":list_of_active_obj,"type":"init"}))
            except Exception as e:
                disconnected.append(connection)
        for conn in disconnected:
            self.active_connections.remove(conn)
    # async def send_personal_message(self, message: str, websocket: WebSocket):
     
    #     parseData = json.loads(message)
    #     print(parseData)
    #     # # await websocket.send_text()


    async def send_personal_message(self, message: str, websocket: WebSocket):
        parse_data = json.loads(message)
        if parse_data["type"] == "init":
            list_of_active_obj = []
            obj = {}
            for item in  self.usernames:
                if self.usernames[item]["username"] == parse_data["id"]:
                    reobj = self.usernames[item]
                    reobj["email"] = parse_data["email"]
                    reobj["name"] = parse_data["username"]
                    obj[item] = reobj
                    list_of_active_obj.append(reobj)
                else:
                    list_of_active_obj.append(self.usernames[item])
                    obj[item] = self.usernames[item]
            for connection in self.active_connections:
                await connection.send_text(json.dumps({"list_of_users":list_of_active_obj,"type":"init"}))
        if parse_data["type"] == "msg-delete":
            if parse_data["single"] == True:
                pass
            else:
                pass
        if parse_data["type"] == "file_hit":
            await getFileInfoByPath(parse_data, websocket)
        if parse_data["type"] == "file_ops":
            await fileSystemOps(parse_data, websocket)
        if parse_data['type'] == 'init_upload':
            pathActivityitems = getPathActivity()
            access = False
            for item in pathActivityitems['data']:
                if item['email'] == parse_data['user_email'] and item['username'] == parse_data['user_username'] :
                        if item['full_access'] == True:
                            access = True
                            break
                        else:
                            for item2 in item['path_items']:
                                if item2['path'] == parse_data["path"]:
                                    if item2['upload_access']:
                                        access = True
                                        break
                                elif  is_valid_path(parse_data["path"],item2['path']):
                                    if item2['upload_access']:
                                        access = True
                                        break















            # parse_data["path"].split("\\")[0]

            if access:
                if True:
                    if True:
                        
                            try:
                                chank_list:list  = self.tmpmsg[websocket][parse_data["uid"]]["chunk"]
                                self.tmpmsg[websocket][parse_data["uid"]]["chunk"] =  chank_list + parse_data["chunk"]
                            except:
                                self.tmpmsg[websocket][parse_data["uid"]] = {}
                                self.tmpmsg[websocket][parse_data["uid"]]["chunk"] = parse_data["chunk"] 
                            file = base64.b64decode(self.tmpmsg[websocket][parse_data["uid"]]["chunk"])
                            with open(f'{parse_data["path"]}\\{parse_data["name"]}',"ab") as f:
                                f.write(file)

                            del self.tmpmsg[websocket][parse_data["uid"]] 
                            await websocket.send_json({"type":"fileuploadinginfo"})
            else:
                await websocket.send_json({"type": "diskfileinfo", 'access_d':True})
            

        if parse_data['type'] == 'finish_upload':
            pathActivityitems = getPathActivity()
            access = False
            for item in pathActivityitems['data']:
                if item['email'] == parse_data['user_email'] and item['username'] == parse_data['user_username'] :
                        if item['full_access'] == True:
                            access = True
                            break
                        else:
                            for item2 in item['path_items']:
                                if item2['path'] == parse_data["path"]:
                                    if item2['upload_access']:
                                        access = True
                                        break
                                elif  is_valid_path(parse_data["path"],item2['path']):
                                    if item2['upload_access']:
                                        access = True
                                        break




            if access:
                try:
                    chank_list:list  = self.tmpmsg[websocket][parse_data["uid"]]["chunk"]
                    self.tmpmsg[websocket][parse_data["uid"]]["chunk"] =  chank_list + parse_data["chunk"]
                except:
                    self.tmpmsg[websocket][parse_data["uid"]] = {}
                    self.tmpmsg[websocket][parse_data["uid"]]["chunk"] = parse_data["chunk"] 
                file = base64.b64decode(self.tmpmsg[websocket][parse_data["uid"]]["chunk"])
                with open(f'{parse_data["path"]}\\{parse_data["name"]}',"ab") as f:
                    f.write(file)
                del self.tmpmsg[websocket][parse_data["uid"]]
            else:
                await websocket.send_json({"type": "diskfileinfo", 'access_d':True})






        if parse_data["type"] == "msg-s":
                try:
                        chank_list:list  = self.tmpmsg[websocket][parse_data["uid"]]["chunk"]
                        self.tmpmsg[websocket][parse_data["uid"]]["chunk"] =  chank_list[:] + parse_data["chunk"]

                except:
                        self.tmpmsg[websocket][parse_data["uid"]] = {}
                        self.tmpmsg[websocket][parse_data["uid"]]["chunk"] = parse_data["chunk"] 
                        
                        
         
        if parse_data["type"] == "msg-e":
            
            try:
                chank_list  = self.tmpmsg[websocket][parse_data["uid"]]["chunk"]
                self.tmpmsg[websocket][parse_data["uid"]]["chunk"] =  chank_list[:] + parse_data["chunk"]
            except:
                self.tmpmsg[websocket][parse_data["uid"]] = {}
                self.tmpmsg[websocket][parse_data["uid"]]["chunk"] = parse_data["chunk"]  
            full_chank = self.tmpmsg[websocket][parse_data["uid"]]["chunk"]
            current_chnk_s = 0
            current_chnk_e = 4
            msg_list = [] 
            while True:
                if  len(full_chank[current_chnk_s:]) == 0:
                    break
                meta_length = full_chank[current_chnk_s+current_chnk_e-1]
                meta_info  = json.loads(json.loads(bytes(full_chank[current_chnk_s + current_chnk_e:current_chnk_s+current_chnk_e+meta_length]).decode()))
                if meta_info["type"] == 'text':
                    current_chnk_s+=current_chnk_e+meta_length
                    content_encode = full_chank[current_chnk_s:meta_info["length"]+current_chnk_s]
                    current_chnk_s = meta_info["length"]+current_chnk_s 
                    content = bytes(content_encode).decode()
                    msg_list.append({
                                     "type": "text",
                                     "content":content,
                                     "index":meta_info["index"],
                                     "id":str(uuid.uuid1()),
                                 })
                elif meta_info["type"] == 'photo':
                    current_chnk_s+=current_chnk_e+meta_length
                    content_encode = full_chank[current_chnk_s:meta_info["length"]+current_chnk_s]
                    current_chnk_s = meta_info["length"]+current_chnk_s 
                    content = bytes(content_encode)
                    file_name = f"{str(uuid.uuid1()).replace('-', '_')}_{meta_info['filename']}"
                    with open(f"file/secure/image/msg_box/{file_name}", "wb") as f:
                        f.write(content)
                    if len(msg_list) == 0:
                             msg_list.append({
                                 "type": "photo",
                                 "images": [{"img":file_name}],
                                 "id":str(uuid.uuid1()),
                                 "index":meta_info["index"],
                             })
                    else:
                            not_exist = True
                            for item in msg_list:
                                if item["index"] == meta_info["index"]:
                                    item["images"].append({"img":file_name})
                                    not_exist = False
                                    break
                            if not_exist:
                                msg_list.append({
                                    "type": "photo",
                                    "images": [{"img":file_name}],
                                    "id":str(uuid.uuid1()),
                                    "index":meta_info["index"],
                                })
            count = 0
            for item in msg_list:
                item["index"] = count
                count+=1
            createmsg = self.messageScm(msg_list, t=parse_data["target"], f=parse_data["from"], send_time=parse_data["time"])
            saveChat(parse_data["target"]["id"],parse_data["from"]["id"], createmsg,parse_data["time"])
            for item in self.usernames:
                if self.usernames[item]["username"] == parse_data["target"]["id"] or self.usernames[item]["username"] == parse_data["from"]["id"]:
                    await item.send_text(json.dumps({
                        "type":"msg",
                        "msg":createmsg,
                        "self":self.usernames[item]["username"] == parse_data["from"]["id"]
                    }))
            del self.tmpmsg[websocket][parse_data["uid"]]  
               
            
                
    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)