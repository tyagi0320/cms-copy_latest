# -------- STAGE 1: BUILD --------
FROM python:3.11-slim AS builder

ENV PIP_NO_CACHE_DIR=1
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /install

# system deps (only for build)
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

# Install CPU-only torch FIRST
RUN pip install --prefix=/install --no-cache-dir \
    torch==2.2.2+cpu \
    -f https://download.pytorch.org/whl/torch_stable.html

# Install rest
RUN pip install --prefix=/install --no-cache-dir -r requirements.txt


# -------- STAGE 2: FINAL IMAGE --------
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV TOKENIZERS_PARALLELISM=false

WORKDIR /app

# Copy only installed packages (no build tools)
COPY --from=builder /install /usr/local

# Copy app
COPY ./app ./app

# Optional: reduce python size
RUN apt-get update && apt-get install -y \
    libpq5 \
    && rm -rf /var/lib/apt/lists/*

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]