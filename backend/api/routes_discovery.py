from fastapi import APIRouter, HTTPException, Body
from pydantic import BaseModel
from agent.agent_core import discover_ports_in_folders, resolve_port_conflicts_ai, analyze_repository_structure
from typing import List, Dict, Any

router = APIRouter()

class FolderDiscoveryRequest(BaseModel):
    folders: List[str]
    containers: List[str] = []

class ConflictResolutionRequest(BaseModel):
    resolutions: Dict[int, int]

class RepositoryAnalysisRequest(BaseModel):
    folders: List[str]

@router.post("/discover-ports")
def discover_ports(request: FolderDiscoveryRequest = Body(...)):
    """Discover ports in specified folders using AI analysis."""
    try:
        if not request.folders:
            raise HTTPException(status_code=400, detail="No folders provided")
        
        result = discover_ports_in_folders(request.folders)
        return {
            "success": True,
            "discovered_ports": result["discovered_ports"],
            "conflicts": result["conflicts"],
            "repo_structures": result["repo_structures"],
            "statistics": result["statistics"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/resolve-conflicts")
def resolve_conflicts(request: ConflictResolutionRequest = Body(...)):
    """Resolve port conflicts by updating files with new ports."""
    try:
        if not request.resolutions:
            raise HTTPException(status_code=400, detail="No resolutions provided")
        
        result = resolve_port_conflicts_ai(request.resolutions)
        return {
            "success": result["success"],
            "file_updates": result["file_updates"],
            "conflict_resolution": result["conflict_resolution"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/analyze-repositories")
def analyze_repositories(request: RepositoryAnalysisRequest = Body(...)):
    """Analyze repository structures for better AI context."""
    try:
        if not request.folders:
            raise HTTPException(status_code=400, detail="No folders provided")
        
        result = analyze_repository_structure(request.folders)
        return {
            "success": True,
            "repo_structures": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/scan-status")
def get_scan_status():
    """Get the current status of port scanning operations."""
    # This could be enhanced to track ongoing scans
    return {
        "status": "idle",
        "active_scans": 0,
        "last_scan": None
    }
