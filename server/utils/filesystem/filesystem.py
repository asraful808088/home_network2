import os
import psutil
import shutil
from data.controller.getPathActivity import getPathActivity 
# def getDiskInfo(path):
#     data = {
#         "diskname": path,
#         "total_side": 0,
#         "free_side": 0,
#         "use_side": 0,
#         "list_of_file_ext": [],
#         "list_of_file_non_ext": [],
#         "total_file_size": 0,
#         "total_file_count": 0,
#         "total_dir_size": 0,
#         "total_dir_count": 0
#     }

#     # Drive usage info
#     try:
#         usage = shutil.disk_usage(path)
#         data["total_side"] = usage.total
#         data["free_side"] = usage.free
#         data["use_side"] = usage.used
#     except Exception:
#         return data

#     # Scan only 1 layer deep
#     try:
#         for entry in os.scandir(path):
#             if entry.is_file(follow_symlinks=False):
#                 data["total_file_count"] += 1
#                 size = os.path.getsize(entry.path)
#                 data["total_file_size"] += size

#                 name, ext = os.path.splitext(entry.name)
#                 if ext:
#                     ext = ext.lower()
#                     if ext not in data["list_of_file_ext"]:
#                         data["list_of_file_ext"].append(ext)
#                 else:
#                     if entry.name not in data["list_of_file_non_ext"]:
#                         data["list_of_file_non_ext"].append(entry.name)

#             elif entry.is_dir(follow_symlinks=False):
#                 data["total_dir_count"] += 1

#                 try:
#                     size_sum = 0
#                     for f in os.scandir(entry.path):
#                         if f.is_file(follow_symlinks=False):
#                             size_sum += os.path.getsize(f.path)
#                     data["total_dir_size"] += size_sum
#                 except:
#                     continue

#     except Exception:
#         pass

#     return data

# def all_drive_summary():
#     results = []
#     for part in psutil.disk_partitions():
#         try:
#             summary = getDiskInfo(part.mountpoint)
#             results.append(summary)
#         except PermissionError:
#             continue
#     return results
def getDiskInfo(path):
    data = {
        "diskname": path,
        "total_side": 0,
        "free_side": 0,
        "use_side": 0,
        "list_of_file_ext": [],
        "list_of_file_non_ext": [],
        "total_file_size": 0,
        "total_file_count": 0,
        "total_dir_size": 0,
        "total_dir_count": 0
    }

    # Drive usage info
    try:
        usage = shutil.disk_usage(path)
        data["total_side"] = usage.total
        data["free_side"] = usage.free
        data["use_side"] = usage.used
    except Exception:
        return data

    # Scan only 1 layer deep
    try:
        for entry in os.scandir(path):
            if entry.is_file(follow_symlinks=False):
                data["total_file_count"] += 1
                size = os.path.getsize(entry.path)
                data["total_file_size"] += size

                name, ext = os.path.splitext(entry.name)
                file_info = {
                    "name": entry.name,
                    "ext": ext.lower(),
                    "size": size
                }

                if ext:
                    data["list_of_file_ext"].append(file_info)
                else:
                    file_info["ext"] = ""  # Make sure "ext" is a string
                    data["list_of_file_non_ext"].append(file_info)

            elif entry.is_dir(follow_symlinks=False):
                data["total_dir_count"] += 1
                try:
                    size_sum = 0
                    for f in os.scandir(entry.path):
                        if f.is_file(follow_symlinks=False):
                            size_sum += os.path.getsize(f.path)
                    data["total_dir_size"] += size_sum
                except:
                    continue

    except Exception:
        pass

    return data

def all_drive_summary():
    results = []
    for part in psutil.disk_partitions():
        try:
            summary = getDiskInfo(part.mountpoint)
            results.append(summary)
        except PermissionError:
            continue
    return results












import os
from datetime import datetime

# Set of known system/reserved files/folders (all lowercase for case-insensitive matching)
EXCLUDED_NAMES = {
    '$recycle.bin',
    'system volume information',
    'pagefile.sys',
    'hiberfil.sys',
    'bootmgr',
    'bootnxt',
    'dumpstack.log',
    'dumpstack.log.tmp',
    'swapfile.sys',
    'recovery',
    'perflogs',
    'msocache',
    '$winreagent',
    '$getcurrent',
    'windows.old'
}

def getFileInfo(path):
    data = {
        "diskname": path,
        "total_side": 0,
        "free_side": 0,
        "use_side": 0,
        "list_of_file_ext": [],
        "list_of_file_non_ext": [],
        "total_file_size": 0,
        "total_file_count": 0,
        "total_dir_size": 0,
        "total_dir_count": 0,
        "items": []
    }

    def get_created_time(file_path):
        try:
            return datetime.fromtimestamp(os.path.getctime(file_path)).isoformat()
        except:
            return ""

    try:
        for entry in os.scandir(path):
            try:
                if entry.name.lower() in EXCLUDED_NAMES:
                    continue  # Skip known system items

                if entry.is_file(follow_symlinks=False):
                    size = os.path.getsize(entry.path)
                    _, ext = os.path.splitext(entry.name)
                    ext = ext.lower()
                    created_time = get_created_time(entry.path)

                    data["total_file_count"] += 1
                    data["total_file_size"] += size

                    if ext:
                        if ext not in data["list_of_file_ext"]:
                            data["list_of_file_ext"].append(ext)
                    else:
                        if entry.name not in data["list_of_file_non_ext"]:
                            data["list_of_file_non_ext"].append(entry.name)

                    data["items"].append({
                        "type": "FILE",
                        "name": entry.name,
                        "size": size,
                        "ext": ext,
                        "created": created_time,
                        "item": []
                    })

                elif entry.is_dir(follow_symlinks=False):
                    if entry.name.lower() in EXCLUDED_NAMES:
                        continue

                    folder_items = []
                    folder_created_time = get_created_time(entry.path)
                    size_sum = 0

                    try:
                        for f in os.scandir(entry.path):
                            if f.name.lower() in EXCLUDED_NAMES:
                                continue

                            try:
                                f_created = get_created_time(f.path)

                                if f.is_file(follow_symlinks=False):
                                    f_size = os.path.getsize(f.path)
                                    size_sum += f_size
                                    _, f_ext = os.path.splitext(f.name)
                                    f_ext = f_ext.lower()
                                    folder_items.append({
                                        "type": "FILE",
                                        "name": f.name,
                                        "size": f_size,
                                        "ext": f_ext,
                                        "created": f_created,
                                        "item": []
                                    })

                                elif f.is_dir(follow_symlinks=False):
                                    folder_items.append({
                                        "type": "FOLDER",
                                        "name": f.name,
                                        "size": 0,
                                        "ext": "",
                                        "created": f_created,
                                        "item": []
                                    })

                            except PermissionError:
                                continue
                            except Exception:
                                continue

                    except PermissionError:
                        continue

                    data["total_dir_count"] += 1
                    data["total_dir_size"] += size_sum

                    data["items"].append({
                        "type": "FOLDER",
                        "name": entry.name,
                        "size": size_sum,
                        "ext": "",
                        "created": folder_created_time,
                        "item": folder_items
                    })

            except PermissionError:
                continue
            except Exception:
                continue

    except Exception as e:
        pass
    return data







def is_valid_path(access_path, current_path):
    import os
    access_path = os.path.abspath(access_path.replace("**", "")).lower()
    current_path = os.path.abspath(current_path).lower()
    return current_path.startswith(access_path)





async def getFileInfoByPath(info,websocket):
    try:
        if info['back0']:
            disk  =  all_drive_summary()
            await websocket.send_json({"type": "diskfileinfo", "data": disk,'isroot': True,"back":True}) 

    except:
        try:
            if  info['urlpath'] == '/disklist':
                 disk  =  all_drive_summary()
                 await websocket.send_json({"type": "diskfileinfo", "data": disk,'isroot': True})
            else:
                pathActivityitems = getPathActivity()
                access = False
                for item in pathActivityitems['data']:
                    if item['email'] == info['user_email'] and item['username'] == info['user_username'] :
                            if item['full_access'] == True:
                                access = True
                                break
                            else:
                                for item2 in item['path_items']:
                                    if item2['path'] == info["path"]:
                                        if item2['access']:
                                            access = True
                                            break
                                    elif  is_valid_path(info["path"],item2['path']):
                                        if item2['access']:
                                            access = True
                                            break
                if access:                
                    summary = getFileInfo(info["path"])
                    if info["s_path"]:
                        await websocket.send_json({"type": "diskfileinfo", "data": summary,'isroot': False, 'pass': info["s_path"]})
                    else:
                        await websocket.send_json({"type": "diskfileinfo", "data": summary,'isroot': False,"back":True})
                else:
                    await websocket.send_json({"type": "diskfileinfo", 'access_d':True})

        except :
            pass









from pathlib import Path

async def fileSystemOps(info, websocket):
    if info['operation'] == 'create_folder':
        raw_path = info['path'].replace('\\\\', '\\').strip()
        base_path = Path(raw_path)
        full_path = base_path / info['folder_name']
        
        try:
            full_path.mkdir(parents=True, exist_ok=True)
        except Exception as e:
            await websocket.send_json({
                "type": "error",
                "message": f"Failed to create folder: {e}"
            })
            return

        summary = getFileInfo(str(base_path))
        await websocket.send_json({
            "type": "diskfileinfo",
            "data": summary,
            "isroot": False,
            "create_f": True
        })

 

