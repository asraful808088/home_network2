import bcrypt
import time
import json
def deleteChat(t,f,id):
     with open(f"data/database/chat/data.json","r") as  file:
           import json
           content = json.loads(file.read())
           
     for item in content["data"]:
          if (item["user_1"]["id"] == t and  item["user_2"]["id"] == f) or (item["user_2"]["id"] == t and  item["user_1"]["id"] == f):
               pass
     
def saveChat(t,f,msg,time,tu=None,te=None):
    with open(f"data/database/chat/chat_list.json","r") as  file:
           import json
           content2 = json.loads(file.read())
    with open(f"data/database/chat/data.json","r") as  file:
           import json
           content = json.loads(file.read())
    new_load = False
    items_load = []
    for item in content["data"]:
          if (item["user_1"]["id"] == t and  item["user_2"]["id"] == f) or (item["user_2"]["id"] == t and  item["user_1"]["id"] == f):
            store_msg = [msg] + item["conv"] 
            item["conv"] = store_msg
            items_load.append(item)
            new_load = True
          else:
               items_load.append(item)
            
          
    if new_load:
         content["data"] = items_load
         with open(f"data/database/chat/data.json","w") as  file:
           json.dump(content, file, indent=4)
     #     return 

    if new_load == False:
          allitems = content["data"]
          newItem = {
               "user_1":{
                    "id":msg["user_1_access"]["id"],
                    "img":msg["user_1_access"]["img"]
               },
               "user_2":{
                    "id":msg["user_2_access"]["id"],
                    "img":msg["user_2_access"]["img"]
               },
               "conv":[msg]
          }
          content["data"] = [newItem]+allitems











    
    
    
    
    old_data = content2['data']
    list_of_chat_inbox = []
    c_user_find = False
    for item in old_data:
          if item['username'] == f:
               c_user_find = True
               dist_item = item['list_of_chat_users']
               new_items_items_s_users = []
               for item2 in dist_item:
                    if item2['username'] != t:
                         new_items_items_s_users.append(item2)
               new_items_items_s_users.append({
                    "username": t, "press_time": time,


                    "email":tu['target']['email'],
                    "user_name":tu['target']['username'],
                    'id':tu['target']['id'],


               })
               item['list_of_chat_users'] = new_items_items_s_users
               list_of_chat_inbox.append(item) 
          else:
              list_of_chat_inbox.append(item) 
    content2['data'] = list_of_chat_inbox
    if c_user_find == False:
         content2['data'] = content2['data'] + [
               {
                         "username": f,
                         "list_of_chat_users": [
                           { "username": t, "press_time": time,
                           
                           
                                             "email":tu['target']['email'],
                                             "user_name":tu['target']['username'],
                                             'id':tu['target']['id'],
                           
                            },
                         ]
                          }
                               ]
                    


    with open(f"data/database/chat/data.json","w") as  file:
           json.dump(content, file, indent=4)
    with open(f"data/database/chat/chat_list.json","w") as  file:
           json.dump(content2, file, indent=4)
    
    

