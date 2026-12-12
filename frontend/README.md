# AtlasFS — Atlas File System

**A Distributed File Storage System with Replication and Fault Tolerance**

AtlasFS is a distributed file storage system designed to store, manage, and replicate files across multiple storage nodes. It provides a web-based dashboard to monitor storage nodes and manage files.

## 🚀 Features

- Distributed file storage
- File upload and download
- Multi-node file replication
- Storage node monitoring
- File management dashboard
- Backend API using FastAPI
- Frontend using React and Vite
- Storage network visualization

## 🛠️ Tech Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Python, FastAPI |
| API Server | Uvicorn |
| Icons | Lucide React |
| Version Control | Git, GitHub |

## 📋 Prerequisites

Install the following before running the project:

- Python
- Node.js (LTS)
- Git
- VS Code (Recommended)

## 📥 Installation

### 1. Clone the repository

```powershell
git clone https://github.com/DevBySidd/AtlasFS.git
cd AtlasFS
```

### 2. Setup Python virtual environment

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
```

### 3. Install backend dependencies

```powershell
pip install fastapi uvicorn python-multipart
```

### 4. Install frontend dependencies

```powershell
npm install
npm --prefix frontend install
```

## ▶️ Run the Project

From the root directory of AtlasFS:

```powershell
npm run dev
```

## 🌐 Application URLs

| Service | URL |
|---|---|
| Frontend Dashboard | http://localhost:5173 |
| Backend API | http://127.0.0.1:8000 |
| API Documentation | http://127.0.0.1:8000/docs |

If port 5173 is already in use, Vite may automatically use port 5174.

## 📂 Project Structure

```text
AtlasFS/
├── backend/
│   ├── app/
│   ├── coordinator/
│   └── storage/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## 👨‍💻 Author

**Siddhant Gadakari**

GitHub: [DevBySidd](https://github.com/DevBySidd)

## 📌 Project

AtlasFS — Atlas File System

A Computer Science Engineering project focused on distributed storage, file replication, and fault tolerance.