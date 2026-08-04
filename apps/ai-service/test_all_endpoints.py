"""
HIGGS AI Service — End-to-End Endpoint Suite
Runs in-process endpoint tests using FastAPI TestClient / httpx.
Executes real requests against all 10 endpoints and prints exact JSON responses.

Run from terminal:
  cd apps/ai-service
  python test_all_endpoints.py
"""

import sys
import os
import json
import asyncio

if hasattr(sys.stdout, 'reconfigure'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

# Add current directory to path
sys.path.insert(0, os.path.dirname(__file__))


from main import app
from fastapi.testclient import TestClient

client = TestClient(app)

def header(title: str):
    print("\n" + "=" * 80)
    print(f"  {title}")
    print("=" * 80)

def print_res(res):
    print(f"Status Code: {res.status_code}")
    try:
        print("Response Body:\n" + json.dumps(res.json(), indent=2))
    except Exception:
        print("Response Body (raw):\n" + res.text)


def run_all_tests():
    print("\n🚀 Starting HIGGS AI Service Endpoint Test Suite...\n")

    # ── 1. GET / ─────────────────────────────────────────────────────────────
    header("1. GET / (Root Status)")
    res = client.get("/")
    print_res(res)

    # ── 2. GET /api/v1/health ────────────────────────────────────────────────
    header("2. GET /api/v1/health (Health Check)")
    res = client.get("/api/v1/health")
    print_res(res)

    # ── 3. POST /api/v1/extraction/extract (CERTIFICATION) ───────────────────
    header("3. POST /api/v1/extraction/extract — CERTIFICATION (AWS Cert)")
    cert_payload = {
        "evidenceRecordId": "cert-rec-001",
        "userId": "usr-test-123",
        "sourceType": "CERTIFICATION",
        "metadata": {
            "text_content": "AWS Certified Solutions Architect\nIssued by Amazon Web Services\nCredential ID: AWS-98765-XYZ\nJanuary 15, 2025\nExpires January 15, 2028"
        }
    }
    res = client.post("/api/v1/extraction/extract", json=cert_payload)
    print_res(res)

    # ── 4. POST /api/v1/extraction/extract (GITHUB) ─────────────────────────
    header("4. POST /api/v1/extraction/extract — GITHUB (Code Embeddings & Cadence)")
    github_payload = {
        "evidenceRecordId": "gh-rec-002",
        "userId": "usr-test-123",
        "sourceType": "GITHUB",
        "metadata": {
            "repos": [
                {
                    "name": "higgs-ml-engine",
                    "language": "Python",
                    "languages": {"Python": 85, "TypeScript": 15},
                    "description": "PyTorch deep learning model pipeline for graph neural networks",
                    "topics": ["machine-learning", "pytorch", "graph-neural-networks"],
                    "readme": "PyTorch-based ML pipeline for training capability inference models.",
                    "recentCommitMessages": [
                        "feat: implement GNN forward pass",
                        "fix: optimize batch loading memory"
                    ]
                }
            ],
            "cadenceMetrics": {
                "avgCommitsPerWeek": 12.4,
                "refactorRatio": 0.28,
                "commitMessageQuality": 0.75
            }
        }
    }
    res = client.post("/api/v1/extraction/extract", json=github_payload)
    print_res(res)

    # ── 5. POST /api/v1/extraction/extract (PROJECT_DOC) ─────────────────────
    header("5. POST /api/v1/extraction/extract — PROJECT_DOC (Architecture Doc)")
    doc_payload = {
        "evidenceRecordId": "doc-rec-003",
        "userId": "usr-test-123",
        "sourceType": "PROJECT_DOC",
        "metadata": {
            "text_content": "Technical Design Document\nProblem Statement: High latency in graph querying.\nApproach: Built microservice architecture using Redis cache and GraphQL.\nOutcome: Performance improved by 45%."
        }
    }
    res = client.post("/api/v1/extraction/extract", json=doc_payload)
    print_res(res)

    # ── 6. POST /api/v1/extraction/extract (EXPERIENCE) ──────────────────────
    header("6. POST /api/v1/extraction/extract — EXPERIENCE (Work Experience)")
    exp_payload = {
        "evidenceRecordId": "exp-rec-004",
        "userId": "usr-test-123",
        "sourceType": "EXPERIENCE",
        "metadata": {
            "role": "Senior Software Engineer",
            "company": "TechCorp Inc",
            "duration_months": 24,
            "description": "Led backend software engineering team building distributed microservices in Go and Python on AWS."
        }
    }
    res = client.post("/api/v1/extraction/extract", json=exp_payload)
    print_res(res)

    # ── 7. POST /api/v1/gnn/recompute ────────────────────────────────────────
    header("7. POST /api/v1/gnn/recompute — PyTorch GNN Pipeline Recompute")
    gnn_payload = {"userId": "usr-test-123"}
    res = client.post("/api/v1/gnn/recompute", json=gnn_payload)
    print_res(res)

    # ── 8. GET /api/v1/gnn/genome/{user_id} ──────────────────────────────────
    header("8. GET /api/v1/gnn/genome/usr-test-123 — Fetch Genome")
    res = client.get("/api/v1/gnn/genome/usr-test-123")
    print_res(res)

    # ── 9. POST /api/v1/narration/describe ────────────────────────────────────
    header("9. POST /api/v1/narration/describe — Layer 3 Claude Narration (Genome)")
    narration_payload = {"userId": "usr-test-123"}
    res = client.post("/api/v1/narration/describe", json=narration_payload)
    print_res(res)

    # ── 10. POST /api/v1/narration/competency ─────────────────────────────────
    header("10. POST /api/v1/narration/competency — Layer 3 Claude Narration (Single Node)")
    comp_narration_payload = {
        "competencyName": "Technical_Depth",
        "gnnScore": 84.5,
        "confidenceInterval": 0.89,
        "topSkills": ["Python Programming", "Machine Learning", "AWS Cloud Services"]
    }
    res = client.post("/api/v1/narration/competency", json=comp_narration_payload)
    print_res(res)

    print("\n" + "=" * 80)
    print("✨ HIGGS AI Service Endpoint Suite Completed Successfully!")
    print("=" * 80 + "\n")

if __name__ == "__main__":
    run_all_tests()
