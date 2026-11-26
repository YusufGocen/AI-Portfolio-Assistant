"""Download pinned model assets before deployment."""
import os
from pathlib import Path
from urllib.request import urlopen
from shutil import copyfileobj

MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
REVISION = "e8f8c211226b894fcb81acc59f3b34ba3efd5f42"


def main():
    directory = Path(os.environ.get("EMBEDDING_MODEL_DIR", "model"))
    directory.mkdir(parents=True, exist_ok=True)
    for filename, remote in (("tokenizer.json", "tokenizer.json"),
                             ("model_qint8_arm64.onnx", "onnx/model_qint8_arm64.onnx")):
        target = directory / filename
        temporary = target.with_suffix(".download")
        try:
            with urlopen(f"https://huggingface.co/{MODEL}/resolve/{REVISION}/{remote}", timeout=120) as response:
                with temporary.open("wb") as output:
                    copyfileobj(response, output)
            temporary.replace(target)
        finally:
            temporary.unlink(missing_ok=True)
        print(f"Downloaded {filename}")


if __name__ == "__main__":
    main()
