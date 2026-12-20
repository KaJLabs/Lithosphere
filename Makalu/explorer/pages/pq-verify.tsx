import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState, type FormEvent } from 'react';

import { useApi } from '@/lib/api';
import { EXPLORER_TITLE } from '@/lib/constants';
import { isBech32Address, isEvmAddress, preferLitho } from '@/lib/format';
import type { PqAssessment, PqCheck } from '@/lib/types';

const RESULT_STYLE: Record<PqCheck['result'], { label: string; className: string }> = {
  pass: { label: 'Pass', className: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-600 dark:text-emerald-300' },
  fail: { label: 'Fail', className: 'border-red-400/40 bg-red-400/10 text-red-600 dark:text-red-300' },
  missing: { label: 'No evidence', className: 'border-amber-400/40 bg-amber-400/10 text-amber-600 dark:text-amber-300' },
};

function CheckRow({ check, index }: { check: PqCheck; index: number }) {
  const style = RESULT_STYLE[check.result];
  return (
    <li className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:gap-4">
      <div className="flex shrink-0 items-center gap-3 sm:w-28">
        <span className="font-mono text-xs text-white/35">{String(index + 1).padStart(2, '0')}</span>
        <span className={`inline-flex w-24 justify-center rounded-md border px-2 py-0.5 text-xs font-semibold ${style.className}`}>{style.label}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-white">{check.title}</div>
        <p className="mt-1 text-sm text-white/60">{check.detail}</p>
        {check.reason && <div className="mt-1 font-mono text-xs text-white/40">{check.reason}</div>}
      </div>
    </li>
  );
}

function Report({ report }: { report: PqAssessment }) {
  const safe = report.pqSafe && report.status === 'POST_QUANTUM_AUTH_VERIFIED';
  const passed = report.checks.filter((c) => c.result === 'pass').length;
  return (
    <div className="space-y-6">
      <div className={`rounded-2xl border p-5 ${safe ? 'border-emerald-400/40 bg-emerald-400/10' : 'border-white/10 bg-white/[0.03]'}`}>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`text-lg font-semibold ${safe ? 'text-emerald-600 dark:text-emerald-300' : 'text-white'}`}>
            {safe ? 'PQ-Safe' : 'Not PQ-verified'}
          </span>
          <span className="font-mono text-xs text-white/40">{report.status}</span>
        </div>
        <p className="mt-2 text-sm text-white/70">{report.summary}</p>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div><dt className="text-white/40">Contract</dt><dd className="mt-0.5 break-all font-mono"><Link href={`/address/${preferLitho(report.address)}`} className="text-emerald-300 hover:text-emerald-200">{preferLitho(report.address)}</Link></dd></div>
          <div><dt className="text-white/40">Network</dt><dd className="mt-0.5">{report.network} ({report.chainId})</dd></div>
          <div><dt className="text-white/40">Checks passed</dt><dd className="mt-0.5">{passed} of {report.checks.length}</dd></div>
          <div><dt className="text-white/40">Evaluated</dt><dd className="mt-0.5">{new Date(report.evaluatedAt).toLocaleString()}</dd></div>
          <div><dt className="text-white/40">Valid at deployment</dt><dd className="mt-0.5">{report.validAtDeployment ? 'Yes' : 'No'}</dd></div>
          <div><dt className="text-white/40">Currently compliant</dt><dd className="mt-0.5">{report.currentlyCompliant ? 'Yes' : 'No'}</dd></div>
        </dl>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
        <div className="px-5 py-3 border-b border-white/10 text-sm font-medium text-white/60">Evidence chain</div>
        <ol className="divide-y divide-white/5">
          {report.checks.map((check, i) => <CheckRow key={check.id} check={check} index={i} />)}
        </ol>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm text-white/60 space-y-2">
        <div className="font-medium text-white/80">Specification</div>
        <ul className="list-disc pl-5 space-y-1">
          {report.specification.map((s) => (
            <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="text-emerald-300 hover:text-emerald-200">{s.title}</a></li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3 pt-1">
          <a href={`/api/contracts/${report.address}/pq`} target="_blank" rel="noopener noreferrer" className="text-emerald-300 hover:text-emerald-200">Raw JSON report</a>
        </div>
      </div>
    </div>
  );
}

export default function PqVerifyPage() {
  const router = useRouter();
  const queryAddress = typeof router.query.address === 'string' ? router.query.address.trim() : '';
  const [input, setInput] = useState(queryAddress);
  const [inputError, setInputError] = useState<string | null>(null);
  useEffect(() => { setInput(queryAddress); }, [queryAddress]);

  const target = isEvmAddress(queryAddress) || isBech32Address(queryAddress) ? queryAddress : null;
  const { data, loading, error } = useApi<PqAssessment>(target ? `/contracts/${encodeURIComponent(target)}/pq` : null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = input.trim();
    if (!isEvmAddress(value) && !isBech32Address(value)) {
      setInputError('Enter a contract address: 0x… or litho1…');
      return;
    }
    setInputError(null);
    void router.push({ pathname: '/pq-verify', query: { address: value } });
  };

  return (
    <>
      <Head><title>{`PQ Security Verifier | ${EXPLORER_TITLE}`}</title></Head>
      <div className="text-white space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Post-Quantum Security Verifier</h1>
          <p className="mt-2 max-w-3xl text-sm text-white/60">
            Checks a contract&apos;s PQ-Safe claim against every gate of the Lithic PQ provenance specification.
            The PQ-Safe label is shown only when all of them pass: the network must accept post-quantum (ML-DSA)
            signatures, the source must reproduce the deployed code, every privileged action must require a
            post-quantum policy, and the build, audit, deployment and transparency-log evidence must verify.
            Missing or unverifiable evidence fails the claim.
          </p>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="pq-address" className="sr-only">Contract address</label>
          <input
            id="pq-address"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Contract address (0x… or litho1…)"
            spellCheck={false}
            autoComplete="off"
            className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 font-mono text-sm text-white placeholder:text-white/30 focus:border-emerald-400/50 focus:outline-none"
          />
          <button type="submit" className="rounded-2xl border border-emerald-400/40 bg-emerald-400/10 px-5 py-2.5 text-sm font-medium text-emerald-600 transition hover:bg-emerald-400/20 dark:text-emerald-300">
            Verify
          </button>
        </form>
        {inputError && <p role="alert" className="text-sm text-red-500">{inputError}</p>}

        {target && loading && !data && <p className="text-sm text-white/50">Checking…</p>}
        {target && error && <p role="alert" className="text-sm text-red-500">{error}</p>}
        {target && data && !error && <Report report={data} />}
      </div>
    </>
  );
}
