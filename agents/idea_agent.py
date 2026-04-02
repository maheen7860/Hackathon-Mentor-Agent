from tools.tools import get_openai_response

class IdeaAgent:
    def suggest_ideas(self, team_profile):
        prompt = f"Based on this team profile, suggest 3 innovative hackathon project ideas: {team_profile}"
        system_prompt = "You are the Idea Agent, an expert in brainstorming winning hackathon projects based on team skills and constraints."
        return get_openai_response(prompt, system_prompt)
