from fastapi import FastAPI, HTTPException, UploadFile, File, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import os
import sys
import shutil
import asyncio

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from context_map import init_db, add_node, query_map, get_all_nodes
from context_map.instagram_parser import parse_saved_posts

app = FastAPI(title="Kamsi Context Map AI Brain")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class NodeCreate(BaseModel):
    url: str
    platform: str
    title: str
    description: str
    thumbnail: Optional[str] = None

class QueryRequest(BaseModel):
    query: str

# --- background classifier ---
async def classify_untagged_nodes():
    from context_map.database import get_untagged_nodes, update_node_tags
    from context_map.classifier import classify_node

    nodes = await get_untagged_nodes()
    for node in nodes:
        try:
            tags = await classify_node(node["title"], node["description"], node["platform"])
            await update_node_tags(node["id"], tags)
            await asyncio.sleep(15)
        except Exception as e:
            print(f"Classification failed for node {node['id']}: {e}")

@app.on_event("startup")
async def startup_event():
    await init_db()
    asyncio.create_task(classify_untagged_nodes())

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

# --- import endpoint ---
@app.post("/import")
async def import_instagram(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    temp_path = f"temp_{file.filename}"
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        nodes = parse_saved_posts(temp_path)
        saved = 0
        for node in nodes:
            try:
                await add_node(
                    url=node["url"],
                    platform=node["platform"],
                    title=node["title"],
                    description=node["description"],
                    thumbnail=node.get("thumbnail")
                )
                saved += 1
            except Exception as e:
                print(f"Skipped node: {e}")

        background_tasks.add_task(classify_untagged_nodes)
        return {
            "imported": saved,
            "total": len(nodes),
            "status": "import done, classification running in background"
        }
    finally:
        os.remove(temp_path)

if __name__ == "__main__":
    # pyrefly: ignore [missing-import]
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)