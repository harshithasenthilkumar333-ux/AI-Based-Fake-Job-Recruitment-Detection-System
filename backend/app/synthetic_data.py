"""Clearly labeled SYNTHETIC training dataset for local demonstration only.

IMPORTANT:
- Every example below is fictional and hand-written for educational demonstration.
- None of these entries represent real companies, verified fraud cases, or real-world statistics.
- A production screening system would require evaluation on a large, diverse, verified dataset
  with careful bias, false-positive, and privacy review.
- Labels:
    0 = ordinary-looking fictional posting (includes remote roles, startups, and casual emails
        so the baseline classifier avoids penalizing remote work or informal wording alone)
    1 = suspicious fictional posting containing multiple common scam patterns
"""

from __future__ import annotations

from typing import List, Tuple

# Each item is (synthetic_job_text, label) where label is 0 (ordinary) or 1 (suspicious).
SYNTHETIC_TRAINING_DATA: List[Tuple[str, int]] = [
    # --- Ordinary-looking fictional examples (label = 0) ---
    (
        "Product Support Specialist (Remote) at Northstar Civic Tech. "
        "We build scheduling software for municipal libraries. Responsibilities include responding to "
        "customer tickets, reproducing software bugs with engineering, and updating help center guides. "
        "Compensation is $58,000 to $68,000 per year with health benefits and paid time off. "
        "Interview process: 20-minute recruiter call, technical support exercise, and panel interview. "
        "Apply on our official careers portal or contact careers@northstarcivic.example.",
        0,
    ),
    (
        "Junior Data Analyst at Harborline Logistics, Hybrid in Chicago, IL. "
        "You will clean shipment spreadsheets, maintain weekly SQL reports, and assist operations managers "
        "with route KPI dashboards. Requirements: 1+ year experience with Excel and SQL. "
        "Salary range: $62,000 to $72,000 annually. Standard background check occurs only after a written offer. "
        "Submit your resume via jobs@harborlinelogistics.example.",
        0,
    ),
    (
        "Office Coordinator at Maple Leaf Neighborhood Bakery (on-site, Portland, OR). "
        "Small family-owned bakery looking for someone part-time 20 hours per week to handle vendor invoices, "
        "staff schedules, and catering inquiries. Pay is $21 per hour. "
        "Please stop by or email your resume to mapleleafbakery.owner@gmail.com to schedule an in-person chat.",
        0,
    ),
    (
        "Frontend Engineer (Remote, US time zones) at Cedarwood Health Tools. "
        "Build accessible React and TypeScript interfaces for patient appointment reminders. "
        "Collaborate with designers and backend engineers in two-week sprints. "
        "Salary: $115,000 to $135,000 plus standard benefits. "
        "Apply directly at https://careers.cedarwoodtools.example/frontend-engineer.",
        0,
    ),
    (
        "Customer Care Representative at Pinecrest Utilities, Full-time On-site. "
        "Answer billing questions by phone and email, log service requests, and escalate outage tickets. "
        "Training is paid from day one during your first three weeks. "
        "Hourly wage starts at $20.50/hr with shift differential. "
        "Two-stage interview with customer support lead. Contact recruiting@pinecrestutilities.example.",
        0,
    ),
    (
        "Administrative Assistant at Riverton Dental Group. "
        "Greet patients, verify insurance coverage in our clinic software, and coordinate appointment reminders. "
        "Monday through Thursday, $22 to $25 per hour. Experience at a medical or dental front desk is helpful. "
        "Apply by sending a resume to office@rivertondental.example. References checked after interview.",
        0,
    ),
    (
        "Warehouse Associate at Bluebridge Fulfillment Center, Austin, TX. "
        "Pick and pack customer orders, inspect incoming inventory, and follow safety procedures. "
        "Pay: $19.50 per hour, overtime eligible, steel-toe boots reimbursed after start date. "
        "In-person interview and tour required. Apply through careers@bluebridgefulfillment.example.",
        0,
    ),
    (
        "Freelance Graphic Designer (Remote Contract) for Lantern Bookshop. "
        "Looking for an independent designer to refresh our seasonal newsletter templates and event flyers. "
        "Estimated 10 hours per week for two months at $45/hour. "
        "Share your portfolio at lanternbookshop.events@gmail.com. We will hop on a video call to discuss scope.",
        0,
    ),
    (
        "QA Automation Engineer at Silverpine Cloud, Remote within Canada. "
        "Write Playwright end-to-end tests, triage CI failures, and document regression scenarios. "
        "Competitive salary $90,000 to $108,000 CAD, flexible hours, laptop provided directly by company IT. "
        "Interview includes phone screen, coding pairing session, and manager conversation. "
        "Email talent@silverpinecloud.example.",
        0,
    ),
    (
        "Marketing Intern (Paid) at Sunbeam Community Radio, Seattle, WA. "
        "Help draft weekly event roundups, schedule social posts, and support donor drive outreach. "
        "15 hours per week at $18/hour for the spring semester. "
        "Please send a brief cover note and sample writing to internships@sunbeamradio.example.",
        0,
    ),
    (
        "Bookkeeper (Part-Time Remote) at Oakridge Landscaping. "
        "Reconcile monthly QuickBooks transactions, prepare quarterly summaries for our CPA, and track invoices. "
        "Pay is $28 to $34/hour depending on experience. "
        "Send resume to oakridgelandscaping.billing@yahoo.com. Casual video interview with the owner next week.",
        0,
    ),
    (
        "Mechanical Technician at Clearwater Water Systems, Columbus, OH. "
        "Assemble filtration units, perform pressure checks, and record calibration logs. "
        "Full-time with paid training, medical insurance, and 401(k) match. Pay $24 to $29 per hour. "
        "Apply via our jobs page or write to hr@clearwater-systems.example.",
        0,
    ),
    (
        "Content Writer at Fieldnote Education, Remote. "
        "Draft middle-school science study guides, revise based on editor feedback, and fact-check citations. "
        "Contract rate $0.25 per word or $52,000 equivalent full-time. "
        "Portfolio review followed by a short paid writing sample. Contact editorial@fieldnoteedu.example.",
        0,
    ),
    (
        "Shift Supervisor at Cornerstone Coffee Roasters, Denver, CO. "
        "Lead opening baristas, manage daily cash drawer reconciliation, and track bean inventory. "
        "$23/hour plus shared tips. On-site interview required. "
        "Apply in store or send work history to hiring@cornerstonecoffee.example.",
        0,
    ),
    # --- Suspicious fictional examples (label = 1) ---
    (
        "URGENT HIRING! Work from home data entry clerk, make $1,800 guaranteed per week working only 2 hours daily! "
        "No experience needed, no interview required, hired immediately! "
        "To reserve your spot, pay a refundable $95 training deposit and equipment fee via gift card or Zelle. "
        "Message our HR manager on Telegram @fastcashhr right now.",
        1,
    ),
    (
        "Remote Executive Assistant - Earn $120/hour with zero experience! "
        "We will mail you a cashier check to deposit into your personal bank account, then wire the remaining funds "
        "to our approved vendor to buy your home office laptop. Send your full name, bank routing number, "
        "and photo of your driver license to proceed immediately.",
        1,
    ),
    (
        "Immediate Start! Online Product Reviewer & Package Forwarding Agent. "
        "Guaranteed income $4,500 monthly from home! Receive packages at your address, inspect and reship them "
        "using prepaid labels we send. No phone interview needed. Contact hiring.desk2026@gmail.com or WhatsApp "
        "immediately before positions close today!",
        1,
    ),
    (
        "Easy money from your phone! Complete simple app rating tasks and earn $300 to $500 per day guaranteed. "
        "Just send a small refundable activation fee of $40 in crypto or USDT to unlock premium VIP task orders. "
        "Act within 24 hours, spots are filling fast! Text our recruiter on Signal to start now.",
        1,
    ),
    (
        "Confidential Fortune 500 Client seeking Remote Payroll Coordinator. "
        "We cannot disclose the company name right now. Salary $85/hour for flexible simple computer tasks. "
        "To complete onboarding before your interview, submit your Social Security Number, bank account number, "
        "and online banking password on our fast-track form. Reply via WhatsApp only.",
        1,
    ),
    (
        "CONGRATULATIONS! You are selected for a Work-From-Home Customer Service position at $42/hr! "
        "Text-only interview completed via Telegram immediately. Purchase your starter software license for $150 "
        "using Apple gift cards or Western Union transfer before orientation tomorrow. Limited slots remaining!",
        1,
    ),
    (
        "Mystery Shopper Opportunity - Earn $400 per assignment! "
        "No skills or interview needed. We send a check for $2,500; deposit it, keep your fee, and transfer "
        "$2,100 via wire transfer or Bitcoin ATM to evaluate our payment partner. "
        "Email secretshop.offers@outlook.com RIGHT NOW to claim this guaranteed paycheck.",
        1,
    ),
    (
        "Work From Home Typist / Copy-Paste Specialist! Guaranteed $1,200/week! "
        "No experience, no resume, instant job offer! Registration fee of $60 required to receive your daily assignments "
        "and training kit. Contact our coordinator on WhatsApp +1-555-0199 within 12 hours or lose your slot.",
        1,
    ),
    (
        "High-paying Remote Logistics Helper - $950/week part time! "
        "Very simple work, company details shared after you verify your identity. "
        "Please upload a copy of your passport, national ID, and direct deposit bank login so payroll can pre-register "
        "your account today. Hurry, immediate hiring!",
        1,
    ),
    (
        "Passive Income Remote Order Processor! Make $250/day just clicking submit on online orders! "
        "No interview, instant approval! Pay a refundable security deposit of $100 to activate your merchant balance "
        "and start withdrawing commissions immediately. Reach out on Telegram only to enroll.",
        1,
    ),
    (
        "Immediate Hiring: Virtual Personal Assistant for international investor. "
        "Very light duties, $1,500 per week guaranteed, flexible 5 hours weekly. "
        "We will email you a check to purchase office supplies and Apple gift cards for client appreciation. "
        "Send your phone number, bank name, and address to assistant.vip.jobs@yahoo.com today!",
        1,
    ),
    (
        "Fast-Track Remote Data Entry! Earn $55/hour! "
        "Selected without interview — reply IMMEDIATELY on Microsoft Teams chat only with code FAST2026. "
        "Required onboarding: buy starter equipment exclusively from our private vendor link ($220 refundable after "
        "first paycheck). Spots expire tonight!",
        1,
    ),
    (
        "Part-Time Like & Subscribe Social Media Specialist. Earn $300 daily easily from home! "
        "No background needed. Join our Telegram group to receive prepaid tasks and transfer small deposits "
        "to unlock higher commission tiers. Guaranteed daily payouts to your wallet.",
        1,
    ),
    (
        "Urgent Remote Account Handler. Company confidential. Pay: $6,000/month guaranteed for easy online tasks. "
        "Before speaking with anyone, email your government ID, routing number, credit card number for verification, "
        "and one-time verification code to hr.global.careers26@protonmail.com. Do not delay!",
        1,
    ),
]

