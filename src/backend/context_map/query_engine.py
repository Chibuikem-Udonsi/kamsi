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
You must return ONLY a valid JSON array. No markdown. No backticks. No explanation. Just the raw JSON array starting with [ and ending with ].

The user is asking: "{query}"

Here are saved references from their personal library:
{nodes_json}

Return the top 5 most relevant nodes as a JSON array. Each object must have:
- id: the node id
- reason: 3 words max describing why this matches (e.g. "color grading basics")
- title: a short descriptive title for this technique (e.g. "Whip Pan Transition in Premiere Pro")
- url: the original URL of the saved video
- steps: an array of 4-6 step objects, each with:
    - step: step number as integer
    - title: short title for this step
    - instruction: use correct terminology for the node's software field. If Premiere Pro use Premiere-specific panel names. If DaVinci Resolve use Resolve-specific terminology. Be specific and actionable. 2 sentences max per step.
- tip: one real gotcha or shortcut, not generic advice

Return ONLY the JSON array. Nothing else.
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

    trimmed_nodes = []
    for node in nodes:
        trimmed_nodes.append({
            "id": node.get("id"),
            "title": node.get("title"),
            "description": node.get("description"),
            "url": node.get("url"),
            "ai_tags": node.get("ai_tags")
        })

    prompt = query_prompt_template.format(
        query=user_query,
        nodes_json=json.dumps(trimmed_nodes, indent=2)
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