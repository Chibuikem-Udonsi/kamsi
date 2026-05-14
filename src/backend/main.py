from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional
import os
import sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from context_map import init_db, add_node, query_map, get_all_nodes

app = FastAPI(title="Kamsi Context Map AI Brain")

class NodeCreate(BaseModel):
    url: str
    platform: str
    title: str
    description: str
    thumbnail: Optional[str] = None

class QueryRequest(BaseModel):
    query: str

@app.on_event("startup")
async def startup_event():
    await init_db()

@app.post("/nodes")
async def create_node(node: NodeCreate):
    try:
        result = await add_node(
            url=node.url,
            platform=node.platform,
            title=node.title,
            description=node.description,
            thumbnail=node.thumbnail
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/query")
async def search_map(req: QueryRequest):
    try:
        results = await query_map(req.query)
        return {"results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/nodes")
async def list_nodes():
    try:
        nodes = await get_all_nodes()
        return {"nodes": nodes}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
