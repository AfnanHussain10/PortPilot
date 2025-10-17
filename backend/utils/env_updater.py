import os
from dotenv import load_dotenv, set_key

def update_env_file(env_path: str, key: str, value: str):
    """
    Updates or adds a key-value pair in the .env file.
    """
    # Load existing .env if it exists
    if os.path.exists(env_path):
        load_dotenv(env_path)
    
    # Set the key-value
    set_key(env_path, key, value)
    print(f"Updated {env_path} with {key}={value}")

# Example usage: update_env_file('.env', 'PORT', '8080')