from smolagents import CodeAgent, LiteLLMModel, tool
from .tools.scan_ports import scan_open_ports, is_port_open
from .tools.manage_process import kill_process_by_pid, kill_process_by_port
from .tools.docker_tools import list_containers, get_container_by_port, stop_container
from .tools.assign_port import find_free_port, assign_port_to_project
from .tools.folder_scanner import scan_folders_for_ports, get_repo_structures
from .tools.conflict_resolver import detect_port_conflicts, resolve_port_conflicts, get_port_statistics
from .tools.file_updater import update_ports_in_files, update_single_file_port
from db.config_manager import ConfigManager
import ollama  # For potential direct interactions if needed
from typing import List, Dict, Optional, Any
import time

# Define tools with @tool decorator for smolagents
@tool
def scan_ports_tool() -> List[Dict[str, Any]]:
    """Scans for open ports and returns list of ports with process info."""
    return scan_open_ports()

@tool
def check_port_open(port: int) -> bool:
    """Checks if a specific port is open.

    Args:
        port (int): The port number to check.

    Returns:
        bool: True if the port is open, False otherwise.
    """
    return is_port_open(port)

@tool
def kill_by_pid(pid: int) -> str:
    """ kills a process by its PID.

    Args:
        pid (int): The process ID to kill.

    Returns:
        str: Success message or error.
    """
    return kill_process_by_pid(pid)

@tool
def free_port(port: int) -> str:
    """Frees a port by killing the associated process.

    Args:
        port (int): The port to free.

    Returns:
        str: Success message or error.
    """
    return kill_process_by_port(port)

@tool
def list_docker_containers() -> List[Dict[str, Any]]:
    """Lists all Docker containers with their port mappings."""
    return list_containers()

@tool
def get_container_for_port(port: int) -> Optional[Dict[str, Any]]:
    """Gets the Docker container using the specified host port.

    Args:
        port (int): The host port to search for.

    Returns:
        dict: Container info or None.
    """
    return get_container_by_port(port)

@tool
def stop_docker_container(container_id: str) -> str:
    """Stops a Docker container by its ID.

    Args:
        container_id (str): The ID of the container to stop.

    Returns:
        str: Success message or error.
    """
    return stop_container(container_id)

@tool
def assign_free_port(project_name: str, start_port: int = 8000, end_port: int = 9000) -> int:
    """Assigns a free port to a project and records it in the database.

    Args:
        project_name (str): Name of the project.
        start_port (int): Starting port range (default 8000).
        end_port (int): Ending port range (default 9000).

    Returns:
        int: Assigned port.
    """
    return assign_port_to_project(project_name, start_port, end_port)

@tool
def get_project_port(project_name: str) -> Optional[int]:
    """Gets the assigned port for a project from the database.

    Args:
        project_name (str): Name of the project.

    Returns:
        int or None: Assigned port or None if not found.
    """
    config = ConfigManager()
    project = config.get_project(project_name)
    return project['port'] if project else None

@tool
def discover_ports_in_folders(folders: List[str]) -> Dict[str, Any]:
    """Discovers ports in specified folders using AI-powered analysis.

    Args:
        folders (List[str]): List of folder paths to scan.

    Returns:
        Dict[str, Any]: Dictionary containing discovered ports and conflicts.
    """
    # Scan folders for ports
    discovered_ports = scan_folders_for_ports(folders)
    
    # Get repository structures for better context
    repo_structures = get_repo_structures(folders)
    
    # Detect conflicts
    conflicts = detect_port_conflicts(discovered_ports)
    
    # Get statistics
    stats = get_port_statistics(discovered_ports)
    
    return {
        'discovered_ports': discovered_ports,
        'conflicts': conflicts,
        'repo_structures': repo_structures,
        'statistics': stats
    }

@tool
def resolve_port_conflicts_ai(resolutions: Dict[int, int]) -> Dict[str, Any]:
    """Resolves port conflicts by updating files with new ports.

    Args:
        resolutions (Dict[int, int]): Dictionary mapping old ports to new ports.

    Returns:
        Dict[str, Any]: Result of the conflict resolution.
    """
    # Prepare updates for file updater
    updates = []
    for old_port, new_port in resolutions.items():
        # This would need to be enhanced to include file paths
        # For now, we'll use the conflict resolver
        updates.append({
            'old_port': old_port,
            'new_port': new_port,
            'file_path': '',  # Would be populated from conflict data
            'context': ''
        })
    
    # Update files
    result = update_ports_in_files(updates)
    
    # Also update the conflict resolver
    conflict_result = resolve_port_conflicts(resolutions)
    
    return {
        'file_updates': result,
        'conflict_resolution': conflict_result,
        'success': result['success'] and conflict_result['success']
    }

@tool
def analyze_repository_structure(folders: List[str]) -> Dict[str, Any]:
    """Analyzes repository structures for better AI context.

    Args:
        folders (List[str]): List of folder paths to analyze.

    Returns:
        Dict[str, Any]: Repository structure analysis.
    """
    return get_repo_structures(folders)

# Set up the model using Ollama via LiteLLM
model = LiteLLMModel(model_id='ollama_chat/llama3.2:1b')

# List of tools for the agent
tools = [
    scan_ports_tool,
    check_port_open,
    kill_by_pid,
    free_port,
    list_docker_containers,
    get_container_for_port,
    stop_docker_container,
    assign_free_port,
    get_project_port,
    discover_ports_in_folders,
    resolve_port_conflicts_ai,
    analyze_repository_structure
]

# Create the CodeAgent
agent = CodeAgent(tools=tools, model=model)

# Function to run the agent with a user query
def run_agent(query: str):
    response = agent.run(query)
    return response

# For memory/context, we can use ConfigManager to store/retrieve project info
# Additional memory can be added if needed, e.g., conversation history in TinyDB