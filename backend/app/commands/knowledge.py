import argparse
import re

from app.core.config import Settings
from app.repositories.knowledge import nearest, replace_index
from app.services.embedding_service import MODEL_KEY, embed
from app.services.knowledge_service import knowledge_chunks


def main() -> None:
    parser = argparse.ArgumentParser(description="Portfolyo vektör indeksi")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("index")
    commands.add_parser("search").add_argument("question")
    args = parser.parse_args()
    secret = Settings().database_url
    if not secret:
        parser.error("DATABASE_URL gerekli")
    url = secret.get_secret_value()
    if args.command == "index":
        chunks = knowledge_chunks()
        # Keep link labels for search and preserve full URLs in the stored source text.
        texts = [chunk.heading + "\n" + re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", chunk.text) for chunk in chunks]
        replace_index(url, MODEL_KEY, chunks, embed(texts))
        print(f"{len(chunks)} kayıt indekslendi.")
    else:
        for hit in nearest(url, MODEL_KEY, embed([args.question])[0]):
            print(f"{hit.similarity:.3f}  {hit.source}#{hit.position}  {hit.heading}  {hit.content[:130]}")


if __name__ == "__main__":
    main()
