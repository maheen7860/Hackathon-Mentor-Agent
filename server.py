import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, Optional

from agents.orchestrator import Orchestrator
from memory.memory import Memory
from tools.tools import get_openai_response

app = FastAPI(title="Hackathon Mentor API")

# Setup CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for local development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

orchestrator = Orchestrator()
memory = Memory("user_profile/user_data.json")

class ProcessRequest(BaseModel):
    process_step: str
    profile_data: Dict[str, Any]
    context_data: Optional[Dict[str, Any]] = None

class ChatRequest(BaseModel):
    phase_name: str
    prompt: str
    context: str

@app.get("/")
def read_root():
    return {"message": "Welcome to the Hackathon Mentor API"}

@app.post("/api/process")
async def process_flow(request: ProcessRequest):
    try:
        result = orchestrator.process_hackathon_flow(
            request.process_step, 
            request.profile_data, 
            request.context_data
        )
        return {"status": "success", "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat")
async def process_chat(request: ChatRequest):
    try:
        ai_prompt = f"Phase context: {request.phase_name}\nProject Context: {request.context}\nUser's Request: {request.prompt}"
        response = get_openai_response(
            ai_prompt, 
            "You are a helpful Hackathon Assistant Mentor. Address the user's doubt, or provide alternative responses if they want more ideas. Refer to their current context."
        )
        return {"status": "success", "data": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/memory")
async def get_memory():
    return {"status": "success", "data": memory.load_data()}

@app.post("/api/memory")
async def save_memory(data: Dict[str, Any]):
    current_data = memory.load_data()
    # Merge or overwrite
    memory.save_data(data)
    return {"status": "success"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)
