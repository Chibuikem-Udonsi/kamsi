import chromadb
import json
from .database import get_all_nodes, get_node_by_id, update_node_tags
from .classifier import classify_node
import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

chroma_client = chromadb.PersistentClient(path="chroma_db")
collection = chroma_client.get_or_create_collection(name="context_map_nodes")

genai.configure(api_key=os.environ.get("GEMINI_API_KEY", "YOUR_API_KEY"))
model = genai.GenerativeModel('gemini-2.5-flash')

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

query_prompt_template = """
You are the search brain of Kamsi, a personal creative reference tool.

The user is asking: "{query}"

Here are nodes from their context map:
{nodes_json}

Return the top 3 most relevant nodes as a JSON array, each with:
- id
- reason: one sentence explaining why it's relevant
- guide_intro: a one-paragraph guide on how to execute this technique based on the description

Return ONLY valid JSON. No explanation. No markdown.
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
        response = await model.generate_content_async(prompt)
        text = response.text
        if text.startswith("```json"):
            text = text[7:-3]
        elif text.startswith("```"):
            text = text[3:-3]

        result = json.loads(text.strip())
        return result
    except Exception as e:
        print(f"Query generation failed: {e}")
        return []