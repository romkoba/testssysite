# syntax=docker/dockerfile:1.7

FROM python:3.12-slim AS base
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

# System deps required by some Python wheels (cryptography, pymongo C ext, etc.)
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
        build-essential \
        curl \
        ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Python deps first so layer caches reuse across code changes.
COPY requirements.txt ./
# emergentintegrations is hosted on a private index; pass --extra-index-url at
# build time:  docker build --build-arg EMERGENT_INDEX=https://... .
ARG EMERGENT_INDEX=""
RUN if [ -n "$EMERGENT_INDEX" ]; then \
        pip install --extra-index-url "$EMERGENT_INDEX" -r requirements.txt ; \
    else \
        # Skip the emergent package if no index was provided (degraded build).
        grep -v '^emergentintegrations' requirements.txt > /tmp/req.txt && \
        pip install -r /tmp/req.txt ; \
    fi

# Copy source
COPY . .

# Runtime config — most PaaS providers set $PORT automatically.
ENV PORT=8000
EXPOSE 8000

# Use a small, predictable shell entrypoint so $PORT is expanded at runtime.
CMD ["sh", "-c", "uvicorn server:app --host 0.0.0.0 --port ${PORT}"]
