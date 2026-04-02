import streamlit as st
import json
import copy
from agents.orchestrator import Orchestrator
from memory.memory import Memory
from user_profile.survey import get_survey_questions
from tools.tools import get_openai_response

st.set_page_config(page_title="AI Hackathon Mentor", page_icon="🚀", layout="wide")

menu = [
    "1. Profile Setup", 
    "2. Problem Analysis",
    "3. Idea Generation", 
    "4. System Architecture", 
    "5. Task Allocation",
    "6. Skill Gap & Learning",
    "7. Coding Assistant",
    "8. Deployment Guide",
    "9. Pitch Strategy & Judge Sim"
]

def main():
    st.title("🚀 AI-Powered Hackathon Mentor & Team Intelligence System")
    st.markdown("Your virtual mentor guiding you from idea to presentation!")
    
    memory = Memory("user_profile/user_data.json")
    user_data = memory.load_data()
    orchestrator = Orchestrator()
    
    # Initialize session state for navigation
    if "current_phase" not in st.session_state:
        st.session_state.current_phase = menu[0]
        
    # By using key="current_phase", Streamlit safely syncs this dropdown with state!
    choice = st.sidebar.selectbox("Hackathon Phase", menu, key="current_phase")
    current_index = menu.index(choice)
    
    # Sidebar History functionality
    st.sidebar.divider()
    with st.sidebar.expander("🕰️ Project History", expanded=False):
        archives = user_data.get("archived_projects", [])
        if not archives:
            st.info("No completed projects yet.")
        else:
            for i, proj in enumerate(archives):
                theme = proj.get("theme", "")
                title = f"Project: {theme}" if theme else f"Project {i+1}"
                
                # Render old projects as clean button links
                if st.button(f"📄 View {title}", key=f"view_hist_{i}", use_container_width=True):
                    st.session_state.viewing_archive = i
                    st.rerun()
                    
    # Archive UI override (Professional Page for History)
    if "viewing_archive" in st.session_state and st.session_state.viewing_archive is not None:
        idx = st.session_state.viewing_archive
        if idx < len(archives):
            proj = archives[idx]
            st.header(f"🗄️ Project Archive: {proj.get('theme', f'Project {idx+1}')}")
            st.markdown("---")
            
            # Row 1: Profile as metrics/cards
            col1, col2, col3 = st.columns(3)
            col1.metric("Team Size", proj.get("team_size", "N/A"))
            col2.metric("Experience", proj.get("experience", "N/A"))
            col3.metric("Time Available", proj.get("time_available", "N/A"))
            
            st.info(f"**Skills Profile:** {proj.get('skills', 'N/A')}")
            st.success(f"**Winning Idea Selection:**\n{proj.get('selected_idea', 'None selected')}")

            st.write("### 🏗️ Architecture & Development")
            with st.expander("System Architecture Details", expanded=False):
                st.write(proj.get("last_architecture", "No architecture recorded."))
            with st.expander("Task Allocation & Skill Gaps", expanded=False):
                st.markdown("**Role Tasks:**")
                st.write(proj.get("last_tasks", "No tasks recorded."))
                st.divider()
                st.markdown("**Learning Path Links:**")
                st.write(proj.get("last_learning", "No learning gaps identified."))
                
            st.write("### 🎤 Final Deliverables")
            with st.expander("Deployment Strategy", expanded=False):
                st.write(proj.get("last_deployment", "No deployment recorded."))
            with st.expander("5. Pitch & Strategy", expanded=False):
                st.write(proj.get("last_strategy", "None"))
                st.divider()
                st.write(proj.get("last_judge", "None"))
                
            with st.expander("💬 Archived Chat Queries", expanded=False):
                has_chats = False
                for i, phase_name in enumerate(menu):
                    chat_key = f"chat_{i}"
                    if chat_key in proj and proj[chat_key]:
                        has_chats = True
                        st.write(f"**Chat from {phase_name}**")
                        for msg in proj[chat_key]:
                            if msg['role'] == 'user':
                                st.info(f"👤 **You:** {msg['content']}")
                            else:
                                st.success(f"🤖 **Mentor:** {msg['content']}")
                        st.markdown("---")
                if not has_chats:
                    st.write("No chat queries recorded for this project.")

            st.markdown("---")
            if st.button("⬅️ Exit Archive & Return to Active Project", type="primary", use_container_width=True):
                st.session_state.viewing_archive = None
                st.rerun()
            return # Stop drawing the rest of the UI!

    # Callback executes before layout, completely avoiding state loop bugs!
    def on_next_phase():
        idx = menu.index(st.session_state.current_phase)
        if idx < len(menu) - 1:
            st.session_state.current_phase = menu[idx + 1]
            
    def on_restart():
        archives = user_data.get("archived_projects", [])
        archive_data = copy.deepcopy(user_data)
        if "archived_projects" in archive_data:
            del archive_data["archived_projects"]
        archives.append(archive_data)
        
        user_data.clear()
        user_data["archived_projects"] = archives
        memory.save_data(user_data)
        
        st.session_state.congrats = True
        st.session_state.current_phase = menu[0]
        st.session_state.edit_profile = False
    
    if choice == "1. Profile Setup":
        if st.session_state.get("congrats", False):
            st.balloons()
            st.success("🌟 Congratulations on completing your Hackathon mentorship project plan! Your project has been securely archived in your History tab. Time for a new adventure!")
            st.session_state.congrats = False
            
        st.header("📋 Team Profiling & Setup")
        questions = get_survey_questions()
        
        # Professional View mode if already filled out
        if user_data.get("skills") and not st.session_state.get("edit_profile"):
            st.success("✅ Your Team Profile is successfully active and loaded in Memory!")
            
            col_a, col_b = st.columns(2)
            with col_a:
                st.markdown(f"**🏹 Theme:** {user_data.get('theme', 'N/A')}")
                st.markdown(f"**💻 Skills:** {user_data.get('skills', 'N/A')}")
            with col_b:
                st.markdown(f"**🎓 Experience:** {user_data.get('experience', 'N/A')}")
                st.markdown(f"**👥 Team Size:** {user_data.get('team_size', 1)}")
                st.markdown(f"**⏱️ Time:** {user_data.get('time_available', 'N/A')}")
                
            st.divider()
            col_btn1, col_btn2 = st.columns([1, 4])
            with col_btn1:
                if st.button("✏️ Edit Profile"):
                    st.session_state.edit_profile = True
                    st.rerun()
            with col_btn2:
                st.button("Next Phase ➡️", key="next_1_dash", on_click=on_next_phase, type="primary")

        else: # Edit Mode
            with st.form("team_profile_form"):
                skills = st.text_input(questions[0], user_data.get("skills", ""))
                
                exp_options = ["Beginner", "Intermediate", "Advanced"]
                current_exp = user_data.get("experience", "Intermediate")
                if current_exp not in exp_options:
                    current_exp = "Intermediate"
                
                experience = st.selectbox(questions[1], exp_options, index=exp_options.index(current_exp))
                team_size = st.number_input(questions[2], min_value=1, value=user_data.get("team_size", 1))
                time_available = st.text_input(questions[3], user_data.get("time_available", "48 hours"))
                theme = st.text_input(questions[4], user_data.get("theme", ""))
                
                submit = st.form_submit_button("Save Profile & Lock-In")
                if submit:
                    profile = {
                        "skills": skills,
                        "experience": experience,
                        "team_size": team_size,
                        "time_available": time_available,
                        "theme": theme
                    }
                    user_data.update(profile)
                    memory.save_data(user_data)
                    st.session_state.edit_profile = False
                    st.success("Profile saved successfully!")
                    st.rerun()
                    
            if not st.session_state.get("edit_profile") and not user_data.get("skills"):
                pass # First time user hasn't created profile yet
            else:
                pass 

    elif choice == "2. Problem Analysis":
        st.header("🔍 Problem Statement Analyzer")
        if not user_data.get("theme"):
            st.warning("Please specify a hackathon theme in the Profile Setup first.")
        else:
            if st.button("Generate Problem Framework"):
                with st.spinner("Breaking down the problem..."):
                    analysis = orchestrator.process_hackathon_flow("problem_analysis", user_data)
                    user_data["last_analysis"] = analysis
                    memory.save_data(user_data)
            if "last_analysis" in user_data:
                st.markdown("### Latest Analysis")
                st.write(user_data["last_analysis"])
                
            st.button("Next Phase ➡️", key="next_2", on_click=on_next_phase)

    elif choice == "3. Idea Generation":
        st.header("💡 Hackathon Ideas")
        if not user_data.get("skills"):
            st.warning("Please complete your profile setup first.")
        else:
            if st.button("Generate Ideas"):
                with st.spinner("Brainstorming ideas..."):
                    ideas = orchestrator.process_hackathon_flow("ideas", user_data)
                    user_data["last_ideas"] = ideas
                    memory.save_data(user_data)
            
            if "last_ideas" in user_data:
                st.markdown("### Generated Ideas")
                st.write(user_data["last_ideas"])
                selected_idea = st.text_area("Select your favorite idea and elaborate slightly (for next steps):", user_data.get("selected_idea", ""))
                if st.button("Save Selected Idea"):
                    user_data["selected_idea"] = selected_idea
                    memory.save_data(user_data)
                    st.success("Selected idea saved!")
                    
            st.button("Next Phase ➡️", key="next_3", on_click=on_next_phase)

    elif choice == "4. System Architecture":
        st.header("🏗️ System Architecture Builder")
        if not user_data.get("selected_idea"):
            st.warning("Please select an idea in the Idea Generation phase first.")
        else:
            if st.button("Generate Architecture Plan"):
                with st.spinner("Designing system architecture..."):
                    context = {"selected_idea": user_data.get("selected_idea")}
                    arch = orchestrator.process_hackathon_flow("architecture", user_data, context)
                    user_data["last_architecture"] = arch
                    memory.save_data(user_data)
                    
            if "last_architecture" in user_data:
                st.markdown("### Generated Architecture")
                st.write(user_data["last_architecture"])
                
            st.button("Next Phase ➡️", key="next_4", on_click=on_next_phase)

    elif choice == "5. Task Allocation":
        st.header("👥 Task Allocation")
        if not user_data.get("last_architecture"):
            st.warning("Please generate your system architecture first.")
        else:
            if st.button("Allocate Tasks to Team"):
                with st.spinner("Assigning tasks based on skills..."):
                    context = {"architecture": user_data.get("last_architecture")}
                    tasks = orchestrator.process_hackathon_flow("tasks", user_data, context)
                    user_data["last_tasks"] = tasks
                    memory.save_data(user_data)
                    
            if "last_tasks" in user_data:
                st.markdown("### Assigned Tasks")
                st.write(user_data["last_tasks"])
                
            st.button("Next Phase ➡️", key="next_5", on_click=on_next_phase)
            
    elif choice == "6. Skill Gap & Learning":
        st.header("📚 Skill Gap Detection & Learning Paths")
        if not user_data.get("last_tasks"):
            st.warning("Please generate Task Allocations first.")
        else:
            if st.button("Identify Gaps & Get Tutorials"):
                with st.spinner("Analyzing team profile for missing skills..."):
                    context = {"last_tasks": user_data.get("last_tasks")}
                    learning = orchestrator.process_hackathon_flow("learning", user_data, context)
                    user_data["last_learning"] = learning
                    memory.save_data(user_data)
                    
            if "last_learning" in user_data:
                st.markdown("### Suggested Learning Resources")
                st.write(user_data["last_learning"])
                
            st.button("Next Phase ➡️", key="next_learning", on_click=on_next_phase)

    elif choice == "7. Coding Assistant":
        st.header("💻 Coding Assistant Agent")
        if not user_data.get("last_architecture"):
            st.warning("Please setup your architecture in phase 4 first.")
        else:
            arch = user_data.get("last_architecture", "General Stack")
            task_query = st.text_area("What specific task do you need help coding?", "e.g., How do I connect the Streamlit frontend to my backend?")
            if st.button("Get Code Help"):
                with st.spinner("Writing code..."):
                    context = {"architecture": arch, "task": task_query}
                    code_help = orchestrator.process_hackathon_flow("coding_help", user_data, context)
                    st.write(code_help)
                    
            st.button("Next Phase ➡️", key="next_6", on_click=on_next_phase)

    elif choice == "8. Deployment Guide":
        st.header("🚀 Deployment Agent")
        if not user_data.get("last_architecture"):
            st.warning("Please generate your system architecture first so I know what to deploy.")
        else:
            if st.button("Generate Deployment Guide"):
                with st.spinner("Generating step-by-step deployment..."):
                    context = {"architecture": user_data["last_architecture"]}
                    deployment_guide = orchestrator.process_hackathon_flow("deployment", user_data, context)
                    user_data["last_deployment"] = deployment_guide
                    memory.save_data(user_data)
                    
            if "last_deployment" in user_data:
                st.markdown("### Deployment Guide")
                st.write(user_data["last_deployment"])
                
            st.button("Next Phase ➡️", key="next_7", on_click=on_next_phase)

    elif choice == "9. Pitch Strategy & Judge Sim":
        st.header("🎤 Pitch Strategy & Judge Simulator")
        col1, col2 = st.columns(2)
        
        with col1:
            st.subheader("Pitch Framework")
            if st.button("Draft Presentation Outline"):
                with st.spinner("Drafting pitch outline..."):
                    context = {
                        "selected_idea": user_data.get("selected_idea", "General project"),
                        "architecture": user_data.get("last_architecture", "General stack")
                    }
                    strategy = orchestrator.process_hackathon_flow("strategy", user_data, context)
                    user_data["last_strategy"] = strategy
                    memory.save_data(user_data)
            if "last_strategy" in user_data:
                st.write(user_data["last_strategy"])
                
        with col2:
            st.subheader("Judge QA Simulator")
            if st.button("Simulate Hackathon Judges"):
                with st.spinner("Preparing tough questions..."):
                    context = {
                        "selected_idea": user_data.get("selected_idea", "General project"),
                        "architecture": user_data.get("last_architecture", "General stack")
                    }
                    judge = orchestrator.process_hackathon_flow("judge", user_data, context)
                    user_data["last_judge"] = judge
                    memory.save_data(user_data)
            if "last_judge" in user_data:
                st.warning(user_data["last_judge"])
                
        st.divider()
        st.button("🎉 Complete Project & Archive", type="primary", on_click=on_restart)

    # DOUBT CHAT BOT IN EVERY PHASE
    st.divider()
    st.subheader(f"💬 Doubt Clearance & More Options ({choice})")
    
    phase_chat_key = f"chat_{current_index}"
    if phase_chat_key not in user_data:
        user_data[phase_chat_key] = []

    chat_messages = user_data[phase_chat_key]
    
    # Hide all older chats in an expander button specifically for chat history
    if len(chat_messages) > 2:
        with st.expander("🕰️ View Earlier Chat History"):
            for msg in chat_messages[:-2]:
                st.chat_message(msg["role"]).write(msg["content"])

    # Always keep the single most recent Q&A interaction visible so you instantly see the answer
    for msg in chat_messages[-2:]:
        st.chat_message(msg["role"]).write(msg["content"])

    if prompt := st.chat_input("Ask a doubt, ask for another idea, or request help with this phase..."):
        user_data[phase_chat_key].append({"role": "user", "content": prompt})
        # Note: We run the answer cleanly, and st.rerun pushes it to the UI in the next drawing phase
        with st.spinner("Thinking..."):
            context_string = json.dumps({k: v for k, v in user_data.items() if not k.startswith("chat_")})
            ai_prompt = f"Phase context: {choice}\nProject Context: {context_string}\nUser's Request: {prompt}"
            response = get_openai_response(ai_prompt, "You are a helpful Hackathon Assistant Mentor. Address the user's doubt, or provide alternative responses if they want more ideas. Refer to their current context.")
            user_data[phase_chat_key].append({"role": "assistant", "content": response})
            memory.save_data(user_data)
            st.rerun()

if __name__ == '__main__':
    main()
