from tools.tools import get_openai_response

class CodingAgent:
    def assist_code(self, architecture, specific_task):
        prompt = f"Based on this architecture: {architecture}\nHelp me write the code or give strong architectural patterns for this specific task: {specific_task}"
        system_prompt = "You are the Coding Assistant Agent. You provide active development code snippets, debugging help, and structured programming logic."
        return get_openai_response(prompt, system_prompt)
