import Link from 'next/link';
import type { ReactNode } from 'react';

import CopyButton from '@/components/CopyButton';
import VerificationMark from '@/components/VerificationMark';
import { formatNumber, preferLitho } from '@/lib/format';
import { isValidTransactionHash } from '@/lib/tx';
import type { LithicVerifiedSource, SolidityVerifiedSource, VerifiedSource } from '@/lib/types';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 px-5 py-4 min-w-0">
      <div className="sm:w-44 shrink-0 text-sm text-white/45">{label}</div>
      <div className="flex-1 min-w-0 text-sm text-white break-all break-words">{children}</div>
    </div>
  );
}

function Card({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-white/10 text-sm font-medium text-white/60">
        <span>{title}</span>
        {action}
      </div>
      {children}
    </div>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return href.startsWith('https://')
    ? <a href={href} target="_blank" rel="noopener noreferrer" className="font-mono text-emerald-300 hover:text-emerald-200 transition">{children}</a>
    : <span className="font-mono">{children}</span>;
}

function CreationRow({ source }: { source: VerifiedSource }) {
  if (!isValidTransactionHash(source.deployTx)) return null;
  return (
    <Row label="Creation Tx">
      <Link href={`/txs/${source.deployTx}`} className="font-mono text-emerald-300 hover:text-emerald-200 transition">{source.deployTx}</Link>
      <span className="ml-2 text-white/40">(block {formatNumber(source.deployBlock)})</span>
    </Row>
  );
}

function AbiCard({ abi }: { abi: unknown[] }) {
  const text = JSON.stringify(abi, null, 2);
  return (
    <Card title="Contract ABI" action={<CopyButton text={text} />}>
      <div className="p-5">
        <pre className="rounded-xl bg-black/30 border border-white/5 p-4 font-mono text-xs text-white/60 overflow-auto max-h-80 whitespace-pre-wrap">{text}</pre>
      </div>
    </Card>
  );
}

function SoliditySection({ addr, source }: { addr: string; source: SolidityVerifiedSource }) {
  return (
    <>
      <Card title="Contract Source">
        <div className="divide-y divide-white/5">
          <Row label="Contract Address">
            <span className="font-mono">{preferLitho(addr)}</span>
            <CopyButton text={preferLitho(addr)} />
          </Row>
          <Row label="Contract Name"><span className="font-mono">{source.contractName}</span></Row>
          <Row label="Language">Solidity</Row>
          <Row label="Source"><ExternalLink href={source.sourceUrl}>{source.sourcePath}</ExternalLink></Row>
          <Row label="Commit"><span className="font-mono">{source.commit}</span></Row>
          <Row label="License">{source.license}</Row>
          <Row label="Compiler"><span className="font-mono">solc {source.compiler}</span></Row>
          <Row label="EVM Version"><span className="font-mono">{source.evmVersion}</span></Row>
          <Row label="Optimization">
            {source.optimizer.enabled ? `Enabled, ${source.optimizer.runs} runs` : 'Disabled'}{source.viaIR ? ', via IR' : ''}
          </Row>
          <CreationRow source={source} />
        </div>
      </Card>
      <Card title="Constructor Arguments">
        <div className="p-5">
          <pre className="rounded-xl bg-black/30 border border-white/5 p-4 font-mono text-xs text-white/60 overflow-auto max-h-40 whitespace-pre-wrap break-all">{source.constructorArgs}</pre>
        </div>
      </Card>
    </>
  );
}

export function reproduceSteps(source: LithicVerifiedSource): string {
  const file = source.sourcePath;
  return [
    `git clone ${source.compilerSource.repository}.git lithosphere && cd lithosphere`,
    `git checkout ${source.compilerSource.commit}`,
    'cd lithic-toolchain && cargo build -p lithc --release --locked',
    `# Save the source shown on this page as ${file}: exact bytes, LF line endings.`,
    `./target/release/lithc --emit lithovm ${file}`,
    `# Expect "sourceHash": "${source.sourceHash}"`,
    `# Expect "codeHash":   "${source.codeHash}"`,
  ].join('\n');
}

function LithicSection({ addr, source }: { addr: string; source: LithicVerifiedSource }) {
  const compilerUrl = `${source.compilerSource.repository}/tree/${source.compilerSource.commit}/${source.compilerSource.path}`;
  const templateUrl = `${source.derivedFrom.repository}/blob/${source.derivedFrom.commit}/${source.derivedFrom.path}`;
  const steps = reproduceSteps(source);
  return (
    <>
      <Card title="Contract Source">
        <div className="divide-y divide-white/5">
          <Row label="Contract Address">
            <span className="font-mono">{preferLitho(addr)}</span>
            <CopyButton text={preferLitho(addr)} />
          </Row>
          <Row label="Contract Name"><span className="font-mono">{source.contractName}</span></Row>
          <Row label="Language">Lithic (LithoVM native)</Row>
          <Row label="Compiler"><ExternalLink href={compilerUrl}>{source.compiler}</ExternalLink></Row>
          <Row label="Target"><span className="font-mono">{source.target}</span></Row>
          <Row label="Code Hash">
            <span className="font-mono">{source.codeHash}</span>
            <span className="ml-2 text-white/40">equals the deployed code ({formatNumber(source.codeBytes)} bytes)</span>
          </Row>
          <Row label="Source Hash"><span className="font-mono">{source.sourceHash}</span></Row>
          <Row label="Derived From">
            <ExternalLink href={templateUrl}>{source.derivedFrom.path}</ExternalLink>
            <span className="ml-2 text-white/40">at {source.derivedFrom.commit.slice(0, 7)}</span>
            <ul className="mt-2 list-disc pl-5 text-white/60 space-y-1 break-normal">
              {source.derivedFrom.changes.map((change) => <li key={change}>{change}</li>)}
            </ul>
          </Row>
          <CreationRow source={source} />
        </div>
      </Card>
      <Card title={source.sourcePath} action={<CopyButton text={source.sourceCode} />}>
        <div className="p-5">
          <pre className="rounded-xl bg-black/30 border border-white/5 p-4 font-mono text-xs text-white/70 overflow-auto max-h-[32rem] whitespace-pre">{source.sourceCode}</pre>
        </div>
      </Card>
      <Card title="Reproduce This Verification" action={<CopyButton text={steps} />}>
        <div className="p-5 space-y-3">
          <p className="text-sm text-white/55">Anyone can check this claim: build the pinned public compiler, compile the source above and compare the hashes.</p>
          <pre className="rounded-xl bg-black/30 border border-white/5 p-4 font-mono text-xs text-white/60 overflow-auto whitespace-pre">{steps}</pre>
        </div>
      </Card>
    </>
  );
}

export default function VerifiedSourcePanel({ addr, source }: { addr: string; source: VerifiedSource }) {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start gap-3">
        <VerificationMark label="Contract source verified" />
        <p className="text-sm text-[var(--color-text-secondary)]">
          Contract source verified. Lithoscan rebuilt this contract from source and matched it to the chain on {source.checkedAt}. {source.match}
        </p>
      </div>
      {source.language === 'Lithic'
        ? <LithicSection addr={addr} source={source} />
        : <SoliditySection addr={addr} source={source} />}
      <AbiCard abi={source.abi} />
    </div>
  );
}
