FROM python:3.12-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN useradd --create-home portfolio
COPY app app
COPY knowledge knowledge
COPY alembic alembic
COPY alembic.ini .
USER portfolio
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
