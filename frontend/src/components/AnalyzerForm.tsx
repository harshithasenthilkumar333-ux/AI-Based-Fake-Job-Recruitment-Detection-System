import { FileText, Loader2, Search, Sparkles, Trash2, AlertCircle } from 'lucide-react';
import { SAMPLE_POSTINGS } from '../data/samples';
import type { SamplePosting } from '../types/analysis';

const MIN_CHARS = 30;
const MAX_CHARS = 20000;

interface AnalyzerFormProps {
  text: string;
  onChangeText: (value: string) => void;
  onAnalyze: () => void;
  onClear: () => void;
  onLoadSample: (sample: SamplePosting) => void;
  isLoading: boolean;
  validationError: string | null;
  serverError: string | null;
  activeSampleId: string | null;
}

const TAG_STYLES: Record<SamplePosting['tag'], string> = {
  Ordinary: 'bg-teal-50 text-teal-800 border-teal-200',
  'Context example': 'bg-sky-50 text-sky-800 border-sky-200',
  'Needs review': 'bg-amber-50 text-amber-800 border-amber-200',
  Suspicious: 'bg-rose-50 text-rose-800 border-rose-200',
};

export function AnalyzerForm({
  text,
  onChangeText,
  onAnalyze,
  onClear,
  onLoadSample,
  isLoading,
  validationError,
  serverError,
  activeSampleId,
}: AnalyzerFormProps) {
  const charCount = text.length;
  const trimmedCount = text.trim().length;
  const isOverLimit = charCount > MAX_CHARS;
  const hasError = Boolean(validationError || serverError);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onAnalyze();
  };

  return (
    <section
      aria-labelledby="analyzer-heading"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="analyzer-heading" className="text-lg font-semibold text-slate-900">
            Analyze a job posting
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Paste the job title, description, company details, salary, contact info, and application steps.
          </p>
        </div>
      </div>

      {/* Fictional demo samples */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-700">
          <Sparkles className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
          <span>Try a fictional sample posting</span>
          <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-normal text-slate-500 border border-slate-200">
            Synthetic demo examples
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SAMPLE_POSTINGS.map((sample) => {
            const isSelected = activeSampleId === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onLoadSample(sample)}
                className={`group flex flex-col items-start rounded-lg border px-3 py-2 text-left transition ${
                  isSelected
                    ? 'border-teal-500 bg-teal-50/60 ring-1 ring-teal-500/20'
                    : 'border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/30'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 group-hover:text-teal-900">
                    {sample.label}
                  </span>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${TAG_STYLES[sample.tag]}`}
                  >
                    {sample.tag}
                  </span>
                </div>
                <span className="mt-0.5 text-[11px] leading-snug text-slate-600">
                  {sample.shortDescription}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-4">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="job-posting-input"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800"
          >
            <FileText className="h-4 w-4 text-sky-700" aria-hidden="true" />
            Job posting text
          </label>
          <span
            id="char-count"
            aria-live="polite"
            className={`text-xs tabular-nums ${
              isOverLimit
                ? 'font-semibold text-rose-700'
                : trimmedCount > 0 && trimmedCount < MIN_CHARS
                  ? 'text-amber-700'
                  : 'text-slate-500'
            }`}
          >
            {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters
          </span>
        </div>

        <textarea
          id="job-posting-input"
          name="jobPosting"
          rows={9}
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder="Example: Paste the full job description here, including company name, location or remote status, responsibilities, pay range, contact email, and interview/application instructions..."
          aria-invalid={hasError}
          aria-describedby={hasError ? 'analyzer-error char-count' : 'analyzer-help char-count'}
          className={`mt-2 block w-full resize-y rounded-xl border bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 ${
            hasError ? 'border-rose-400' : 'border-slate-300'
          }`}
        />

        <p id="analyzer-help" className="mt-2 text-xs text-slate-500">
          Minimum {MIN_CHARS} characters. Avoid pasting your own private passwords, bank numbers, or ID
          details. Submitted text is processed in memory by the local backend and is not stored on the server.
        </p>

        {(validationError || serverError) && (
          <div
            id="analyzer-error"
            role="alert"
            className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
            <div>
              <p className="font-medium">{validationError ? 'Check your input' : 'Server error'}</p>
              <p className="mt-0.5 text-xs text-rose-800">{validationError ?? serverError}</p>
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Analyzing…
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Analyze posting
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClear}
              disabled={isLoading && !text}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
              Clear
            </button>
          </div>

          <span className="text-xs text-slate-500">
            No API keys or external AI services required
          </span>
        </div>
      </form>
    </section>
  );
}

