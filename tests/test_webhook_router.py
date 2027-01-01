import hashlib
import hmac
import json

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.models import PullRequest, Repo, User
from app.routers import webhook_router
from app.tasks.celery_tasks import process_pr_review

SECRET = "test_webhook_secret"


@pytest.fixture
def db(monkeypatch):
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    user = User(github_id="1", username="octocat", access_token="t")
    session.add(user)
    session.flush()
    session.add(Repo(user_id=user.id, repo_name="octocat/hello-world"))
    session.commit()

    monkeypatch.setattr(webhook_router.settings, "github_webhook_secret", SECRET)
    app.dependency_overrides[get_db] = lambda: session
    yield session
    app.dependency_overrides.clear()
    session.close()


def deliver(delivery_id="d1"):
    body = json.dumps(
        {
            "action": "opened",
            "repository": {"full_name": "octocat/hello-world"},
            "pull_request": {"number": 7, "title": "Add feature", "user": {"login": "octocat"}},
        }
    ).encode()
    signature = hmac.new(SECRET.encode(), body, hashlib.sha256).hexdigest()
    return TestClient(app).post(
        "/api/webhooks/github",
        content=body,
        headers={
            "X-Hub-Signature-256": f"sha256={signature}",
            "X-GitHub-Event": "pull_request",
            "X-GitHub-Delivery": delivery_id,
        },
    )


def test_queues_a_review_once_per_delivery(db, monkeypatch):
    queued = []
    monkeypatch.setattr(process_pr_review, "delay", queued.append)

    assert deliver().json()["status"] == "queued"
    assert deliver().json()["status"] == "duplicate"
    assert len(queued) == 1


def test_a_delivery_that_could_not_be_queued_can_be_redelivered(db, monkeypatch):
    def broker_down(_):
        raise ConnectionError("broker down")

    monkeypatch.setattr(process_pr_review, "delay", broker_down)
    assert deliver().status_code == 503
    assert db.query(PullRequest).count() == 0

    monkeypatch.setattr(process_pr_review, "delay", lambda _: None)
    assert deliver().json()["status"] == "queued"
