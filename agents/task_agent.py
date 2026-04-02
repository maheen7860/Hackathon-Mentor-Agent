from tools.tools import get_openai_response

class TaskAgent:
    def allocate_tasks(self, architecture, team_profile):
        prompt = f"Architecture: {architecture}\nTeam: {team_profile}\nPlease break down the architecture into actionable tasks and assign them based on the team's skills."
        system_prompt = "You are the Task Allocation Agent, an expert project manager for hackathons."
        return get_openai_response(prompt, system_prompt)
