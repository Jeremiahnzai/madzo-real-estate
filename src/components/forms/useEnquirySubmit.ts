import { useState } from 'react';
import type { NewEnquiry } from '@/types';
import { createEnquiry } from '@/services/api';

/**
 * Wraps enquiry submission: honeypot check, pending state, success reference and error message.
 * Filled honeypots are dropped silently (a bot sees a normal success).
 */
export function useEnquirySubmit() {
  const [reference, setReference] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(payload: NewEnquiry, honeypot?: string) {
    setError(null);
    try {
      if (honeypot) {
        await new Promise((r) => setTimeout(r, 600));
        setReference('ENQ-RECEIVED');
        return;
      }
      const saved = await createEnquiry(payload);
      setReference(saved.id);
    } catch {
      setError('Sorry, something went wrong sending your enquiry. Please try again, or contact us by phone or WhatsApp.');
    }
  }

  return { reference, error, submit, reset: () => setReference(null) };
}
