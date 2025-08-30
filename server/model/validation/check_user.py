from data.controller.get_item import getItem
import bcrypt

def check_auth(email, username, password,id=None):
    list_of_items = getItem()

    for item in list_of_items["data"]:
        if item["username"] == username:
            if id != None:
                if item["_id"] == id:
                    return item 
            else:
                stored_hash = item["password"].encode()
                if bcrypt.checkpw(password.encode(), stored_hash):
                    return item
        if item["email"] == email:
            if id != None:
                if item["_id"] == id:
                    return item 
            else:
                stored_hash = item["password"].encode()
                if bcrypt.checkpw(password.encode(), stored_hash):
                    return item
           

    return None
