#!/bin/sh
# The API starts first, on its own. On a small free instance (0.1 CPU) the
# migrations and the Celery worker each take many seconds to start, and a
# visitor who wakes the service shouldn't have to wait for them.
(
  # Wait until the API answers, so the two don't compete for the CPU.
  sleep 5
  python - <<'EOF'
import time, urllib.request
for _ in range(240):
    try:
        urllib.request.urlopen("http://127.0.0.1:8000/health", timeout=2)
        break
    except OSError:
        time.sleep(0.5)
EOF

  echo "Running database migrations..."
  alembic upgrade head || echo "WARNING: migrations failed. Check DATABASE_URL and that the database still exists."

  echo "Starting celery worker..."
  exec celery -A app.celery_app.celery_app worker --loglevel=info --pool=solo --concurrency=1
) &

echo "Starting API server..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
