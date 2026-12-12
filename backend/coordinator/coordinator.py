
from pathlib import Path
import shutil

BASE_DIR = Path(__file__).resolve().parent.parent
STORAGE_DIR = BASE_DIR / "storage"

NODES = {
    "node1": STORAGE_DIR / "node1",
    "node2": STORAGE_DIR / "node2",
    "node3": STORAGE_DIR / "node3"
}

REPLICATION_FACTOR = 3

NODE_STATUS = {
    "node1": True,
    "node2": True,
    "node3": True
}


def initialize_nodes():
    for node_path in NODES.values():
        node_path.mkdir(parents=True, exist_ok=True)


def set_node_status(node_name, online):
    if node_name not in NODES:
        raise ValueError("Invalid node name")

    NODE_STATUS[node_name] = online

    if online:
        recover_node(node_name)


def store_chunk(file_id, chunk_name, chunk_data):
    initialize_nodes()

    replicas = []

    for node_name, node_path in NODES.items():
        if not NODE_STATUS[node_name]:
            continue

        file_folder = node_path / file_id
        file_folder.mkdir(parents=True, exist_ok=True)

        chunk_path = file_folder / chunk_name

        with open(chunk_path, "wb") as f:
            f.write(chunk_data)

        replicas.append(node_name)

    return replicas


def retrieve_chunk(file_id, chunk_name):
    for node_name, node_path in NODES.items():
        if not NODE_STATUS[node_name]:
            continue

        chunk_path = node_path / file_id / chunk_name

        if chunk_path.exists():
            with open(chunk_path, "rb") as f:
                return f.read()

    return None


def recover_node(node_name):
    target_node_path = NODES[node_name]

    target_node_path.mkdir(parents=True, exist_ok=True)

    for source_node_name, source_node_path in NODES.items():
        if source_node_name == node_name:
            continue

        if not NODE_STATUS[source_node_name]:
            continue

        for file_folder in source_node_path.iterdir():
            if not file_folder.is_dir():
                continue

            target_file_folder = target_node_path / file_folder.name
            target_file_folder.mkdir(parents=True, exist_ok=True)

            for chunk_file in file_folder.iterdir():
                target_chunk = target_file_folder / chunk_file.name

                if not target_chunk.exists():
                    shutil.copy2(chunk_file, target_chunk)


def delete_file_replicas(file_id):
    for node_path in NODES.values():
        file_folder = node_path / file_id

        if file_folder.exists():
            for chunk in file_folder.iterdir():
                chunk.unlink()

            file_folder.rmdir()
