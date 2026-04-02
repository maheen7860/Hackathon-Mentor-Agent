from tools.tools import get_openai_response

class DeploymentAgent:
    def guide_deployment(self, architecture):
        prompt = f"Based on this architecture ({architecture}), create a step-by-step guide to hosting and deploying this project quickly for a hackathon."
        system_prompt = "You are the Deployment Agent. You specialize in PaaS like Vercel, Heroku, AWS, and Streamlit Cloud, guiding students to a live demo."
        return get_openai_response(prompt, system_prompt)
