import google.generativeai as genai
import json
import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))


genai.configure(api_key=os.environ.get("GEMINI_API_KEY", "YOUR_API_KEY"))
model = genai.GenerativeModel('gemini-2.5-flash-lite')

prompt_template = """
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
"""

async def classify_node(title: str, description: str, platform: str) -> dict:
    prompt = prompt_template.format(title=title, description=description, platform=platform)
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
        print(f"Classification failed: {e}")
        return {}
