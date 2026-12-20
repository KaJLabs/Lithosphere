import Link from 'next/link';

import { useApi } from '@/lib/api';
import type { PqAssessment } from '@/lib/types';

function ShieldIcon({ checked }: { checked: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z" strokeLinejoin="round" />
      {checked
        ? <path d="m8.8 12.2 2.2 2.2 4.3-4.4" strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M12 8.5v4M12 15.5h.01" strokeLinecap="round" />}
    </svg>
  );
}

/**
 * Post-quantum label for a contract. "PQ-Safe" appears only when the API reports
 * POST_QUANTUM_AUTH_VERIFIED; anything else is labelled as not verified. Both link to
 * the verifier, which shows every check behind the label.
 */
export default function PqBadge({ address }: { address: string | null | undefined }) {
  const { data } = useApi<PqAssessment>(address ? `/contracts/${encodeURIComponent(address)}/pq` : null);
  if (!data || !address) return null;
  const safe = data.pqSafe && data.status === 'POST_QUANTUM_AUTH_VERIFIED';
  return (
    <Link
      href={`/pq-verify?address=${encodeURIComponent(address)}`}
      title={data.summary}
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition ${safe
        ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-600 hover:bg-emerald-400/20 dark:text-emerald-300'
        : 'border-white/15 bg-white/5 text-white/55 hover:text-white/80'}`}
    >
      <ShieldIcon checked={safe} />
      {safe ? 'PQ-Safe' : 'PQ: not verified'}
    </Link>
  );
}
