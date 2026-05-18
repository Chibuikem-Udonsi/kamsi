import chromadb
import json
from .database import get_all_nodes, get_node_by_id, update_node_tags
from .classifier import classify_node
from groq import AsyncGroq
import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

chroma_client = chromadb.PersistentClient(path="chroma_db")
collection = chroma_client.get_or_create_collection(name="context_map_nodes")

client = AsyncGroq(api_key=os.environ.get("GROQ_API_KEY", "YOUR_API_KEY"))

async def embed_node(node: dict):
    text = f"Title: {node['title']}\nDescription: {node['description']}\n"
    tags = node.get("ai_tags", {})
    text += f"Technique: {tags.get('technique', '')}\n"
    text += f"Vibe: {tags.get('vibe', '')}\n"
    text += f"Software: {tags.get('software', '')}\n"
    text += f"Tags: {', '.join(tags.get('tags', []))}"

    collection.upsert(
        documents=[text],
        metadatas=[{"platform": node["platform"], "parent_topic": tags.get("parent_topic", "")}],
        ids=[node["id"]]
    )

system_prompt = "You are Kamsi, a personal AI mentor for video editors and creative professionals."

query_prompt_template = """
The user is asking: "{query}"

Here are saved references from their personal library:
{nodes_json}

Return the top 3 most relevant nodes as a JSON array. Each object must have:
- id: the node id
- reason: one sentence explaining why this reference is relevant to their query
- title: a short descriptive title for this technique (e.g. "Whip Pan Transition in Premiere Pro")
- url: the original URL of the saved video
- steps: an array of 4-6 step objects, each with:
    - step: step number as integer
    - title: short title for this step (e.g. "Set up your clips")
    - instruction: 2-3 sentences explaining exactly what to do, mentioning specific tools,
      panels, or settings where relevant. Be practical and direct, like a mentor
      sitting next to them.
- tip: one pro tip or common mistake to avoid for this 


Be specific. If the reference mentions software like Premiere Pro or DaVinci Resolve,
use the correct terminology for that software. If no software is mentioned, give
general editing advice.

Return ONLY valid JSON. No explanation. No markdown. No code blocks.
"""

async def query_map(user_query: str) -> list:
    print(f"Query received: {user_query}")

    results = collection.query(
        query_texts=[user_query],
        n_results=5
    )
    print(f"ChromaDB raw results: {results['ids']}")

    if not results['ids'] or not results['ids'][0]:
        print("No results from ChromaDB — returning empty")
        return []

    matched_ids = results['ids'][0]
    print(f"Matched IDs: {matched_ids}")

    nodes = []
    for node_id in matched_ids:
        node = await get_node_by_id(node_id)
        print(f"Fetched node for {node_id}: {node is not None}")
        if node:
            nodes.append(node)

    print(f"Total nodes fetched: {len(nodes)}")

    for node in nodes:
        if not node.get('ai_tags') or not node['ai_tags'].get('technique'):
            print(f"Lazy classifying: {node['title']}")
            tags = await classify_node(
                node['title'],
                node['description'],
                node['platform']
            )
            if tags:
                node['ai_tags'] = tags
                await update_node_tags(node['id'], tags)

    prompt = query_prompt_template.format(
        query=user_query,
        nodes_json=json.dumps(nodes, indent=2)
    )

    try:
        response = await client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ]
        )
        text = response.choices[0].message.content
        if text.startswith("```json\n"):
            text = text[8:-3]
        elif text.startswith("```json"):
            text = text[7:-3]
        elif text.startswith("```\n"):
            text = text[4:-3]
        elif text.startswith("```"):
            text = text[3:-3]

        result = json.loads(text.strip())
        return result
    except Exception as e:
        print(f"Query generation failed: {e}")
        return []