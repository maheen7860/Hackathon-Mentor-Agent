from tools.tools import get_openai_response

class JudgeSimulatorAgent:
    def simulate_questions(self, idea, architecture):
        prompt = f"We are pitching this idea: {idea} built using {architecture}. Act as a critical hackathon judge and give us 5 tough questions we should prepare for."
        system_prompt = "You are the Judge Simulator Agent. You rigorously evaluate hackathon projects testing scalability, business logic, and code quality."
        return get_openai_response(prompt, system_prompt)
