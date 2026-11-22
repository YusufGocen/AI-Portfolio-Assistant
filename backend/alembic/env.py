from alembic import context
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.pool import NullPool

from app.core.config import Settings
from app.models.chat import Base
from app.models.knowledge import KnowledgeRecord  # Register the table for autogeneration.

secret = Settings().database_url
if not secret:
    raise RuntimeError("DATABASE_URL is required for migrations")

url = make_url(secret.get_secret_value()).set(drivername="postgresql+psycopg")
if context.is_offline_mode():
    context.configure(url=url, target_metadata=Base.metadata, literal_binds=True)
    with context.begin_transaction():
        context.run_migrations()
else:
    engine = create_engine(url, poolclass=NullPool)
    with engine.connect() as connection:
        context.configure(connection=connection, target_metadata=Base.metadata)
        with context.begin_transaction():
            context.run_migrations()
