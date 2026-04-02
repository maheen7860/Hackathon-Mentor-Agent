# 🚀 AI-Powered Hackathon Mentor & Team Intelligence System

## 🌟 Overview
An Agentic AI-based system designed to guide students from idea to presentation. Designed specifically to run securely via Streamlit, employing Google Gemini 2.5 Flash models.

## ✨ Features
* **User Profiling & Team Intelligence** - Scans your timeline and capacity.
* **AI Idea Generator & Problem Analyzer**
* **Auto Architecture & Tech Stack Planner**
* **Intelligent Task Allocator** - Routes items depending on teammate skills!
* **Dynamic Skill Gap Analyzer & Learning Resource Curating** - Connects missing toolkits to helpful documentation and crash courses. 
* **Interactive Code Assistant Agent**
* **Cloud Deployment Mentor**
* **Judge Simulator & Pitch Presentation Strategist**

## 🛠️ Technology Stack
* **Frontend**: Streamlit (Python UI)
* **Core Logic**: Python (Agent Orchestrator Patterns)
* **AI Layer**: Google Gemini (`google-generativeai`)
* **Memory & Storage**: JSON State Persistence Memory Archiving

## ⚙️ How to Run
1. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Add your Google Gemini API key to your `.env` file manually:
   ```bash
   GEMINI_API_KEY=your_key_here
   ```
3. Boot up the local Streamlit web server:
   ```bash
   streamlit run app.py
   ```
