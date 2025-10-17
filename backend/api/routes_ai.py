from fastapi import APIRouter, HTTPException, Body
from agent.agent_core import run_agent
from pydantic import BaseModel

class QueryInput(BaseModel):
    query: str

router = APIRouter()

@router.post("/query")
def ai_query(input: QueryInput = Body(...)):
    try:
        response = run_agent(input.query)
        return {"response": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))