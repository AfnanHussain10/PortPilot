from fastapi import FastAPI
from api.routes_ports import router as ports_router
from api.routes_docker import router as docker_router
from api.routes_ai import router as ai_router
from api.routes_discovery import router as discovery_router

app = FastAPI(title="PortPilot API")

app.include_router(ports_router, prefix="/ports", tags=["Ports"])
app.include_router(docker_router, prefix="/docker", tags=["Docker"])
app.include_router(ai_router, prefix="/ai", tags=["AI"])
app.include_router(discovery_router, prefix="/ai", tags=["AI Discovery"])

@app.get("/")
def read_root():
    return {"message": "Welcome to PortPilot API"}