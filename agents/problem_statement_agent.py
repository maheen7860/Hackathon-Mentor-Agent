from tools.tools import get_openai_response

class ProblemStatementAgent:
    def analyze_problem(self, problem_statement):
        prompt = f"Analyze the following problem statement/track and break it down into core requirements and limitations: {problem_statement}"
        system_prompt = "You are the Problem Statement Analyzer Agent, expertly deciphering hackathon requirements and advising teams on exact success criteria."
        return get_openai_response(prompt, system_prompt)
