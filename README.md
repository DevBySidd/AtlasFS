# AtlasFS — Atlas File System

A distributed file storage system with file replication across multiple storage nodes.

## Features

- Distributed file storage
- File upload and download
- Multi-node replication
- Storage node monitoring
- React dashboard
- FastAPI backend

## Prerequisites

Install the following:

- Python 3.12+
- Node.js LTS
- Git

## Installation & Setup

### 1. Clone the repository

```powershell
git clone https://github.com/DevBySidd/AtlasFS.git
cd AtlasFS
```

### 2. Setup Python environment

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
```

Install backend dependencies:

```powershell
pip install fastapi uvicorn python-multipart
```

### 3. Install frontend dependencies

```powershell
npm install
npm --prefix frontend install
```

### 4. Run AtlasFS

From the root directory:

```powershell
npm run dev
```

## Application URLs

| Service | URL |
|---|---|
| Frontend Dashboard | http://localhost:5173 |
| Backend API | http://127.0.0.1:8000 |
| API Documentation | http://127.0.0.1:8000/docs |

## Author

**Siddhant Gadakari**

GitHub: [DevBySidd](https://github.com/DevBySidd)
