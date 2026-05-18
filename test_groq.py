import sys
sys.path.append("c:/Users/DELL/Downloads/Kamsi/src/backend")
import asyncio
from context_map.query_engine import query_map

async def test():
    results = await query_map("How do I do a whip pan?")
    import json
    print(json.dumps(results, indent=2))

if __name__ == "__main__":
    asyncio.run(test())
