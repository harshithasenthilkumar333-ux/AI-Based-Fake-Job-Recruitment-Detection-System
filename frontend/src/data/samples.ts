import type { SamplePosting } from '../types/analysis';

/**
 * Clearly labeled FICTIONAL sample postings for demonstration only.
 * None represent real companies, real recruiters, or verified fraud incidents.
 */
export const SAMPLE_POSTINGS: SamplePosting[] = [
  {
    id: 'ordinary-remote',
    label: 'Ordinary remote role',
    tag: 'Ordinary',
    shortDescription: 'Clear duties, official email domain, realistic pay, live interview.',
    text: `Product Support Specialist (Remote) — Northstar Civic Tech (Fictional Example)

About the role:
Northstar Civic Tech builds scheduling software for public libraries. We are hiring a full-time Product Support Specialist to help library staff troubleshoot account issues, document common questions, and collaborate with engineers on bug fixes.

Responsibilities:
- Respond to customer support tickets via email and chat during business hours.
- Reproduce software issues and write clear escalation notes for engineering.
- Maintain help center articles and quick-start guides.
- Coordinate onboarding check-ins with new library branches.

Compensation & location:
- Remote (US & Canada time zones)
- Salary range: $58,000 – $68,000 per year with medical benefits and paid time off
- Company-owned laptop shipped directly by IT after your start date

Interview process:
1. 20-minute phone call with our recruiter
2. Practical support-writing exercise
3. Panel video interview with the support team

How to apply:
Submit your resume through our careers page or email careers@northstarcivic.example.`,
  },
  {
    id: 'small-biz-gmail',
    label: 'Small business (personal email)',
    tag: 'Context example',
    shortDescription: 'Uses a Gmail address — illustrates why one cue is not proof of fraud.',
    text: `Part-Time Office Coordinator — Maple Leaf Neighborhood Bakery (Fictional Example)

Location: On-site, Portland, OR (20 hours/week, flexible weekday mornings)
Compensation: $21 – $23 per hour

We are a small family-owned bakery looking for an organized Office Coordinator to help keep our back office running smoothly.

What you will do:
- Organize vendor invoices and track weekly ingredient deliveries.
- Prepare staff shift schedules and respond to local catering inquiries.
- Reconcile simple receipts before handing them to our bookkeeper.

How to apply:
Please email your resume and a short note to mapleleafbakery.owner@gmail.com to schedule an in-person chat at the shop.`,
  },
  {
    id: 'needs-review',
    label: 'Vague urgent listing',
    tag: 'Needs review',
    shortDescription: 'Missing company identity, urgency language, and personal email contact.',
    text: `Immediate Hiring: Online Order Coordinator (Fictional Example)

A confidential employer is expanding fast and has limited slots remaining. Act within 24 hours before positions close today!

No experience needed for simple tasks and light duties from home. Very flexible hours with competitive pay listed around $48/hour.

Reply with your full name and phone number to order.coordinator.hiring@outlook.com to schedule next steps.`,
  },
  {
    id: 'suspicious',
    label: 'Multiple warning signs',
    tag: 'Suspicious',
    shortDescription: 'Upfront deposit, sensitive ID request, guaranteed income, Telegram only.',
    text: `URGENT HIRING! Work From Home Data Entry Clerk — Make $1,800 GUARANTEED Weekly! (Fictional Example)

No experience needed! No resume! You are selected without interview — instant job offer! Work only 2 hours daily from your phone or laptop!

To complete onboarding before orientation tomorrow:
1. Pay a refundable $95 training deposit and starter software license fee via gift card or crypto (USDT).
2. Send your bank routing number, government ID photo, and online banking password so payroll can pre-register your account.
3. Message our HR manager on Telegram @fasttrack_demo_hr immediately — spots expire tonight!

We may also mail you a cashier's check to deposit and forward part of the balance to our approved vendor for supplies.`,
  },
];
