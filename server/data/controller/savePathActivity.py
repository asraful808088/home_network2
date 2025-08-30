import uuid
def savePathActivity(info):
    with open(f"data/database/pathActivity/activity.json","r") as  file:
           import json
           content = json.loads(file.read())
    
    content['data'].append({
      "email": info['email'],
      "username": info['username'],
      "img": info['img'],
      "full_access": False,
      "path_items": []
    })
    with open(f"data/database/pathActivity/activity.json","w") as  file:
           json.dump(content, file, indent=4)
    return content



def addAccessPath(info,pathname):
      with open(f"data/database/pathActivity/activity.json","r") as  file:
           import json
           content = json.loads(file.read())
       
      list_of_data_chank = []
      for item in content["data"]:
            if item['email'] == info['email'] and item['username'] == info['username']:
              temp_item = item
              temp_item['path_items'].append({
                   'id':str(uuid.uuid1()),
                   "path":pathname,
                   "access":False,
                   "delete_access":False,
                   "upload_access":False,
              })
              list_of_data_chank.append(temp_item)
            else:
                 list_of_data_chank.append(item)
            

      content["data"] = list_of_data_chank

      with open(f"data/database/pathActivity/activity.json","w") as  file:
           json.dump(content, file, indent=4)
      return content


def deleteAccessPath(info,id):
      with open(f"data/database/pathActivity/activity.json","r") as  file:
           import json
           content = json.loads(file.read())
       
      list_of_data_chank = []
      for item in content["data"]:
            if item['email'] == info['email'] and item['username'] == info['username']:
              temp_item = item
              temp_list = temp_item['path_items']
              new_list_items = []
              for item2 in temp_list:
                   if item2['id'] != id:
                        new_list_items.append(item2)
                        

              temp_item['path_items'] = new_list_items
              list_of_data_chank.append(temp_item)
            else:
                 list_of_data_chank.append(item)
            

      content["data"] = list_of_data_chank

      with open(f"data/database/pathActivity/activity.json","w") as  file:
           json.dump(content, file, indent=4)
      return content





def updateAccessPath(info,id=None):
      with open(f"data/database/pathActivity/activity.json","r") as  file:
           import json
           content = json.loads(file.read())
       
      list_of_data_chank = []
      for item in content["data"]:
            if item['email'] == info['email'] and item['username'] == info['username']:
              temp_item = item
              if info['index'] == '3':
                   print(temp_item)
                   if  temp_item['full_access'] == True:
                         temp_item['full_access'] = False
                   else: 
                         temp_item['full_access'] = True
              else:
                  temp_list = temp_item['path_items']
                  new_list_items = []
                  for item2 in temp_list:
                       if item2['id'] != id:
                            new_list_items.append(item2)
                       else:
                            if info['index'] == '0':
                               if item2['access'] == True:
                                    item2['access'] = False
                               else:
                                    item2['access'] = True
                            elif info['index'] == '1':
                                 if item2['delete_access'] == True:
                                    item2['delete_access'] = False
                                 else:
                                    item2['delete_access'] = True
                            elif info['index'] == '2':
                                 if item2['upload_access'] == True:
                                    item2['upload_access'] = False
                                 else:
                                    item2['upload_access'] = True
                            new_list_items.append(item2)
                            
                  temp_item['path_items'] = new_list_items

             
              list_of_data_chank.append(temp_item)
            else:
                 list_of_data_chank.append(item)
            

      content["data"] = list_of_data_chank

      with open(f"data/database/pathActivity/activity.json","w") as  file:
           json.dump(content, file, indent=4)
      return content
