import { BookOpen, Check } from 'lucide-react';

const CHECKED_SIGNALS = [
  'Upfront fees, deposits, or unusual payment methods',
  'Early requests for bank details, IDs, or passwords',
  'Guaranteed income or unrealistic pay for vague duties',
  'Pressure tactics, urgency, or offers without an interview',
  'Moves to unofficial messaging apps (e.g. Telegram, WhatsApp)',
  'Personal email domains & missing employer details (context-aware)',
  'Check-forwarding, reshipping, or paid-task schemes',
];

export function ContextBanner() {
  return (
    <section
      aria-labelledby="guide-heading"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center gap-2">
        <BookOpen className="h-4 w-4 text-teal-700" aria-hidden="true" />
        <h2 id="guide-heading" className="text-base font-semibold text-slate-900">
          What this tool checks
        </h2>
      </div>
      <ul className="mt-3 space-y-2">
        {CHECKED_SIGNALS.map((item) => (
          <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-xs leading-relaxed text-sky-950">
        <p className="font-semibold">Context always matters</p>
        <p className="mt-1 text-sky-900">
          Remote work, minor spelling mistakes, a brief listing, or a personal email address do{' '}
          <strong>not</strong> prove fraud on their own. Always verify directly through official
          employer channels.
        </p>
      </div>
    </section>
  );
}

