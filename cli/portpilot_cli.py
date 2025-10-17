import typer
import requests

app = typer.Typer(name="portpilot", help="PortPilot CLI for managing ports and Docker containers.")

API_BASE_URL = "http://localhost:8000"  # Assuming the FastAPI server runs on port 8000

@app.command()
def scan_ports():
    """Scan for open ports."""
    response = requests.get(f"{API_BASE_URL}/ports/scan")
    if response.status_code == 200:
        typer.echo(response.json())
    else:
        typer.echo(f"Error: {response.text}")

@app.command()
def check_port(port: int):
    """Check if a specific port is open."""
    response = requests.get(f"{API_BASE_URL}/ports/check/{port}")
    if response.status_code == 200:
        typer.echo(response.json())
    else:
        typer.echo(f"Error: {response.text}")

@app.command()
def free_port(port: int):
    """Free a specific port by killing the associated process."""
    response = requests.post(f"{API_BASE_URL}/ports/free/{port}")
    if response.status_code == 200:
        typer.echo(response.json()["message"])
    else:
        typer.echo(f"Error: {response.text}")

@app.command()
def assign_port(project_name: str, start_port: int = 8000, end_port: int = 9000):
    """Assign a free port to a project."""
    response = requests.post(f"{API_BASE_URL}/ports/assign", params={"project_name": project_name, "start_port": start_port, "end_port": end_port})
    if response.status_code == 200:
        data = response.json()
        typer.echo(f"Assigned port {data['assigned_port']} to project {data['project']}")
    else:
        typer.echo(f"Error: {response.text}")

@app.command()
def get_project_port(project_name: str):
    """Get the assigned port for a project."""
    response = requests.get(f"{API_BASE_URL}/ports/project/{project_name}")
    if response.status_code == 200:
        data = response.json()
        typer.echo(f"Project {data['project']} is assigned port {data['port']}")
    else:
        typer.echo(f"Error: {response.text}")

@app.command()
def list_containers():
    """List all Docker containers."""
    response = requests.get(f"{API_BASE_URL}/docker/list")
    if response.status_code == 200:
        typer.echo(response.json())
    else:
        typer.echo(f"Error: {response.text}")

@app.command()
def get_container_by_port(port: int):
    """Get Docker container by port."""
    response = requests.get(f"{API_BASE_URL}/docker/container/{port}")
    if response.status_code == 200:
        typer.echo(response.json())
    else:
        typer.echo(f"Error: {response.text}")

@app.command()
def stop_container(container_id: str):
    """Stop a Docker container by ID."""
    response = requests.post(f"{API_BASE_URL}/docker/stop/{container_id}")
    if response.status_code == 200:
        typer.echo(response.json()["message"])
    else:
        typer.echo(f"Error: {response.text}")

@app.command()
def ai_query(query: str):
    """Query the AI agent with natural language."""
    response = requests.post(f"{API_BASE_URL}/ai/query", json={"query": query})
    if response.status_code == 200:
        typer.echo(response.json()["response"])
    else:
        typer.echo(f"Error: {response.text}")

if __name__ == "__main__":
    app()