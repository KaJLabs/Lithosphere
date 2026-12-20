import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  fetchLatestDegensLaunch,
  rankTopAssets,
  resetLatestDegensLaunchCache,
  selectLatestDegensLaunch,
} from '../top-assets.js';

const LAX = '0x29147bebb1c49c3a54aa464137611fe708886df3';
const DGN = '0x4fd298618fbb1f58ce80c5caf2a0cd38f242be46';
const WLITHO = '0xb193390ec97c12d49cee5e1f05009e92cfedfc57';
const CRIPAN = '0xcb5608ebc0b89b3fa4d556e52b6021e26aff2cd4';
const AFK = '0x594f919fb8e077a8d6fbe077866f0eeb45ef0dcc';
const FUNOTT = '0xa58f9d12af66897da82219c4804d4751db07d8e2';
const LITHO_LOOKALIKE = '0xd4949664cd82660aae99bedc034a0dea8a0bd517';

// Live mainnet order on 2026-12-20: newest first, native coin at the top.
const mainnet = [
  { symbol: 'LITHO', type: 'native', holders: 18706, contractAddress: null },
  { symbol: 'CRIPAN', type: 'LEP100', holders: 1, contractAddress: CRIPAN },
  { symbol: 'DGN', type: 'LEP100', holders: 3, contractAddress: DGN },
  { symbol: 'LAZHAM', type: 'LEP100', holders: 2, contractAddress: '0xc0151c8130b435cdfd41bc8e0bd0802b9359b9b2' },
  { symbol: 'AFK', type: 'LEP100', holders: 5, transfers: 9, contractAddress: AFK },
  { symbol: 'FUNOTT', type: 'LEP100', holders: 3, contractAddress: FUNOTT },
  { symbol: 'WLITHO', type: 'LEP100', holders: 0, contractAddress: WLITHO },
  { symbol: 'LAX', type: 'LEP100', holders: 18, contractAddress: LAX },
  { symbol: 'LITHO', type: 'LEP100', holders: 1, contractAddress: LITHO_LOOKALIKE },
];

describe('top assets ranking', () => {
  it('ranks LITHO, LAX, DGN, wLITHO, most holders, then the latest Degens launch', () => {
    const ranked = rankTopAssets(mainnet, 9005, CRIPAN);
    expect(ranked.map((t) => [t.symbol, t.rankReason])).toEqual([
      ['LITHO', 'native'],
      ['LAX', 'featured'],
      ['DGN', 'featured'],
      ['WLITHO', 'featured'],
      ['AFK', 'most-holders'],
      ['CRIPAN', 'latest-degens-launch'],
    ]);
  });

  it('identifies pinned assets by address, never by a copied symbol', () => {
    const impostor = { symbol: 'LAX', type: 'LEP100', holders: 500, contractAddress: '0x000000000000000000000000000000000000dead' };
    const ranked = rankTopAssets([...mainnet, impostor], 9005, CRIPAN);
    expect(ranked.filter((t) => t.symbol === 'LAX').map((t) => t.contractAddress)).toEqual([LAX]);
    expect(ranked.some((t) => t.contractAddress === LITHO_LOOKALIKE)).toBe(false);
  });

  it('does not repeat a launch that already holds a slot, and fills from the holder ranking', () => {
    const ranked = rankTopAssets(mainnet, 9005, AFK);
    expect(ranked.map((t) => t.symbol)).toEqual(['LITHO', 'LAX', 'DGN', 'WLITHO', 'AFK', 'FUNOTT']);
    expect(ranked[5].rankReason).toBe('most-holders');
  });

  it('keeps the list complete when the feed is unavailable or names an unknown token', () => {
    expect(rankTopAssets(mainnet, 9005, null).map((t) => t.symbol)).toEqual(['LITHO', 'LAX', 'DGN', 'WLITHO', 'AFK', 'FUNOTT']);
    expect(rankTopAssets(mainnet, 9005, '0x1111111111111111111111111111111111111111')).toHaveLength(6);
  });

  it('uses only the assets a network has', () => {
    const makalu = [
      { symbol: 'LITHO', type: 'native', holders: 10, contractAddress: null },
      { symbol: 'LAX', type: 'LEP100', holders: 4, contractAddress: '0x1CDE2ca6c2ab8622003ebe06e382bc07850d4b8d' },
      { symbol: 'AAA', type: 'LEP100', holders: 7, contractAddress: '0x2222222222222222222222222222222222222222' },
      { symbol: 'EMPTY', type: 'LEP100', holders: 0, contractAddress: '0x3333333333333333333333333333333333333333' },
    ];
    expect(rankTopAssets(makalu, 700777, null).map((t) => [t.symbol, t.rankReason])).toEqual([
      ['LITHO', 'native'], ['LAX', 'featured'], ['AAA', 'most-holders'],
    ]);
  });
});

describe('latest Degens launch', () => {
  afterEach(() => { vi.unstubAllGlobals(); resetLatestDegensLaunchCache(); });

  it('selects the newest launch on this chain only', () => {
    expect(selectLatestDegensLaunch([
      { chainId: 700777, tokenAddress: '0x1111111111111111111111111111111111111111', createdAt: '2026-12-21T00:00:00Z' },
      { chainId: 9005, tokenAddress: '0xC0151c8130b435cdfd41bc8e0bd0802b9359b9b2', createdAt: '2026-12-18T00:00:00Z' },
      { chainId: 9005, tokenAddress: CRIPAN, createdAt: '2026-12-19T19:10:19.118Z' },
      { chainId: 9005, tokenAddress: 'not-an-address', createdAt: '2026-12-22T00:00:00Z' },
    ], 9005)).toBe(CRIPAN);
    expect(selectLatestDegensLaunch({ items: [] }, 9005)).toBeNull();
  });

  it('returns null when Degens is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect(await fetchLatestDegensLaunch(9005)).toBeNull();
  });

  it('reads the feed once per minute', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      items: [{ chainId: 9005, tokenAddress: CRIPAN, createdAt: '2026-12-19T19:10:19.118Z' }],
    })));
    vi.stubGlobal('fetch', fetcher);
    expect(await fetchLatestDegensLaunch(9005)).toBe(CRIPAN);
    expect(await fetchLatestDegensLaunch(9005)).toBe(CRIPAN);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
