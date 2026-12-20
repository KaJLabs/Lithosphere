import Link from 'next/link';

import { FormattedValueElement } from '@/components/FormattedValueElement';
import TokenIcon from '@/components/TokenIcon';
import { formatTokenAmount, formatValue, truncateHash } from '@/lib/format';
import type { ApiTx } from '@/lib/types';

type TxValueFields = Pick<ApiTx, 'value' | 'denom' | 'tokenTransferAmount' | 'tokenSymbol' | 'tokenDecimals' | 'contractAddress'>;

/**
 * A transaction's value, as on Etherscan: the native LITHO amount always carries the
 * LITHO mark, and a token moved by the same transaction is shown on its own line with
 * that token's icon and symbol, never under the native label.
 */
export default function TxValue({ tx }: { tx: TxValueFields }) {
  const contract = tx.tokenTransferAmount && tx.contractAddress ? tx.contractAddress : null;
  return (
    <span className="inline-flex min-w-0 max-w-full flex-col gap-1">
      <FormattedValueElement formattedStr={formatValue(tx.value, tx.denom)} />
      {contract && (
        <span className="inline-flex max-w-full items-center gap-x-1 whitespace-nowrap font-mono text-xs text-white/55" title="Token transferred in this transaction">
          <span aria-hidden="true">+</span>
          <span>{formatTokenAmount(tx.tokenTransferAmount, tx.tokenDecimals ?? 18, 4)}</span>
          <Link
            href={`/token/${contract}`}
            className="inline-flex min-w-0 items-center gap-1 text-emerald-400 transition hover:text-emerald-300"
            onClick={(e) => e.stopPropagation()}
          >
            <TokenIcon symbol={tx.tokenSymbol ?? '?'} address={contract} className="h-4 w-4" />
            <span className="truncate">{tx.tokenSymbol ?? truncateHash(contract, 6, 4)}</span>
          </Link>
        </span>
      )}
    </span>
  );
}

/** IN/OUT/SELF relative to the address being viewed, as on Etherscan. */
export function txDirection(isFrom: boolean, isTo: boolean): 'IN' | 'OUT' | 'SELF' | null {
  if (isFrom && isTo) return 'SELF';
  if (isFrom) return 'OUT';
  if (isTo) return 'IN';
  return null;
}

export function DirectionBadge({ direction }: { direction: 'IN' | 'OUT' | 'SELF' | null }) {
  if (!direction) return null;
  const tone = direction === 'IN'
    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
    : direction === 'OUT'
      ? 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300'
      : 'border-white/15 bg-white/5 text-white/60';
  return (
    <span className={`mr-2 inline-flex w-11 shrink-0 justify-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${tone}`}>
      {direction}
    </span>
  );
}
