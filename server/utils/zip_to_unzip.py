import zipfile
import os

import shutil
import json
def write_json(filename, data):
    with open(filename, 'w') as f:
        json.dump(data, f, indent=4)

def read_json(filename):
    with open(filename, 'r') as f:
        return json.load(f)
    



def clear_folder_contents(folder_path: str):
    if not os.path.isdir(folder_path):
        return 0

    for item in os.listdir(folder_path):
        item_path = os.path.join(folder_path, item)
        try:
            if os.path.isfile(item_path) or os.path.islink(item_path):
                os.remove(item_path)  
            elif os.path.isdir(item_path):
                shutil.rmtree(item_path)  
            
        except Exception as e:
            return 0
        


def check_required_structure(base_path: str) :
    required_folders = [
        "condition",
        "custom_actions",
        "models",
        "response",
        "scripts",
        "task"
    ]

    required_files = [
        "controller.py",
        "handler.py"
    ]

    missing_folders = []
    missing_files = []
    folder_item_counts = {}

    for folder in required_folders:
        folder_path = os.path.join(base_path, folder)
        if not os.path.isdir(folder_path):
            missing_folders.append(folder)
        else:
            item_count = len(os.listdir(folder_path))
            folder_item_counts[folder] = item_count

    found_files = set()
    for root, _, files in os.walk(base_path):
        for file in files:
            if file in required_files:
                found_files.add(file)

    for file in required_files:
        if file not in found_files:
            missing_files.append(file)

    return {
        "missing_folders": missing_folders,
        "missing_files": missing_files,
        "folder_item_counts": folder_item_counts,  
        "valid": len(missing_folders) == 0 and len(missing_files) == 0
    }

def unzip_and_remove(zip_path, extract_to=None):
    abs_zip_path = os.path.abspath(zip_path)

    if not os.path.exists(abs_zip_path):
        raise FileNotFoundError(f"ZIP file not found: {abs_zip_path}")

    if not abs_zip_path.endswith(".zip"):
        raise ValueError("Provided file is not a .zip file")

    if extract_to is None:
        extract_to = os.path.splitext(abs_zip_path)[0]

    os.makedirs(extract_to, exist_ok=True)

    with zipfile.ZipFile(abs_zip_path, 'r') as zip_ref:
        zip_ref.extractall(extract_to)

    os.remove(abs_zip_path)
    return extract_to