from psycopg import AsyncConnection


async def check_connection(database_url: str) -> bool:
    async with await AsyncConnection.connect(database_url, connect_timeout=3, autocommit=True) as connection:
        cursor = await connection.execute("SELECT 1")
        return await cursor.fetchone() == (1,)
