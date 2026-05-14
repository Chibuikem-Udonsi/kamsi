import aiosqlite
import os
import json
from pathlib import Path

# In a real Electron app, this would be passed from the main process
# For now, we'll store it in the project root or user's app data
DB_PATH = os.getenv("KAMSI_DB_PATH", "kamsi.db")

async def init_db():
    schema_path = Path(__file__).parent / "schema.sql"
    with open(schema_path, "r") as f:
        schema = f.read()
    
    async with aiosqlite.connect(DB_PATH) as db:
        await db.executescript(schema)
        await db.commit()

async def add_node_to_db(node: dict):
    tags_str = json.dumps(node["ai_tags"].get("tags", []))
    ai_tags = node.get("ai_tags", {})
    
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute('''
            INSERT OR REPLACE INTO nodes 
            (id, url, platform, title, description, thumbnail, saved_at, 
            technique, vibe, software, parent_topic, sub_topic, tags)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            node["id"], node["url"], node["platform"], node["title"],
            node["description"], node["thumbnail"], node["saved_at"],
            ai_tags.get("technique"), ai_tags.get("vibe"), ai_tags.get("software"),
            ai_tags.get("parent_topic"), ai_tags.get("sub_topic"), tags_str
        ))
        
        for related_id in node.get("related_nodes", []):
            await db.execute('''
                INSERT OR IGNORE INTO edges (source_id, target_id) VALUES (?, ?)
            ''', (node["id"], related_id))
            
        await db.commit()

async def get_node_by_id(node_id: str) -> dict:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute("SELECT * FROM nodes WHERE id = ?", (node_id,))
        row = await cursor.fetchone()
        if not row:
            return None
            
        node = dict(row)
        node["ai_tags"] = {
            "technique": node.pop("technique"),
            "vibe": node.pop("vibe"),
            "software": node.pop("software"),
            "parent_topic": node.pop("parent_topic"),
            "sub_topic": node.pop("sub_topic"),
            "tags": json.loads(node.pop("tags")) if node.get("tags") else []
        }
        
        cursor = await db.execute("SELECT target_id FROM edges WHERE source_id = ?", (node_id,))
        rows = await cursor.fetchall()
        node["related_nodes"] = [r["target_id"] for r in rows]
        
        return node

async def get_all_nodes() -> list:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute("SELECT * FROM nodes")
        rows = await cursor.fetchall()
        
        nodes = []
        for row in rows:
            node = dict(row)
            node["ai_tags"] = {
                "technique": node.pop("technique"),
                "vibe": node.pop("vibe"),
                "software": node.pop("software"),
                "parent_topic": node.pop("parent_topic"),
                "sub_topic": node.pop("sub_topic"),
                "tags": json.loads(node.pop("tags")) if node.get("tags") else []
            }
            nodes.append(node)
        return nodes
async def get_untagged_nodes() -> list:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute(
            "SELECT id, title, description, platform FROM nodes WHERE technique IS NULL"
        )
        rows = await cursor.fetchall()
        return [dict(row) for row in rows]

async def update_node_tags(node_id: str, ai_tags: dict):
    tags_str = json.dumps(ai_tags.get("tags", []))
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute('''
            UPDATE nodes SET
                technique = ?,
                vibe = ?,
                software = ?,
                parent_topic = ?,
                sub_topic = ?,
                tags = ?
            WHERE id = ?
        ''', (
            ai_tags.get("technique"),
            ai_tags.get("vibe"),
            ai_tags.get("software"),
            ai_tags.get("parent_topic"),
            ai_tags.get("sub_topic"),
            tags_str,
            node_id
        ))
        await db.commit()