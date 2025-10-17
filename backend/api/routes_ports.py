from fastapi import APIRouter, HTTPException
from agent.agent_core import scan_ports_tool, check_port_open, free_port, assign_free_port, get_project_port

router = APIRouter()

@router.get("/scan")
def scan():
    try:
        return scan_ports_tool()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/check/{port}")
def check(port: int):
    try:
        return {"open": check_port_open(port)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/free/{port}")
def free(port: int):
    try:
        result = free_port(port)
        return {"message": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/assign")
def assign(project_name: str, start_port: int = 8000, end_port: int = 9000):
    try:
        port = assign_free_port(project_name, start_port, end_port)
        return {"project": project_name, "assigned_port": port}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/project/{project_name}")
def get_port(project_name: str):
    port = get_project_port(project_name)
    if port is None:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"project": project_name, "port": port}