import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

type Common = { label: string; error?: string; hint?: string; optional?: boolean; className?: string };

function FieldShell({ id, label, error, hint, optional, className, children }: Common & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {optional && <span className="ml-1 font-normal text-ink-muted">(optional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const describedBy = (id: string, error?: string, hint?: string) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

export const TextField = forwardRef<HTMLInputElement, Common & InputHTMLAttributes<HTMLInputElement>>(function TextField(
  { label, error, hint, optional, className, id: idProp, ...rest },
  ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} className={className}>
      <input ref={ref} id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)} className="field-input" {...rest} />
    </FieldShell>
  );
});

export const SelectField = forwardRef<HTMLSelectElement, Common & SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }>(
  function SelectField({ label, error, hint, optional, className, id: idProp, children, ...rest }, ref) {
    const auto = useId();
    const id = idProp ?? auto;
    return (
      <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} className={className}>
        <select ref={ref} id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)} className="field-input" {...rest}>
          {children}
        </select>
      </FieldShell>
    );
  },
);

export const TextAreaField = forwardRef<HTMLTextAreaElement, Common & TextareaHTMLAttributes<HTMLTextAreaElement>>(function TextAreaField(
  { label, error, hint, optional, className, id: idProp, rows = 5, ...rest },
  ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} className={className}>
      <textarea ref={ref} id={id} rows={rows} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)} className="field-input resize-y" {...rest} />
    </FieldShell>
  );
});

/** Data Protection Act 2019 consent checkbox. */
export const ConsentField = forwardRef<HTMLInputElement, { error?: string } & InputHTMLAttributes<HTMLInputElement>>(function ConsentField(
  { error, ...rest },
  ref,
) {
  const id = useId();
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-1 h-5 w-5 shrink-0 rounded-sm border-sand-300 accent-ocean-900"
          {...rest}
        />
        <label htmlFor={id} className="text-sm text-ink-muted">
          I agree to MADZO contacting me about this enquiry. My details are handled in line with Kenya’s Data Protection Act, 2019 — see the{' '}
          <Link to="/privacy" className="font-semibold text-ocean-900 underline underline-offset-2" target="_blank">
            privacy policy
          </Link>
          .
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="field-error">
          {error}
        </p>
      )}
    </div>
  );
});

/** Spam honeypot — visually hidden and skipped by assistive tech; bots tend to fill it in. */
export const Honeypot = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Honeypot(props, ref) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Leave this field empty
        <input ref={ref} type="text" tabIndex={-1} autoComplete="off" {...props} />
      </label>
    </div>
  );
});

export function SubmitButton({ pending, children, className }: { pending: boolean; children: ReactNode; className?: string }) {
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={cn('btn btn-primary', className)}>
      {pending ? (
        <>
          <Loader2 size={18} strokeWidth={1.5} className="animate-spin" aria-hidden="true" /> Sending…
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function FormSuccess({ reference, title = 'Thank you — we have your enquiry.', onReset, children }: { reference: string; title?: string; onReset?: () => void; children?: ReactNode }) {
  return (
    <div role="status" aria-live="polite" tabIndex={-1} className="animate-fade-in rounded border border-status-available/30 bg-sand-100 p-6 md:p-8">
      <CheckCircle2 size={28} strokeWidth={1.25} className="text-status-available" aria-hidden="true" />
      <h3 className="mt-4 text-2xl">{title}</h3>
      <p className="mt-3 text-ink-muted">
        Your reference is <strong className="font-semibold tracking-wide text-ocean-900">{reference}</strong>. A member of the MADZO team will be in touch,
        usually within one working day.
      </p>
      {children}
      {onReset && (
        <button type="button" onClick={onReset} className="link-underline mt-6 text-sm">
          Send another enquiry
        </button>
      )}
    </div>
  );
}

export function FormError({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded border border-danger/30 bg-danger/5 p-4 text-sm text-danger">
      {message}
    </p>
  );
}
