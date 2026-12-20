import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import Home from '../pages/index';

import type { ApiTopAsset } from '../lib/types';

const state = vi.hoisted(() => ({ topAssets: null as unknown, topError: null as string | null, urls: [] as string[] }));
vi.mock('next/router', () => ({ useRouter: () => ({ query: {}, pathname: '/', push: vi.fn(), replace: vi.fn() }) }));
vi.mock('@web3modal/ethers/react', () => ({
  useWeb3Modal: () => ({ open: vi.fn() }),
  useWeb3ModalAccount: () => ({ address: undefined, isConnected: false, chainId: undefined }),
  useWeb3ModalProvider: () => ({}),
}));
vi.mock('../lib/api', () => ({
  useApi: (url: string | null) => {
    if (url) state.urls.push(url);
    if (url === '/top-assets') return { data: state.topError ? null : state.topAssets, loading: false, error: state.topError, refetch: vi.fn() };
    return { data: null, loading: false, error: null, refetch: vi.fn() };
  },
}));

afterEach(() => { cleanup(); state.topAssets = null; state.topError = null; state.urls = []; });

const ranked: ApiTopAsset[] = [
  { symbol: 'LITHO', name: 'Lithosphere', decimals: 18, type: 'native', holders: 18706, totalSupply: '1000000000000000000000000000', rankReason: 'native' },
  { symbol: 'LAX', name: 'Lithosphere Algorithmic', decimals: 18, type: 'LEP100', holders: 18, contractAddress: '0x29147bebb1c49c3a54aa464137611fe708886df3', totalSupply: '10000000000000000000000000000', rankReason: 'featured' },
  { symbol: 'DGN', name: 'Degens', decimals: 18, type: 'LEP100', holders: 3, contractAddress: '0x4fd298618fbb1f58ce80c5caf2a0cd38f242be46', totalSupply: '2000000000000000000000000000', rankReason: 'featured' },
  { symbol: 'WLITHO', name: 'Wrapped LITHO', decimals: 18, type: 'LEP100', holders: 0, contractAddress: '0xb193390ec97c12d49cee5e1f05009e92cfedfc57', totalSupply: '0', rankReason: 'featured' },
  { symbol: 'AFK', name: 'AFK', decimals: 18, type: 'LEP100', holders: 5, contractAddress: '0x594f919fb8e077a8d6fbe077866f0eeb45ef0dcc', totalSupply: '1000000000000000000000000000', rankReason: 'most-holders' },
  { symbol: 'CRIPAN', name: 'Crispy Panda', decimals: 18, type: 'LEP100', holders: 1, contractAddress: '0xcb5608ebc0b89b3fa4d556e52b6021e26aff2cd4', totalSupply: '1000000000000000000000000000', rankReason: 'latest-degens-launch' },
];

const topAssetsCard = () => screen.getByRole('heading', { name: 'Top Assets' }).closest('div.rounded-3xl') as HTMLElement;

describe('home Top Assets', () => {
  it('shows the ranked assets in order, with the reason for the last two slots', () => {
    state.topAssets = ranked;
    render(<Home initialStats={null} initialValidators={null} />);
    expect(state.urls).toContain('/top-assets');
    const card = within(topAssetsCard());
    const links = card.getAllByRole('link').filter((a) => a.getAttribute('href')?.startsWith('/token/'));
    expect(links.map((a) => a.textContent?.trim())).toEqual(['LITHO', 'LAX', 'DGN', 'WLITHO', 'AFK', 'CRIPAN']);
    const row = (link: HTMLElement) => link.closest('div.rounded-2xl') as HTMLElement;
    expect(row(links[4])).toHaveTextContent('Most holders');
    expect(row(links[5])).toHaveTextContent('Latest Degens launch');
    expect(links.slice(0, 4).some((link) => /Most holders|Latest Degens launch/.test(row(link).textContent ?? ''))).toBe(false);
    expect(links[5]).toHaveAttribute('href', '/token/0xcb5608ebc0b89b3fa4d556e52b6021e26aff2cd4');
  });

  it('never shows placeholder assets when the ranking is unavailable', () => {
    state.topError = 'offline';
    render(<Home initialStats={null} initialValidators={null} />);
    const card = within(topAssetsCard());
    expect(card.getByText('Assets are temporarily unavailable.')).toBeInTheDocument();
    expect(card.queryByText('AGII')).not.toBeInTheDocument();
    expect(card.queryByText('wLITHO')).not.toBeInTheDocument();
  });
});
