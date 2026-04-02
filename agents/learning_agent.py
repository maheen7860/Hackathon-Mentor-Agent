from tools.tools import get_openai_response

class LearningAgent:
    def suggest_resources(self, tasks, team_profile):
        prompt = f"Tasks Required: {tasks}\nTeam Skillset: {team_profile}\nPlease cross-reference the team's skills against the technical tasks. Identify any critical skill gaps or weaknesses, and curate a list of tutorials, documentation links, or crash courses to help them succeed quickly."
        system_prompt = "You are the Learning Assistance Agent. You pinpoint skill deficiencies in teams and supply highly practical, exact resources and URLs."
        return get_openai_response(prompt, system_prompt)
