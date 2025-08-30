def getItem(email = None,username=None):
    with open(f"data/database/users/data.json","r") as  file:
           import json
           content = json.loads(file.read())
    if email != None:     
        for item in content["data"]:
              if item["email"] == email:
                    return item
    elif username != None:  
        for item in content["data"]:
              
              if item["username"] == username:
                    return item
    else:
         return content
           
    
         