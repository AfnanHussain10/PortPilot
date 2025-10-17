import socket
from db.config_manager import ConfigManager

def find_free_port(start_port=8000, end_port=9000):
    for port in range(start_port, end_port + 1):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(('localhost', port)) != 0:
                return port
    raise ValueError("No free ports available in the range")

def assign_port_to_project(project_name, start_port=8000, end_port=9000):
    port = find_free_port(start_port, end_port)
    config = ConfigManager()
    config.set_project_port(project_name, port)
    return port