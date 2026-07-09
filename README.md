# CMS Platform
 
[![Docusaurus](https://img.shields.io/badge/Docusaurus-3.6-blue?style=flat-square&logo=docusaurus)](https://docusaurus.io/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7.4-dc382d?style=flat-square&logo=redis)](https://redis.io/)
[![Azure](https://img.shields.io/badge/Azure_Blob-0089D6?style=flat-square&logo=microsoft-azure)](https://azure.microsoft.com/en-us/products/storage/blobs)
[![License](https://img.shields.io/badge/License-Proprietary-red?style=flat-square)](LICENSE)
 
> **A production-ready, full-stack Content Management System** built with React, FastAPI, PostgreSQL, Redis, Azure Blob Storage, and AI-powered RAG capabilities.
 
---

## Live Deployment For DEMO
🔗 Frontend **👉 https://cmsfrontend.z29.web.core.windows.net/**

🔗 Backend API & Swagger Docs **👉 https://contentmanagementsystem-edgchqegenc2duca.centralindia-01.azurewebsites.net/docs#/**

 
## 📖 Documentation
 
Full documentation is available at:
 
**👉 https://cms-documentation.onrender.com**
 
Documentation includes:
 
- System Architecture
- Backend Layering
- API Reference
- Database Schema
- Authentication & Security
- Frontend Architecture
- State Management
- RAG Pipeline
- Admin Moderation
- Deployment Guide
 
---
 
## 🚀 Key Features
 
| Feature | Description |
| --- | --- |
| Visual Post Builder | Drag-and-drop sections, columns, and blocks |
| Media Management | Azure Blob Storage with integrated media library |
| AI-Powered RAG | Post summarization and semantic Q&A |
| Live Notifications | WebSocket-powered instant updates |
| Admin Moderation | Reports, audit logs, suspensions |
| Secure Authentication | JWT, refresh tokens, OTP, Google OAuth |
 
---
 
## 🧰 Technology Stack
 
| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Material UI, dnd-kit, TipTap |
| Backend | Python 3.11, FastAPI, SQLAlchemy, Alembic |
| Database | PostgreSQL (Supabase) |
| Cache | Redis |
| Storage | Azure Blob Storage |
| AI / RAG | SentenceTransformers, FAISS, Groq |
| Real-Time | WebSockets |
 
---
 
## 📁 Project Structure
 
```text
Content-Management-System/
├── Backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── repository/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   ├── alembic/
│   └── requirements.txt
│
├── Frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   └── package.json
│
└── docs/
```
 
---
 
## 🏗 Architecture Overview
 
```text
React SPA (Frontend)
      ↓
FastAPI Backend
      ↓
Service Layer → Repository Layer → ORM
      ↓
PostgreSQL / Redis / Azure Blob / Groq
```
 
---
 
## ⚡ Quick Start
 
### Prerequisites
 
- Python 3.11+
- Node.js 18+
- PostgreSQL
- Redis
- Azure Storage Account
- Groq API Key
 
---
 
## 1. Clone Repository
 
```bash
git clone https://github.com/ChitwanRana/Content-Management-System-.git
cd Content-Management-System
```
 
---
 
## 2. Backend Setup
 
```bash
cd Backend
 
python -m venv venv
```
 
Activate environment:
 
Linux/Mac:
 
```bash
source venv/bin/activate
```
 
Windows:
 
```bash
venv\Scripts\activate
```
 
Install dependencies:
 
```bash
pip install -r requirements.txt
```
 
Setup env:
 
```bash
cp .env.example .env
```
 
Run migrations:
 
```bash
alembic upgrade head
```
 
Start backend:
 
```bash
uvicorn app.main:app --reload --port 8000
```
 
---
 
## 3. Frontend Setup
 
```bash
cd ../Frontend
npm install
```
 
Setup env:
 
```bash
cp .env.example .env
```
 
Run frontend:
 
```bash
npm run dev
```
 
---
 
## 4. Access Application
 
| Service | URL |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000/api/v1 |
| Swagger Docs | http://localhost:8000/docs |
 
---
 
## 🗄 Environment Variables
 
### Backend `.env`
 
```env
DATABASE_URL=postgresql://user:password@localhost:5432/cms_db
REDIS_URL=redis://localhost:6379/0
 
SECRET_KEY=your-secret-key
REFRESH_SECRET_KEY=your-refresh-secret-key
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
 
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
EMAIL_ADDRESS=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
 
AZURE_CONNECTION_STRING=your-connection-string
AZURE_CONTAINER_NAME=cms-media
 
GROQ_API_KEY=your-groq-api-key
GOOGLE_CLIENT_ID=your-google-client-id
 
FRONTEND_URL=http://localhost:5173
```
 
### Frontend `.env`
 
```env
VITE_BASE_URL=http://localhost:8000
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```
 
---
 
Core resources:
 
| Resource | Base Path |
| --- | --- |
| Authentication | `/api/v1/auth` |
| Posts | `/api/v1/posts` |
| Templates | `/api/v1/templates` |
| Taxonomy | `/api/v1/taxonomy` |
| Interactions | `/api/v1/interactions` |
| Media | `/api/v1/media` |
| Notifications | `/api/v1/notifications` |
| Admin | `/api/v1/admin` |
| RAG | `/api/v1/rag` |
| Reports | `/api/v1/report` |
 
---
 
## 🤝 Contributing
 
1. Fork repository  
2. Create feature branch
 
```bash
git checkout -b feature/my-feature
```
 
3. Commit changes
 
```bash
git commit -m "Add feature"
```
 
4. Push branch
 
```bash
git push origin feature/my-feature
```
 
5. Open Pull Request
 
Please ensure:
 
- Code follows project style (ESLint, Black, Prettier)
- Tests pass
- Documentation updated
 
---
 
## 📄 License
 
This project is **proprietary and confidential**.  
All rights reserved.
 
---
 
## 👥 Team
 
**Chitwan Rana** — Developer
**Harshit Tyagi** — Developer
 
GitHub: https://github.com/ChitwanRana
 
---
 
## 🙏 Acknowledgements
 
- FastAPI
- React
- Material UI
- Docusaurus
- PostgreSQL
- Redis
- Azure
 
---
 
## 📧 Contact
 
For support, suggestions, or questions, please open a GitHub issue.