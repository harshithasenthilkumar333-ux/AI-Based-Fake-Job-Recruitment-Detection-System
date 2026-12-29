"""Transparent, explainable rule-based signal checks for JobShield AI.

Design principles:
1. Every rule checks for a specific, understandable pattern and includes a plain-language
   explanation plus a context note explaining legitimate edge cases.
2. Remote work, minor spelling mistakes, and personal emails are NEVER treated as proof of fraud.
3. Matched evidence snippets are truncated and lightly redacted for sensitive numbers so the
   UI shows why a cue fired without echoing raw sensitive identifiers unnecessarily.
"""

from __future__ import annotations

import re
from typing import Callable, List, Optional, Tuple

from .schemas import DetectedSignal

PERSONAL_EMAIL_DOMAINS = {
    "gmail.com",
    "googlemail.com",
    "yahoo.com",
    "ymail.com",
    "outlook.com",
    "hotmail.com",
    "live.com",
    "aol.com",
    "icloud.com",
    "me.com",
    "proton.me",
    "protonmail.com",
    "gmx.com",
    "mail.com",
    "zoho.com",
}

URL_SHORTENERS = (
    "bit.ly/",
    "tinyurl.com/",
    "t.co/",
    "rb.gy/",
    "is.gd/",
    "cutt.ly/",
    "shorturl.at/",
)


def _extract_matches(text: str, patterns: List[str], limit: int = 3) -> List[str]:
    """Return unique short excerpts matching any regex pattern."""
    found: List[str] = []
    seen = set()
    for pattern in patterns:
        for match in re.finditer(pattern, text, flags=re.IGNORECASE):
            snippet = " ".join(match.group(0).split())
            snippet = snippet[:90]
            key = snippet.lower()
            if snippet and key not in seen:
                seen.add(key)
                found.append(snippet)
                if len(found) >= limit:
                    return found
    return found


RuleFn = Callable[[str], Optional[DetectedSignal]]


def _check_upfront_payment(text: str) -> Optional[DetectedSignal]:
    patterns = [
        r"\b(?:upfront|registration|activation|onboarding|application|processing|security|training)\s+(?:fee|deposit|payment|charge)\b",
        r"\brefundable\s+(?:fee|deposit|security|training|activation)\b",
        r"\bpay\s+(?:for|a)\s+(?:training|equipment|starter\s+kit|background\s+check|software\s+license|deposit)\b",
        r"\b(?:purchase|buy)\s+(?:your\s+)?(?:own\s+)?(?:equipment|laptop|software\s+license|starter\s+(?:kit|equipment)|office\s+supplies)\b.{0,40}\b(?:vendor|link|before|reimburse|gift\s+card)\b",
        r"\b(?:wire\s+transfer|western\s+union|moneygram|gift\s+cards?|apple\s+gift\s+card|itunes\s+card|bitcoin\s+atm|crypto(?:currency)?\s+(?:deposit|fee|payment)|usdt)\b",
        r"\bsmall\s+(?:deposit|fee|investment)\s+(?:to\s+(?:unlock|activate|start|reserve))\b",
    ]
    evidence = _extract_matches(text, patterns)
    if not evidence:
        return None
    return DetectedSignal(
        id="upfront_payment",
        title="Requests for upfront fees, purchases, or unusual payments",
        category="Payment & Fees",
        severity="high",
        score_impact=34,
        explanation=(
            "This posting mentions fees, refundable deposits, pre-start purchases, or hard-to-reverse "
            "payment methods (such as gift cards, wire transfers, or crypto). Legitimate employers "
            "typically cover hiring, training, and required equipment costs themselves."
        ),
        context_note=(
            "Some licensed trades or independent contracting roles involve self-owned tools, but employers "
            "generally do not ask candidates to send deposits, crypto, or gift cards to get hired."
        ),
        evidence=evidence,
    )


def _check_sensitive_info_early(text: str) -> Optional[DetectedSignal]:
    patterns = [
        r"\b(?:social\s+security(?:\s+number)?|\bssn\b|national\s+id|government\s+id|passport(?:\s+number|\s+copy)?|driver(?:'s|s)?\s+licen[cs]e|aadhaa?r(?:\s+card|\s+number)?|pan\s+(?:card|number)|voter\s+id)\b",
        r"\b(?:bank\s+(?:account|routing|details|login|name)|routing\s+number|direct\s+deposit\s+(?:bank\s+)?login|iban|swift\s+code)\b",
        r"\b(?:credit\s+card\s+(?:number|details)|debit\s+card|cvv|online\s+banking\s+password|account\s+password|one-time\s+(?:verification\s+)?code|\botp\b)\b",
    ]
    evidence = _extract_matches(text, patterns)
    if not evidence:
        return None
    return DetectedSignal(
        id="sensitive_info_early",
        title="Early request for sensitive personal or financial information",
        category="Data Privacy",
        severity="high",
        score_impact=32,
        explanation=(
            "The text asks for sensitive items such as bank/routing details, government ID, passwords, "
            "credit card details, or verification codes. Sharing these before a verified offer and formal "
            "onboarding process can expose you to identity theft or financial loss."
        ),
        context_note=(
            "Legitimate employers collect payroll and ID documents only after a formal written offer, "
            "usually through a secure HR portal — never by email, chat, or a screening form."
        ),
        evidence=evidence,
    )


def _check_suspicious_task_pattern(text: str) -> Optional[DetectedSignal]:
    patterns = [
        r"\b(?:receive|inspect|forward|reship)\s+(?:packages?|parcels?)\b",
        r"\bpackage\s+forwarding\b",
        r"\b(?:cashier(?:'s)?\s+check|mail\s+you\s+a\s+check|email\s+you\s+a\s+check|send\s+(?:you\s+)?a\s+check)\b.{0,80}\b(?:deposit|wire|buy|transfer|vendor|gift\s+card|supplies)\b",
        r"\b(?:like\s*&\s*subscribe|app\s+rating\s+tasks?|complete\s+simple\s+(?:app|rating|online)\s+tasks?|unlock\s+(?:higher|premium)\s+(?:commission|task))\b",
        r"\bmystery\s+shopper\b.{0,80}\b(?:check|wire|transfer|bitcoin|deposit)\b",
        r"\bdeposit\s+it.{0,40}\b(?:keep\s+your\s+fee|wire|transfer|send\s+back)\b",
    ]
    evidence = _extract_matches(text, patterns)
    if not evidence:
        return None
    return DetectedSignal(
        id="suspicious_task_pattern",
        title="Patterns resembling check-forwarding, reshipping, or paid-task schemes",
        category="Role Pattern",
        severity="high",
        score_impact=30,
        explanation=(
            "The described duties match patterns commonly seen in fake-check, package-reshipping, or "
            "commission-task scams (such as depositing a check to pay a vendor, forwarding parcels from home, "
            "or unlocking paid task tiers)."
        ),
        context_note=(
            "Standard shipping, mystery shopping, and marketing jobs exist, so verify the company's official "
            "website and confirm you are never asked to forward money or packages using your personal accounts."
        ),
        evidence=evidence,
    )


def _check_unrealistic_income(text: str) -> Optional[DetectedSignal]:
    patterns = [
        r"\bguaranteed\s+(?:income|pay|earnings?|payouts?|weekly|daily|monthly|\$[\d,]+|₹[\d,]+)\b",
        r"\b(?:easy\s+money|passive\s+income|fast\s+cash)\b",
        r"\b(?:make|earn)\s+\$?\s*(?:[2-9]\d{2}|[1-9]\d{3,})\s*(?:per|/|a)\s*(?:day|daily)\b",
        r"\b(?:make|earn)\s+\$?\s*(?:1\d{3}|[2-9]\d{3,}|\d,\d{3})\s*(?:per|/|a)\s*(?:week|weekly)\b.{0,60}\b(?:no\s+experience|no\s+skills|only\s+\d+\s*(?:hr|hour)|easy|simple|guaranteed)\b",
        r"\b(?:make|earn)\s+(?:₹|rs\.?|inr)\s*[\d,]{4,}\s*(?:per|/|a)\s*(?:month|monthly|week|weekly|day|daily)\b.{0,60}\b(?:no\s+experience|no\s+skills|easy|simple|guaranteed|from\s+home)\b",
        r"\bno\s+(?:experience|skills|background|resume)\s+(?:needed|required)\b.{0,70}\b(?:\$\s*\d{2,}\s*(?:/|per)\s*(?:hr|hour)|guaranteed|high[- ]paying|\$\s*\d{1,2},?\d{3}|₹\s*[\d,]+)\b",
        r"\$\s*(?:[7-9]\d|\d{3,})\s*(?:/|per)\s*(?:hr|hour)\b.{0,70}\b(?:simple|easy|light\s+duties|copy[- ]paste|no\s+experience|data\s+entry|flexible\s+simple)\b",
    ]
    evidence = _extract_matches(text, patterns)
    if not evidence:
        return None
    return DetectedSignal(
        id="unrealistic_income",
        title="Guaranteed income or unusually high pay for vague/entry-level work",
        category="Compensation",
        severity="medium",
        score_impact=18,
        explanation=(
            "The posting promises guaranteed earnings, 'easy money,' or unusually high pay paired with "
            "minimal experience or very light duties. Unusually generous terms are often used to attract "
            "applicants quickly."
        ),
        context_note=(
            "Specialized contract roles can legitimately pay high hourly rates, so compare the advertised "
            "range against typical pay for the same title and required experience level."
        ),
        evidence=evidence,
    )


def _check_pressure_or_no_interview(text: str) -> Optional[DetectedSignal]:
    patterns = [
        r"\b(?:no|without)\s+(?:a\s+)?(?:phone\s+)?interview\b",
        r"\b(?:text-only|chat-only)\s+interview\b",
        r"\b(?:hired\s+immediately|instant\s+(?:job\s+)?offer|instant\s+approval|selected\s+without\s+interview|you\s+are\s+selected)\b",
        r"\b(?:act|apply|reply|respond)\s+(?:within\s+\d+\s*hours?|immediately|right\s+now|today\s+or\s+lose)\b",
        r"\b(?:spots?\s+(?:are\s+)?(?:filling\s+fast|expire\s+tonight)|limited\s+(?:slots|spots|positions)\s+(?:remaining|left)|lose\s+your\s+slot|do\s+not\s+delay|before\s+positions\s+close\s+today)\b",
        r"\b(?:urgent\s+hiring|immediate\s+hiring|immediate\s+start)\b!?",
    ]
    evidence = _extract_matches(text, patterns)
    if not evidence:
        return None
    return DetectedSignal(
        id="pressure_or_no_interview",
        title="Pressure tactics, urgency, or offer without a meaningful interview",
        category="Hiring Process",
        severity="medium",
        score_impact=18,
        explanation=(
            "The message creates time pressure (such as expiring spots or demands to reply immediately) "
            "or suggests skipping a live interview. Legitimate teams typically take time to evaluate "
            "candidates and answer questions about the role."
        ),
        context_note=(
            "Seasonal or shift-based employers do sometimes advertise urgent hiring for genuine openings, "
            "so look at whether a normal interview process and clear employer details are still present."
        ),
        evidence=evidence,
    )


def _check_unofficial_messaging(text: str) -> Optional[DetectedSignal]:
    patterns = [
        r"\b(?:telegram|whatsapp|signal|hangouts|google\s+hangouts)\b",
        r"\b(?:text|message|contact|interview|reach\s+out|reply)\b.{0,35}\b(?:telegram|whatsapp|signal|sms|text-only|microsoft\s+teams\s+chat\s+only|skype\s+chat\s+only)\b",
        r"\b(?:microsoft\s+teams|skype)\s+chat\s+only\b",
        r"\bjoin\s+our\s+(?:telegram|whatsapp)\s+group\b",
    ]
    evidence = _extract_matches(text, patterns)
    if not evidence:
        return None
    return DetectedSignal(
        id="unofficial_messaging",
        title="Request to move quickly to unofficial or chat-only messaging apps",
        category="Communication Channel",
        severity="medium",
        score_impact=16,
        explanation=(
            "Candidates are directed to Telegram, WhatsApp, Signal, or chat-only interviews instead of "
            "standard corporate email, phone, or video recruiting tools. Unofficial apps make it harder "
            "to verify who you are speaking with."
        ),
        context_note=(
            "Some legitimate recruiters in certain regions or industries use WhatsApp for quick scheduling, "
            "so confirm the recruiter's identity on the company's official website or LinkedIn page first."
        ),
        evidence=evidence,
    )


def _check_impersonation_or_secrecy(text: str) -> Optional[DetectedSignal]:
    patterns = [
        r"\bcannot\s+disclose\s+(?:the\s+)?company\b",
        r"\bcompany\s+(?:name\s+)?(?:is\s+)?confidential\b",
        r"\bconfidential\s+(?:fortune\s+500|client|hiring|employer)\b",
        r"\bcompany\s+details\s+(?:shared|provided)\s+after\b",
        r"\bhiring\s+on\s+behalf\s+of\s+(?:a\s+)?(?:fortune\s+500|leading\s+global|major\s+bank)\b",
    ]
    evidence = _extract_matches(text, patterns)
    if not evidence:
        return None
    return DetectedSignal(
        id="impersonation_or_secrecy",
        title="Withheld employer identity or vague secrecy claims",
        category="Employer Transparency",
        severity="medium",
        score_impact=14,
        explanation=(
            "The posting hides the employer's name or states details will only be shared later. "
            "Without knowing who is hiring, it is difficult to verify that the role is genuine."
        ),
        context_note=(
            "Legitimate staffing agencies sometimes run confidential searches for senior roles; in those "
            "cases, you should still be able to verify the recruiting agency itself."
        ),
        evidence=evidence,
    )


def _check_personal_email_domain(text: str) -> Optional[DetectedSignal]:
    personal_hits: List[str] = []
    seen = set()
    for match in re.finditer(r"\b([a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,}))\b", text):
        full_email = match.group(1)
        domain = match.group(2).lower()
        if domain in PERSONAL_EMAIL_DOMAINS and full_email.lower() not in seen:
            seen.add(full_email.lower())
            # Lightly mask local part for display cleanliness while keeping domain visible
            local, dom = full_email.split("@", 1)
            display = f"{local[:3]}***@{dom}" if len(local) > 5 else full_email
            personal_hits.append(display)
            if len(personal_hits) >= 3:
                break

    if not personal_hits:
        return None

    return DetectedSignal(
        id="personal_email_domain",
        title="Personal email provider used for recruiting contact",
        category="Contact Details",
        severity="low",
        score_impact=10,
        explanation=(
            "The contact email uses a free personal domain (such as Gmail, Yahoo, or Outlook) rather "
            "than a company domain. Larger employers usually recruit from official corporate addresses."
        ),
        context_note=(
            "Context matters: small local businesses, independent contractors, and early-stage teams "
            "frequently use personal email addresses legitimately. Do not treat this cue alone as proof of fraud."
        ),
        evidence=personal_hits,
    )


def _check_missing_company_or_vague_details(text: str) -> Optional[DetectedSignal]:
    lower = text.lower()
    notes: List[str] = []

    has_company_cue = bool(
        re.search(
            r"(?:\b(?:at|for|with|join)\s+|[—–-]\s+)[A-Z][a-zA-Z0-9&'\-]{2,}",
            text,
        )
        or re.search(
            r"\b(?:inc\.?|llc|ltd\.?|corp\.?|company:|employer:|organization:|bakery|clinic|group|systems|technologies|tech|labs|studio|cafe|coffee|radio|bookshop|library|fulfillment|logistics)\b",
            text,
            flags=re.IGNORECASE,
        )
    )
    if not has_company_cue:
        notes.append("No clearly named company or employer detected")

    concrete_duty_cues = [
        "manage", "build", "develop", "analyze", "maintain", "coordinate", "design",
        "support", "respond", "prepare", "reconcile", "inspect", "schedule", "assist",
        "collaborate", "test", "document", "write", "assemble", "verify", "greet",
        "report", "review", "lead", "teach", "deliver", "track", "troubleshoot",
        "organize", "handle", "escalate", "reproduce",
    ]
    vague_phrases = [
        "simple tasks", "easy tasks", "light duties", "simple work",
        "copy-paste", "copy paste", "online tasks", "daily assignments",
        "flexible simple", "clicking submit",
    ]
    vague_hits = _extract_matches(text, [re.escape(p) for p in vague_phrases], limit=2)
    concrete_count = sum(1 for word in concrete_duty_cues if re.search(rf"\b{word}\b", lower))

    if vague_hits or (len(text) > 120 and concrete_count < 2):
        if vague_hits:
            notes.append(f"Vague task phrasing: {', '.join(vague_hits)}")
        else:
            notes.append("Very few concrete day-to-day responsibilities described")

    has_location_cue = bool(
        re.search(
            r"\b(?:remote|hybrid|on-?site|in-person|work from home|from home|wfh|city|location:|headquartered|"
            r"telecommute|usa|us|uk|canada|india|europe|worldwide)\b",
            text,
            flags=re.IGNORECASE,
        )
        or re.search(r"\b[A-Z][a-z]+,\s*[A-Z]{2}\b", text)
    )
    if not has_location_cue:
        notes.append("Work location or arrangement (remote/hybrid/on-site) is not stated")

    if not notes:
        return None

    return DetectedSignal(
        id="missing_company_or_vague_details",
        title="Missing employer details or vague job responsibilities",
        category="Role Clarity",
        severity="low",
        score_impact=10 if len(notes) == 1 else 14,
        explanation=(
            "The posting is missing specific details that help applicants understand who is hiring, "
            "what the daily work involves, or where the job is based. (Remote work itself is normal "
            "and is never counted as a warning sign.)"
        ),
        context_note=(
            "Brief posts on bulletin boards or small-business listings sometimes omit details initially. "
            "Ask for a written job description and company website before committing time or personal data."
        ),
        evidence=notes[:3],
    )


def _check_inconsistent_contact_or_formatting(text: str) -> Optional[DetectedSignal]:
    issues: List[str] = []

    # Multiple distinct email domains in one short posting
    domains = sorted(
        {m.group(1).lower() for m in re.finditer(r"@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})", text)}
    )
    if len(domains) >= 2:
        issues.append(f"Multiple different email domains ({', '.join(domains[:3])})")

    # URL shorteners hiding the actual destination
    lower = text.lower()
    shortener_hits = [s for s in URL_SHORTENERS if s in lower]
    if shortener_hits:
        issues.append(f"Shortened application link ({shortener_hits[0].rstrip('/')})")

    # Excessive exclamation marks or heavy shouting/ALL-CAPS words
    exclamation_count = text.count("!")
    caps_words = re.findall(r"\b[A-Z]{4,}\b", text)
    # Ignore common legitimate acronyms
    ignored_acronyms = {
        "HTML", "JSON", "REST", "APIS", "SMTP", "HTTP", "HTTPS", "EXCEL", "SQLS",
        "SAAS", "B2B", "B2C", "WFH", "PTO", "HVAC", "OSHA", "HIPAA", "GDPR",
        "AWS", "GCP", "AZURE", "JAVA", "NODE", "CSS3", "HTML5", "PHD", "MBA",
        "USA", "EMEA", "APAC", "EST", "PST", "CST", "MST", "UTC", "USDT",
    }
    suspicious_caps = [w for w in caps_words if w not in ignored_acronyms]
    if exclamation_count >= 4 or len(suspicious_caps) >= 5:
        detail_parts = []
        if exclamation_count >= 4:
            detail_parts.append(f"{exclamation_count} exclamation marks")
        if len(suspicious_caps) >= 5:
            detail_parts.append("frequent ALL-CAPS emphasis")
        issues.append("Unusually urgent formatting: " + " and ".join(detail_parts))

    if not issues:
        return None

    return DetectedSignal(
        id="inconsistent_contact_or_formatting",
        title="Inconsistent contact details or unusual link/formatting cues",
        category="Formatting & Links",
        severity="low",
        score_impact=8,
        explanation=(
            "The text includes cues such as shortened links that hide the destination website, "
            "multiple mismatched email domains, or heavy exclamation/all-caps styling."
        ),
        context_note=(
            "Spelling mistakes, informal grammar, or enthusiastic punctuation do NOT prove a posting is fake. "
            "Use this only as a gentle reminder to verify the employer link directly."
        ),
        evidence=issues[:3],
    )


ALL_RULES: List[RuleFn] = [
    _check_upfront_payment,
    _check_sensitive_info_early,
    _check_suspicious_task_pattern,
    _check_unrealistic_income,
    _check_pressure_or_no_interview,
    _check_unofficial_messaging,
    _check_impersonation_or_secrecy,
    _check_personal_email_domain,
    _check_missing_company_or_vague_details,
    _check_inconsistent_contact_or_formatting,
]

SEVERITY_ORDER = {"high": 0, "medium": 1, "low": 2}


def run_rule_checks(text: str) -> Tuple[List[DetectedSignal], int]:
    """Run all transparent rule checks and return (sorted signals, bounded 0-100 rule score)."""
    signals: List[DetectedSignal] = []
    for rule_fn in ALL_RULES:
        result = rule_fn(text)
        if result is not None:
            signals.append(result)

    # Sort high -> medium -> low, then by score impact descending.
    signals.sort(key=lambda s: (SEVERITY_ORDER.get(s.severity, 3), -s.score_impact))

    # Sum impacts with gentle ceiling at 100 so scores stay interpretable.
    raw_score = sum(s.score_impact for s in signals)
    rule_score = max(0, min(100, raw_score))
    return signals, rule_score
