# Skill: Context Map — Kamsi AI Brain

## Purpose
This skill guides the agent when building or working on Kamsi's context map system — the AI brain that automatically organizes saved content into a self-building hierarchy.

---

## What the Context Map Is

The context map is the core IP of Kamsi. It is NOT a folder system or manual tagging system. It is a **dynamic, self-organizing graph** that:

- Reads metadata/descriptions from saved videos
- Automatically determines what topic, technique, vibe, and parent category each video belongs to
- Places each video as a node in a hierarchy
- Connects related nodes even if they're technically different topics
- Grows and reorganizes as more content is saved

Every user ends up with a completely different map — it reflects their taste, not a generic category system.

---

## How It Works (Logic)

### On Save
When a new video is added to Kamsi:
1. Extract available metadata: URL, title, description/caption, thumbnail, source platform
2. Send metadata to the AI for classification
3. AI returns: `technique`, `vibe`, `software_mentioned`, `parent_topic`, `sub_topic`, `tags[]`
4. Check if a matching parent/sub node already exists in the map
5. If yes → attach the new node under it
6. If no → create the new node; if it's isolated (no siblings yet), it sits alone until a related node arrives
7. When 2+ nodes share a parent topic → auto-create the parent cluster above them

### On Query
When the user asks a question mid-workflow:
1. Parse the user's natural language query
2. Extract intent: specific technique, vague category, or vibe-based
3. Traverse the context map from the most relevant parent node downward
4. Return top matched nodes with: title, description snippet, source link, thumbnail
5. If user selects a result → generate a step-by-step guide from the available description/caption context

---

## Data Structure

Each node in the map should follow this shape:

```python
{
  "id": "uuid",
  "url": "https://...",
  "platform": "instagram | youtube | tiktok | other",
  "title": "...",
  "description": "...",
  "thumbnail": "url or null",
  "saved_at": "ISO timestamp",
  "ai_tags": {
    "technique": "e.g. J-cut, whip pan, color grade",
    "vibe": "e.g. cinematic, hype, minimal, lo-fi",
    "software": "e.g. Premiere, DaVinci, After Effects",
    "parent_topic": "e.g. Video Editing",
    "sub_topic": "e.g. Transitions",
    "tags": ["array", "of", "descriptive", "tags"]
  },
  "related_nodes": ["id1", "id2"]
}
```

---

## Storage

- Use **SQLite** for local storage (no server needed for MVP)
- One database file: `kamsi.db` in the app's user data directory
- Two tables: `nodes` (the saved items) and `edges` (the connections between related nodes)
- The Python backend reads/writes to this database
- The Electron main process calls the Python backend via child process or REST on localhost

---

## AI Classification

- Model: use the configured LLM (default: Gemini via Antigravity or OpenAI-compatible endpoint)
- Prompt the model to return **only JSON** — no preamble, no markdown fences
- Always validate and parse the JSON before writing to the database
- If classification fails → save the node with empty `ai_tags` and retry classification on next app launch

### Classification Prompt Template
```
You are a classification engine for a creative reference library.

Given the following video metadata, return a JSON object with these exact fields:
- technique: the specific creative technique shown (string)
- vibe: the aesthetic or mood (string)
- software: any software mentioned (string or null)
- parent_topic: the broad category this belongs to (string)
- sub_topic: the specific subcategory (string)
- tags: array of 3-6 descriptive keywords

Metadata:
Title: {title}
Description: {description}
Platform: {platform}

Return ONLY valid JSON. No explanation. No markdown.
```

---

## Query Prompt Template
```
You are the search brain of Kamsi, a personal creative reference tool.

The user is asking: "{query}"

Here are nodes from their context map:
{nodes_json}

Return the top 3 most relevant nodes as a JSON array, each with:
- id
- reason: one sentence explaining why it's relevant
- guide_intro: a one-paragraph guide on how to execute this technique based on the description

Return ONLY valid JSON. No explanation. No markdown.
```

---

## Rules for the Agent

- NEVER hardcode a category hierarchy — the map must always build itself from actual saved content
- NEVER delete a node because it looks isolated — isolated nodes get connected later as more content arrives
- ALWAYS store the raw description alongside the AI tags — the raw text is needed for guide generation
- Keep the Python backend stateless — all state lives in the SQLite database
- The context map module lives in `/src/backend/context_map/`
- Entry point: `context_map.py`
- Expose functions: `add_node()`, `query_map()`, `get_all_nodes()`, `get_related()`

---

## File Structure for This Module

```
/src/backend/
  context_map/
    __init__.py
    context_map.py      ← main logic
    classifier.py       ← AI classification calls
    query_engine.py     ← search and retrieval
    database.py         ← SQLite read/write
    schema.sql          ← table definitions
```

---

## What This Skill Does NOT Cover

- The Electron shell or floating UI (see electron-shell SKILL.md)
- Instagram JSON import parser (M3)
- Mobile share target (M5)
- Video frame analysis (future milestone)


## TODO before M2 starts
- Add ChromaDB + sentence-transformers to the query pipeline
- Replace direct AI traversal with RAG: embed query locally → 
  ChromaDB similarity search → pass top 5 to Gemini for final answer
- Token budget target: ~1,550 tokens flat per query regardless of library size
- See KAMSI_PROJECT.md for full RAG architecture