"""Unit and API tests for JobShield AI backend (educational prototype)."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["service"] == "JobShield AI"
    assert data["ml_status"] in ("active_synthetic_baseline", "rule_based_fallback")


def test_validation_rejects_empty_and_short_text() -> None:
    empty_res = client.post("/api/analyze", json={"text": "   "})
    assert empty_res.status_code == 422
    assert "paste a job posting" in empty_res.json()["detail"].lower()

    short_res = client.post("/api/analyze", json={"text": "Hiring now"})
    assert short_res.status_code == 422
    assert "too short" in short_res.json()["detail"].lower()


def test_ordinary_remote_posting_is_low_risk() -> None:
    sample = (
        "Product Support Specialist (Remote) at Northstar Civic Tech. "
        "We build scheduling software for municipal libraries. Responsibilities include responding to "
        "customer tickets, reproducing software bugs, and updating help center guides. "
        "Salary range: $58,000 to $68,000 annually with health benefits. "
        "Interview process includes a recruiter call, support exercise, and panel interview. "
        "Apply at careers@northstarcivic.example."
    )
    response = client.post("/api/analyze", json={"text": sample})
    assert response.status_code == 200
    data = response.json()
    assert data["risk_level"] == "Low risk"
    assert data["risk_score"] < 30
    assert "automated screening estimate" in data["disclaimer"].lower()


def test_personal_email_alone_stays_low_risk() -> None:
    sample = (
        "Office Coordinator at Maple Leaf Bakery (on-site, Portland, OR). "
        "Part-time 20 hours per week handling vendor invoices, staff schedules, and catering inquiries. "
        "Pay is $21 per hour. Please send your resume to mapleleafbakery.owner@gmail.com "
        "to arrange an in-person interview."
    )
    response = client.post("/api/analyze", json={"text": sample})
    assert response.status_code == 200
    data = response.json()
    assert data["risk_level"] == "Low risk"
    signal_ids = {s["id"] for s in data["signals"]}
    assert "personal_email_domain" in signal_ids


def test_suspicious_posting_is_high_risk() -> None:
    sample = (
        "URGENT HIRING! Work from home clerk. Guaranteed $1,800/week working 2 hours daily! "
        "No interview required, hired immediately! Send a refundable $95 training deposit via gift card. "
        "Share your bank routing number and government ID to pre-register. "
        "Message HR on Telegram right now before spots expire tonight!"
    )
    response = client.post("/api/analyze", json={"text": sample})
    assert response.status_code == 200
    data = response.json()
    assert data["risk_level"] == "High risk"
    assert data["risk_score"] >= 60
    signal_ids = {s["id"] for s in data["signals"]}
    assert "upfront_payment" in signal_ids
    assert "sensitive_info_early" in signal_ids
    assert "unofficial_messaging" in signal_ids


def test_inr_aadhaar_registration_fee_posting() -> None:
    sample = (
        "Work from home! Earn ₹80,000 per month with no experience. "
        "Pay a ₹2,000 registration fee today. Send your Aadhaar and bank details on Telegram. "
        "No interview needed."
    )
    response = client.post("/api/analyze", json={"text": sample})
    assert response.status_code == 200
    data = response.json()
    assert data["risk_level"] == "High risk"
    assert data["risk_score"] >= 60
    signal_ids = {s["id"] for s in data["signals"]}
    assert "upfront_payment" in signal_ids
    assert "sensitive_info_early" in signal_ids
    assert "unrealistic_income" in signal_ids
    assert "unofficial_messaging" in signal_ids
    assert "pressure_or_no_interview" in signal_ids


def test_analyzer_falls_back_when_classifier_raises(monkeypatch) -> None:
    from app.main import analyzer

    def boom(_text: str):
        raise RuntimeError("simulated classifier failure")

    monkeypatch.setattr(analyzer.classifier, "predict_pattern_score", boom)
    sample = (
        "Work from home! Pay a ₹2,000 registration fee today. "
        "Send your Aadhaar and bank details on Telegram. No interview needed."
    )
    response = client.post("/api/analyze", json={"text": sample})
    assert response.status_code == 200
    data = response.json()
    assert data["model_insight"]["status"] == "rule_based_fallback"
    assert data["risk_level"] == "High risk"

