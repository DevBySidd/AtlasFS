
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import Response
from pathlib import Path
import hashlib
import json
import uuid

from coordinator.coordinator import (
    store_chunk,
    retrieve_chunk,
    delete_file_replicas,
    set_node_status,
    NODE_STATUS,
    NODES
)

from coordinator.node_monitor import (
    get_node_status,
    get_healthy_nodes
)

app = FastAPI(
    title="AtlasFS",
    description="AI-Powered Fault-Tolerant Distributed File Storage",
    version="1.0.0"
)

BASE_DIR = Path(__file__).resolve().parent.parent
METADATA_DIR = BASE_DIR / "storage" / "metadata"

METADATA_DIR.mkdir(parents=True, exist_ok=True)

CHUNK_SIZE = 1024 * 1024


@app.get("/")
def home():
    return {
        "message": "Welcome to AtlasFS",
        "system": "Distributed File Storage"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "system": "AtlasFS"
    }


@app.get("/nodes")
def nodes_status():
    return {
        "nodes": get_node_status(),
        "healthy_nodes": get_healthy_nodes(),
        "total_nodes": len(NODES)
    }


# Simulate node failure
@app.post("/nodes/{node_name}/offline")
def take_node_offline(node_name: str):
    if node_name not in NODES:
        raise HTTPException(status_code=404, detail="Node not found")

    set_node_status(node_name, False)

    return {
        "message": f"{node_name} is now OFFLINE",
        "node": node_name,
        "status": "OFFLINE"
    }


# Restore node
@app.post("/nodes/{node_name}/online")
def bring_node_online(node_name: str):
    if node_name not in NODES:
        raise HTTPException(status_code=404, detail="Node not found")

    set_node_status(node_name, True)

    return {
        "message": f"{node_name} is now ONLINE",
        "node": node_name,
        "status": "ONLINE"
    }


@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    file_id = str(uuid.uuid4())
    file_data = await file.read()

    file_hash = hashlib.sha256(file_data).hexdigest()

    chunks = []
    replicas = {}

    for i in range(0, len(file_data), CHUNK_SIZE):
        chunk = file_data[i:i + CHUNK_SIZE]
        chunk_name = f"chunk_{len(chunks)}.bin"

        replicas[chunk_name] = store_chunk(
            file_id,
            chunk_name,
            chunk
        )

        chunks.append(chunk_name)

    metadata = {
        "file_id": file_id,
        "filename": file.filename,
        "content_type": file.content_type,
        "size": len(file_data),
        "sha256": file_hash,
        "chunks": chunks,
        "replicas": replicas
    }

    metadata_path = METADATA_DIR / f"{file_id}.json"

    with open(metadata_path, "w") as f:
        json.dump(metadata, f, indent=4)

    return {
        "message": "File uploaded successfully",
        "file_id": file_id,
        "filename": file.filename,
        "size": len(file_data),
        "chunks": len(chunks),
        "replication_factor": 3,
        "sha256": file_hash
    }


@app.get("/files")
def list_files():
    files = []

    for metadata_file in METADATA_DIR.glob("*.json"):
        with open(metadata_file, "r") as f:
            metadata = json.load(f)

        files.append(metadata)

    return {
        "total_files": len(files),
        "files": files
    }


@app.get("/download/{file_id}")
def download_file(file_id: str):
    metadata_path = METADATA_DIR / f"{file_id}.json"

    if not metadata_path.exists():
        raise HTTPException(
            status_code=404,
            detail="File not found"
        )

    with open(metadata_path, "r") as f:
        metadata = json.load(f)

    reconstructed_data = bytearray()

    for chunk_name in metadata["chunks"]:
        chunk_data = retrieve_chunk(file_id, chunk_name)

        if chunk_data is None:
            raise HTTPException(
                status_code=500,
                detail=f"Chunk missing: {chunk_name}"
            )

        reconstructed_data.extend(chunk_data)

    reconstructed_hash = hashlib.sha256(
        reconstructed_data
    ).hexdigest()

    if reconstructed_hash != metadata["sha256"]:
        raise HTTPException(
            status_code=500,
            detail="Integrity verification failed"
        )

    return Response(
        content=bytes(reconstructed_data),
        media_type=metadata["content_type"],
        headers={
            "Content-Disposition":
            f'attachment; filename="{metadata["filename"]}"'
        }
    )


@app.delete("/files/{file_id}")
def delete_file(file_id: str):
    metadata_path = METADATA_DIR / f"{file_id}.json"

    if not metadata_path.exists():
        raise HTTPException(
            status_code=404,
            detail="File not found"
        )

    delete_file_replicas(file_id)
    metadata_path.unlink()

    return {
        "message": "File and replicas deleted successfully",
        "file_id": file_id
    }
