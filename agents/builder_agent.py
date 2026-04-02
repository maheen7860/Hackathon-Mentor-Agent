from tools.tools import get_openai_response

class BuilderAgent:
    def plan_architecture(self, selected_idea, team_profile):
        prompt = f"Idea: {selected_idea}\nTeam Skills: {team_profile}\nPlease provide a high-level system architecture and suggest a technology stack."
        system_prompt = "You are the Builder Agent, an expert software architect helping hackathon teams design their systems efficiently."
        return get_openai_response(prompt, system_prompt)
