/**
 * Home-page "Top Assets" ranking.
 *
 * Order: the native coin, then first-party assets pinned by exact contract
 * address, then the LEP100 with the most current holders, then the most recent
 * Degens launch on this chain. Symbols never identify a slot: a token whose
 * symbol copies an already-ranked asset (a second "LITHO", for example) is
 * never ranked beside it.
 */

export type TopAssetReason = 'native' | 'featured' | 'most-holders' | 'latest-degens-launch';

export interface RankableToken {
  symbol: string;
  type: string;
  holders?: number | null;
  transfers?: number | null;
  contractAddress?: string | null;
}

export const TOP_ASSET_LIMIT = 6;

/** First-party assets, in display order. */
export const FEATURED_ASSETS: Record<number, string[]> = {
  9005: [
    '0x29147bebb1c49c3a54aa464137611fe708886df3', // LAX
    '0x4fd298618fbb1f58ce80c5caf2a0cd38f242be46', // DGN
    '0xb193390ec97c12d49cee5e1f05009e92cfedfc57', // Wrapped LITHO (deployed by the LAX deployer)
  ],
  700777: [
    '0x1cde2ca6c2ab8622003ebe06e382bc07850d4b8d', // LAX
  ],
};

const lower = (value: string | null | undefined) => (value ?? '').toLowerCase();

export function rankTopAssets<T extends RankableToken>(
  tokens: T[],
  chainId: number,
  latestDegensLaunch: string | null,
  limit = TOP_ASSET_LIMIT,
): Array<T & { rankReason: TopAssetReason }> {
  const ranked: Array<T & { rankReason: TopAssetReason }> = [];
  const usedAddresses = new Set<string>();
  const usedSymbols = new Set<string>();
  const take = (token: T | undefined, rankReason: TopAssetReason) => {
    if (!token || ranked.length >= limit) return;
    const address = lower(token.contractAddress);
    const symbol = lower(token.symbol);
    if ((address && usedAddresses.has(address)) || usedSymbols.has(symbol)) return;
    if (address) usedAddresses.add(address);
    usedSymbols.add(symbol);
    ranked.push({ ...token, rankReason });
  };
  const byAddress = new Map(tokens.filter((t) => t.contractAddress).map((t) => [lower(t.contractAddress), t]));
  const fungible = tokens.filter((t) => t.type === 'LEP100' && t.contractAddress);
  const byHolders = [...fungible].sort((a, b) =>
    (b.holders ?? -1) - (a.holders ?? -1) || (b.transfers ?? -1) - (a.transfers ?? -1));
  const nextByHolders = () => byHolders.find((t) =>
    !usedAddresses.has(lower(t.contractAddress)) && !usedSymbols.has(lower(t.symbol)) && (t.holders ?? 0) > 0);

  take(tokens.find((t) => t.type === 'native'), 'native');
  for (const address of FEATURED_ASSETS[chainId] ?? []) take(byAddress.get(address), 'featured');
  take(nextByHolders(), 'most-holders');
  if (latestDegensLaunch) {
    const launch = byAddress.get(lower(latestDegensLaunch));
    if (launch?.type === 'LEP100') take(launch, 'latest-degens-launch');
  }
  // Networks without every slot (no Degens launches yet, fewer first-party
  // assets) continue the holder ranking so the list stays complete.
  while (ranked.length < limit) {
    const next = nextByHolders();
    if (!next) break;
    take(next, 'most-holders');
  }
  return ranked;
}

const HEX_ADDRESS = /^0x[0-9a-fA-F]{40}$/;
let launchCache: { chainId: number; value: string | null; expires: number } | null = null;
let launchPending: Promise<string | null> | null = null;

/** Pick the newest launch on this chain from a Degens discover response. */
export function selectLatestDegensLaunch(items: unknown, chainId: number): string | null {
  if (!Array.isArray(items)) return null;
  let best: { address: string; at: number } | null = null;
  for (const item of items) {
    if (!item || item.chainId !== chainId || typeof item.tokenAddress !== 'string' || !HEX_ADDRESS.test(item.tokenAddress)) continue;
    const at = Date.parse(item.createdAt ?? item.startTime ?? '');
    if (!Number.isFinite(at)) continue;
    if (!best || at > best.at) best = { address: item.tokenAddress.toLowerCase(), at };
  }
  return best?.address ?? null;
}

/** The newest Degens launch on this chain, cached for a minute. Failures return null. */
export async function fetchLatestDegensLaunch(chainId: number): Promise<string | null> {
  if (launchCache && launchCache.chainId === chainId && launchCache.expires > Date.now()) return launchCache.value;
  if (launchPending) return launchPending;
  launchPending = (async () => {
    let value: string | null = null;
    try {
      const response = await fetch('https://degens.lt/v1/discover?ranking=new&limit=48', { signal: AbortSignal.timeout(3000) });
      if (response.ok) {
        const body = await response.text();
        if (body.length <= 1_048_576) value = selectLatestDegensLaunch(JSON.parse(body).items, chainId);
      }
    } catch { /* The ranking falls back to holder order. */ }
    launchCache = { chainId, value, expires: Date.now() + 60_000 };
    return value;
  })().finally(() => { launchPending = null; });
  return launchPending;
}

export function resetLatestDegensLaunchCache(): void {
  launchCache = null;
  launchPending = null;
}
