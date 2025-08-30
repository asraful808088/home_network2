def getPathActivity():
    with open(f"data/database/pathActivity/activity.json","r") as  file:
           import json
           content = json.loads(file.read())
    return  content