import bcrypt
import time
import json
def saveuser(new_data):
    import uuid
    hashed_password = bcrypt.hashpw(new_data["password"].encode(), bcrypt.gensalt()).decode()
    data = {"username":new_data["username"],"_id":str(uuid.uuid4()),"role":"USER","email":new_data["email"],"request":True,"password":hashed_password,"block":True,"create_time":int(time.time() * 1000)}
    with open(f"data/database/users/data.json","r") as  rfile:
                 getDataList = json.loads(rfile.read())  
    with open(f"data/database/users/data.json","w") as  file:
           getDataList["data"].append(data)
           json.dump(getDataList, file, indent=4)