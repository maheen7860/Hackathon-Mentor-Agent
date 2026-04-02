from agents.orchestrator import Orchestrator
from memory.memory import Memory

def run_headless_flow(profile_data):
    print("Starting Headless Hackathon Flow...")
    orchestrator = Orchestrator()
    memory = Memory()
    
    memory.save_data({"profile": profile_data})
    
    print("\n--- Generating Ideas ---")
    ideas = orchestrator.process_hackathon_flow("ideas", profile_data)
    print(ideas)
    
    print("\n--- Planning Architecture ---")
    arch = orchestrator.process_hackathon_flow("architecture", profile_data, {"selected_idea": "The first idea suggested above"})
    print(arch)
    
    print("\n--- Allocating Tasks ---")
    tasks = orchestrator.process_hackathon_flow("tasks", profile_data, {"architecture": arch})
    print(tasks)

if __name__ == "__main__":
    sample_profile = {
        "skills": "Python, React",
        "experience": "Intermediate",
        "team_size": 2,
        "time_available": "48 hours",
        "theme": "AI for Education"
    }
    run_headless_flow(sample_profile)
