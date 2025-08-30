def getMsgItem(t = None,f=None):
    with open(f"data/database/chat/data.json","r") as  file:
           import json
           content = json.loads(file.read())
    with open(f"data/database/users/data.json","r") as  file:
           import json
           content2 = json.loads(file.read())
    info = None
    for item in content2["data"]:
          if item["_id"] == t:
            info =  {
                  "id":item["_id"],
                  "email":item["email"],
                  "username":item["username"]
            }
    for item in content["data"]:
          if item["user_1"]["id"] == t and item["user_2"]["id"] == f:
                return [item["conv"],info]
          if item["user_2"]["id"] == t and item["user_1"]["id"] == f:
                return [item["conv"],info]
    return [[],info]
           
def getChatInboxitem(id):
      with open(f"data/database/chat/chat_list.json","r") as  file:
           import json
           content = json.loads(file.read())

      for item in content['data']:
            if item['username'] == id:
                  return item  
            
      