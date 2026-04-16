# 🚀 AI-Powered Hackathon Mentor & Team Intelligence System v2.0

## 🌟 Overview
An Agentic AI-based system designed to guide students from idea to production-grade presentation. Upgraded to a modern Client-Server Architecture, this Mentor utilizes 9 distinct AI sub-agents to blueprint, code, allocate, and pitch your hackathon project securely at lightspeed.

## ✨ Features
* **User Profiling & Team Intelligence** - Scans your timeline and team capacity.
* **AI Idea Generator & Problem Analyzer**
* **Auto Architecture & Tech Stack Planner**
* **Intelligent Task Allocator** - Routes items depending on teammate skills!
* **Dynamic Skill Gap Analyzer & Learning Resource Curating** - Connects missing toolkits to helpful documentation and crash courses. 
* **Interactive Code Assistant Agent**
* **Cloud Deployment Mentor**
* **Judge Simulator & Pitch Presentation Strategist**
* **🗄️ Project Archiving System** - Saves all completed hackathons to a read-only historical memory layout.

## 🛠️ Full Stack Technology Architecture

### 🎨 Frontend (Client Layer)
* **Core Framework:** React.js powered by **Vite**
* **UI/UX Aesthetics:** Custom Glassmorphism, 3D Synthwave animated tracking grids, and Premium `lucide-react` iconography.
* **Text Parsers:** `react-markdown` layered natively with `remark-gfm` to perfectly ingest and format the AI algorithms into readable code blocks.

### ⚙️ Backend (Server / API Layer)
* **API Framework:** **FastAPI** (Python). Serves as an ultra-fast REST pipeline.
* **Runtime Node:** Uvicorn (ASGI server instance).
* **Data Schemas:** Pydantic models with Native `CORSMiddleware`.

### 🧠 Artificial Intelligence (Logic Layer)
* **LLM Engine:** Google Generative AI API configured natively to the blazing-fast **gemini-2.5-flash** model.

## 🔑 API Key Setup (Crucial)
1. In the absolute root directory of the project, locate the file named exactly: `.env`
   *(Path: `hackathon-mentor-agent/.env`)*
2. Open it and paste your Google Gemini API key here:
   ```bash
   GEMINI_API_KEY=your_real_key_goes_here
   ```

## ⚙️ How to Run

Because this is a true Full Stack application, you must run both the Server AND the Interface.

**Terminal 1: Start the Python Backend**
```bash
pip install -r requirements.txt
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2: Start the React Frontend**
```bash
cd frontend
npm install
npm run dev
```

Navigate to `http://localhost:5173` to launch the Mentor Workspace!
