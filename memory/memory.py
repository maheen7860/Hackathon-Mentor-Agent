import json
import os

class Memory:
    def __init__(self, file_path="user_profile/user_data.json"):
        self.file_path = file_path
        os.makedirs(os.path.dirname(self.file_path), exist_ok=True)
        if not os.path.exists(self.file_path):
            self.save_data({})
            
    def load_data(self):
        try:
            with open(self.file_path, "r") as f:
                return json.load(f)
        except Exception:
            return {}

    def save_data(self, data):
        with open(self.file_path, "w") as f:
            json.dump(data, f, indent=4)
