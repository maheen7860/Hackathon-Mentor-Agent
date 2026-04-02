from agents.idea_agent import IdeaAgent
from agents.builder_agent import BuilderAgent
from agents.task_agent import TaskAgent
from agents.problem_statement_agent import ProblemStatementAgent
from agents.coding_agent import CodingAgent
from agents.deployment_agent import DeploymentAgent
from agents.strategy_agent import StrategyAgent
from agents.judge_agent import JudgeSimulatorAgent
from agents.learning_agent import LearningAgent

class Orchestrator:
    def __init__(self):
        self.idea_agent = IdeaAgent()
        self.builder_agent = BuilderAgent()
        self.task_agent = TaskAgent()
        self.problem_agent = ProblemStatementAgent()
        self.coding_agent = CodingAgent()
        self.deployment_agent = DeploymentAgent()
        self.strategy_agent = StrategyAgent()
        self.judge_agent = JudgeSimulatorAgent()
        self.learning_agent = LearningAgent()

    def process_hackathon_flow(self, process_step, profile_data, context_data=None):
        if process_step == "ideas":
            return self.idea_agent.suggest_ideas(profile_data)
        elif process_step == "architecture":
            idea = context_data.get("selected_idea", "A cool AI project")
            return self.builder_agent.plan_architecture(idea, profile_data)
        elif process_step == "tasks":
            architecture = context_data.get("architecture", "Basic Client-Server")
            return self.task_agent.allocate_tasks(architecture, profile_data)
        elif process_step == "learning":
            tasks = context_data.get("last_tasks", "")
            return self.learning_agent.suggest_resources(tasks, profile_data)
        elif process_step == "problem_analysis":
            theme = profile_data.get("theme", "Open Innovation")
            return self.problem_agent.analyze_problem(theme)
        elif process_step == "coding_help":
            arch = context_data.get("architecture", "Unknown architecture")
            task = context_data.get("task", "General debugging")
            return self.coding_agent.assist_code(arch, task)
        elif process_step == "deployment":
            arch = context_data.get("architecture", "Unknown architecture")
            return self.deployment_agent.guide_deployment(arch)
        elif process_step == "strategy":
            idea = context_data.get("selected_idea", "")
            arch = context_data.get("architecture", "")
            return self.strategy_agent.plan_presentation(idea, arch)
        elif process_step == "judge":
            idea = context_data.get("selected_idea", "")
            arch = context_data.get("architecture", "")
            return self.judge_agent.simulate_questions(idea, arch)
        else:
            return "Unknown process step."
