#!/usr/bin/python3

import os
import json
import requests
import sys

EXAMPLES_DIR = "./examples"

def get_service_domain():
    with open("./reverse-proxy/reverse-proxy.env", "r") as f:
        for line in f:
            if line.startswith("SERVICE_DOMAIN="):
                return line.strip().split("=", 1)[1]
    raise RuntimeError("SERVICE_DOMAIN not found in reverse-proxy.env")

SERVICE_DOMAIN = get_service_domain()

BASE_URL = f"https://api.{SERVICE_DOMAIN}"

FILES_URL = f"{BASE_URL}/files"
PDS_URL = f"{BASE_URL}/pds"
BUILDINGS_URL = f"{BASE_URL}/buildings"

auth_token = input("Enter your auth_token cookie:\n> ").strip()
COOKIES = {"auth_token": auth_token}

def detect_type(filename):
    if filename.lower().endswith(".ifc"):
        return "buildingModel"
    elif filename.lower().endswith(".dump"):
        return "graphDump"
    elif filename.lower().endswith((".png", ".jpg", ".jpeg")):
        return "floorplan"
    else:
        return None

def upload_file(filepath, label, indent=""):
    filename = os.path.basename(filepath)
    file_type = detect_type(filename)
    if not file_type:
        return None
    print(f"{indent}> Uploading: {label} ({filename})")
    with open(filepath, "rb") as f:
        files = {"file": (filename, f)}
        data = {"type": file_type}
        response = requests.post(FILES_URL, files=files, data=data, cookies=COOKIES)
    response.raise_for_status()
    file_data = response.json()
    print(f"{indent}  > Uploaded: {label} ({filename})")
    print(f"{indent}    > {file_data['id']}")
    return file_data["id"]

def upload_problem_description(json_path):
    filename = os.path.basename(json_path)
    print(f"> Uploading: Problem Description ({filename})")
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    pd_obj = {"id": None, "data": data}
    res = requests.post(PDS_URL, json=pd_obj, cookies=COOKIES)
    res.raise_for_status()
    pd_data = res.json()
    print(f"  > Uploaded: Problem Description ({filename})")
    print(f"    > {pd_data['id']}")
    return pd_data["id"]

def create_building(name, location, pd_id, file_ids):
    print(f"> Creating: Building ({name})")
    building = {
        "id": None,
        "name": name,
        "location": location,
        "problemDescription": pd_id,
        "files": file_ids
    }
    res = requests.post(BUILDINGS_URL, json=building, cookies=COOKIES)
    res.raise_for_status()
    building_data = res.json()
    print(f"  > Created: Building ({building_data['name']})")
    print(f"    > {building_data['id']}")
    return building_data["id"]

def handle_graph_dump(files_path, filenames):
    for filename in filenames:
        if detect_type(filename) == "graphDump":
            filepath = os.path.join(files_path, filename)
            return upload_file(filepath, "Graph Dump", indent="")
    return None

def handle_building_model(files_path, filenames):
    for filename in filenames:
        if detect_type(filename) == "buildingModel":
            filepath = os.path.join(files_path, filename)
            return upload_file(filepath, "Building Model", indent="")
    return None

def handle_graph_and_model_files(files_path, filenames):
    file_ids = []
    graph_id = handle_graph_dump(files_path, filenames)
    if graph_id:
        file_ids.append(graph_id)
    model_id = handle_building_model(files_path, filenames)
    if model_id:
        file_ids.append(model_id)
    return file_ids

def handle_floorplans(floorplans_path):
    file_ids = []
    if os.path.isdir(floorplans_path):
        images = os.listdir(floorplans_path) if os.path.isdir(floorplans_path) else []
        print(f"> Uploading: Floorplans")
        for img in images:
            img_path = os.path.join(floorplans_path, img)
            if detect_type(img):
                file_id = upload_file(img_path, "Floorplan", indent="  ")
                if file_id:
                    file_ids.append(file_id)
    return file_ids

def handle_problem_description(example_path):
    pd_path = os.path.join(example_path, "problem-description", "problem-description.json")
    return upload_problem_description(pd_path) if os.path.exists(pd_path) else None

def handle_building(example_path, pd_id, file_ids):
    building_path = os.path.join(example_path, "building.json")
    if not os.path.exists(building_path):
        raise FileNotFoundError("Missing required building.json file")
    with open(building_path, "r", encoding="utf-8") as f:
        meta = json.load(f)
    name = meta.get("name")
    location = meta.get("location")
    if not name or not location:
        raise ValueError("Missing 'name' or 'location' in building.json")
    return create_building(name, location, pd_id, file_ids)

def handle_example(example_path, example_name):
    print(f"\n---\n\nProcessing example: {example_name}\n")
    try:
        files_path = os.path.join(example_path, "files")
        floorplans_path = os.path.join(files_path, "floorplans")

        filenames = os.listdir(files_path) if os.path.isdir(files_path) else []

        file_ids = handle_graph_and_model_files(files_path, filenames)
        file_ids.extend(handle_floorplans(floorplans_path))
        pd_id = handle_problem_description(example_path)

        handle_building(example_path, pd_id, file_ids)

    except Exception as e:
        print(f"> Skipped example due to error: {e}")

def main():
    try:
        for example_name in os.listdir(EXAMPLES_DIR):
            example_path = os.path.join(EXAMPLES_DIR, example_name)
            if not os.path.isdir(example_path):
                continue
            handle_example(example_path, example_name)
            
        print("\n---\n\nAll examples processed.")
    except requests.HTTPError as e:
        print("HTTP error:", e.response.status_code, e.response.text)
    except Exception as e:
        print("Error:", str(e))

if __name__ == "__main__":
    sys.exit(main())
