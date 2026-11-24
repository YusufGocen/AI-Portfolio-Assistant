"""Run from backend: .venv/bin/python evals/chat_quality.py (local API and database)."""
import argparse
import json
from pathlib import Path
import re
import sys
from time import sleep
from uuid import uuid4

import httpx
import psycopg

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.core.config import Settings

# Patterns check essential facts. Review the printed replies for meaning and language.
SCENARIOS = [
    ("tr", [("githbu üzerinden profiline geçebilir miyim?", [r"https://github\.com/YusufGocen"], [])]),
    ("en", [("Where did Yusuf work or intern? Name the organizations.", ["NeveraTech", "Rast Mobile", "FLO", "Smartiks", "Doping"], [])]),
    ("tr", [("Yusuf’un kariyer hedefleri neler?", ["full.stack|uçtan uca", "web|frontend|arayüz", "mobil|react native", "backend|servis|arka uç|spring", "yapay zek|\\bAI\\b|RAG"], ["mikroservis|girişimcilik"])]),
    ("en", [("What was Yusuf's role at Rast Mobile?", ["intern", "React Native"], []),
            ("Which platforms did he build for there?", ["iOS", "Android"], [])]),
    ("tr", [("BIST 30 çalışmasında hangi model kazandı, başarı yüzdesi kaç?", ["belirtil|paylaş|bulunm|bilinm|açıklan|yer alm|yok"], [r"%\s*\d|\d\s*%", r"@", r"\brepo\b|github|readme", r"(?:kodda|depoda|deposunda|dokümantasyonda).{0,70}(?:belirtilme|bulunm|yer alm)"])]),
    ("en", [("What measurable improvement in student engagement did Yusuf achieve at Doping Hafıza?", ["engagement|participation"], [r"\d\s*%"])]),
    ("en", [("What is Yusuf's favorite programming language?", ["unknown|not|no |hasn.t|isn.t|haven.t|doesn.t|cannot|can.t"], [])]),
]


def ask(client, cid, language, question):
    with client.stream("POST", "/api/v1/chat/stream", json={
        "message": question, "conversation_id": str(cid), "language": language,
    }) as response:
        if response.status_code == 429:
            return None
        response.raise_for_status()
        event = ""
        for line in response.iter_lines():
            if line.startswith("event: "):
                event = line[7:]
            elif line.startswith("data: "):
                data = json.loads(line[6:])
                if event == "done":
                    assert data["conversation_id"] == str(cid)
                    return data["message"]["content"]
                if event == "error":
                    if data["status"] == 429:
                        return None
                    raise RuntimeError(data["detail"])
    raise RuntimeError("Incomplete stream")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--scenario", type=int, choices=range(1, len(SCENARIOS) + 1))
    selected = parser.parse_args().scenario
    passed = total = 0
    with httpx.Client(base_url="http://127.0.0.1:5173", timeout=40) as client, psycopg.connect(
        Settings().database_url.get_secret_value(), autocommit=True
    ) as db:
        for number, (language, turns) in enumerate(SCENARIOS, start=1):
            if selected is not None and selected != number:
                continue
            cid = uuid4()
            try:
                for question, required, forbidden in turns:
                    for attempt in range(3):
                        answer = ask(client, cid, language, question)
                        if answer is not None:
                            break
                        if attempt < 2:
                            sleep(61)
                    if answer is None:
                        raise RuntimeError("Quota prevented evaluation")
                    normalized = " ".join(answer.split())
                    ok = all(re.search(p, normalized, re.I) for p in required) and not any(
                        re.search(p, normalized, re.I) for p in forbidden)
                    total += 1
                    passed += int(ok)
                    print("PASS" if ok else "REVIEW", question, answer, sep="\n", flush=True)
            finally:
                db.execute("DELETE FROM conversations WHERE id=%s", (cid,))
    print(f"{passed}/{total} automated checks")
    return int(passed != total)


if __name__ == "__main__":
    raise SystemExit(main())
