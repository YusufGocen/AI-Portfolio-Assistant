import os
from functools import lru_cache
from pathlib import Path

import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
REVISION = "e8f8c211226b894fcb81acc59f3b34ba3efd5f42"
MODEL_KEY = f"{MODEL}@{REVISION}:qint8_arm64"
DEFAULT_DIRECTORY = (Path(__file__).resolve().parents[2] / "model" if os.environ.get("VERCEL") == "1"
                     else Path.home() / ".cache" / "ai-portfolio-assistant" / "minilm" / REVISION)
CACHE = Path(os.environ.get("EMBEDDING_MODEL_DIR", DEFAULT_DIRECTORY))


@lru_cache(maxsize=1)
def _encoder():
    for filename in ("tokenizer.json", "model_qint8_arm64.onnx"):
        if not (CACHE / filename).is_file():
            raise FileNotFoundError(CACHE / filename)
    tokenizer = Tokenizer.from_file(str(CACHE / "tokenizer.json"))
    tokenizer.enable_truncation(max_length=128)
    tokenizer.enable_padding(pad_id=tokenizer.token_to_id("<pad>"), pad_token="<pad>")
    session = ort.InferenceSession(str(CACHE / "model_qint8_arm64.onnx"), providers=["CPUExecutionProvider"])
    return tokenizer, session


def embed(texts: list[str]) -> list[list[float]]:
    tokenizer, session = _encoder()
    encoded = tokenizer.encode_batch(texts)
    inputs = {
        "input_ids": np.asarray([item.ids for item in encoded], dtype=np.int64),
        "attention_mask": np.asarray([item.attention_mask for item in encoded], dtype=np.int64),
        "token_type_ids": np.asarray([item.type_ids for item in encoded], dtype=np.int64),
    }
    tokens = session.run(None, {i.name: inputs[i.name] for i in session.get_inputs()})[0]
    mask = inputs["attention_mask"][:, :, None]
    pooled = (tokens * mask).sum(axis=1) / mask.sum(axis=1)
    return (pooled / np.linalg.norm(pooled, axis=1, keepdims=True)).tolist()
