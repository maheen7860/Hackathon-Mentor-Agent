from tools.tools import get_openai_response

class StrategyAgent:
    def plan_presentation(self, idea, architecture):
        prompt = f"Idea: {idea}\nTech Stack: {architecture}\nDraft an outline for a winning 3-minute hackathon pitch covering the problem, solution, tech, and future scope."
        system_prompt = "You are the Strategy Agent. You help hackathon teams craft the perfect pitch presentation to impress the judges."
        return get_openai_response(prompt, system_prompt)
