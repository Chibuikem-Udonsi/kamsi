import json
import os
from dotenv import load_dotenv
from groq import AsyncGroq

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))


client = AsyncGroq(api_key=os.environ.get("GROQ_API_KEY", "YOUR_API_KEY"))

system_prompt = "You are a classification engine for a creative reference library."

prompt_template = """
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
"""

async def classify_node(title: str, description: str, platform: str) -> dict:
    prompt = prompt_template.format(title=title, description=description, platform=platform)
    try:
        response = await client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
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
        print(f"Classification failed: {e}")
        return {}
