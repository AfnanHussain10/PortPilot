from fastapi import APIRouter, HTTPException
from agent.agent_core import list_docker_containers, get_container_for_port, stop_docker_container

router = APIRouter()

@router.get("/list")
def list_all():
    try:
        containers = list_docker_containers()
        return containers
    except Exception as e:
        # Return empty list if Docker is not available
        if "Docker" in str(e) or "docker" in str(e).lower():
            return []
        raise HTTPException(status_code=500, detail=f"Docker error: {str(e)}")

@router.get("/container/{port}")
def get_by_port(port: int):
    try:
        container = get_container_for_port(port)
        if not container:
            raise HTTPException(status_code=404, detail="No container found for this port")
        return container
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/stop/{container_id}")
def stop(container_id: str):
    try:
        result = stop_docker_container(container_id)
        if result:
            return {"message": f"Container {container_id} stopped successfully"}
        else:
            return {"message": f"Failed to stop container {container_id}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Docker error: {str(e)}")