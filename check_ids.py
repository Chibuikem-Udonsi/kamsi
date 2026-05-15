import asyncio
import aiosqlite
async def check():
    async with aiosqlite.connect('kamsi.db') as db:
        cursor = await db.execute('SELECT id FROM nodes LIMIT 3')
        rows = await cursor.fetchall()
        print([r[0] for r in rows])
asyncio.run(check())