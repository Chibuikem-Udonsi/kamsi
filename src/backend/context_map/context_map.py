import uuid
from datetime import datetime
from .database import add_node_to_db, get_all_nodes
from .classifier import classify_node
from .query_engine import embed_node

async def add_node(url: str, platform: str, title: str, description: str, thumbnail: str = None):
    node_id = str(uuid.uuid4())
    saved_at = datetime.utcnow().isoformat()
    
    ai_tags = await classify_node(title, description, platform)
    
    node = {
        "id": node_id,
        "url": url,
        "platform": platform,
        "title": title,
        "description": description,
        "thumbnail": thumbnail,
        "saved_at": saved_at,
        "ai_tags": ai_tags,
        "related_nodes": []
    }
    
    nodes = await get_all_nodes()
    for existing in nodes:
        if existing["ai_tags"].get("parent_topic") == ai_tags.get("parent_topic") and ai_tags.get("parent_topic"):
            node["related_nodes"].append(existing["id"])
    
    await add_node_to_db(node)
    await embed_node(node)
    
    return node
