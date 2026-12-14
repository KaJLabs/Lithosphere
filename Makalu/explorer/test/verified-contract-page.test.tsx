import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ApiAddress, ApiTokenDetail, VerifiedSource } from '../lib/types';

const HOUSE = '0x7020ea5b44650d82bae1742a76d9495c2f5741d6';
const state = vi.hoisted(() => ({ tab: 'contract' as string, account: {} as unknown, token: {} as unknown }));
vi.mock('next/router', () => ({ useRouter: () => ({ query: { address: '0x7020ea5b44650d82bae1742a76d9495c2f5741d6', tab: state.tab }, pathname: '/address/[address]', push: vi.fn(), replace: vi.fn() }) }));
vi.mock('@web3modal/ethers/react', () => ({ useWeb3Modal: () => ({ open: vi.fn() }), useWeb3ModalProvider: () => ({}) }));
vi.mock('../lib/api', () => ({
  useApi: (url: string | null) => {
    if (!url) return { data: null, loading: false, error: null, refetch: vi.fn() };
    if (url.startsWith('/tokens/')) return { data: state.token, loading: false, error: null, refetch: vi.fn() };
    if (/^\/address\/[^/?]+$/.test(url)) return { data: state.account, loading: false, error: null, refetch: vi.fn() };
    return { data: null, loading: false, error: null, refetch: vi.fn() };
  },
}));
import AddressPage from '../pages/address/[address]';

const source: VerifiedSource = {
  name: 'Degens Casino: LAX House', contractName: 'DegensHouse', sourcePath: 'src/DegensHouse.sol',
  repository: 'https://github.com/bachal-mb/degens-casino-contracts', commit: '09fc1ce3e8eee3927160aeedf40298aa10932f5a',
  sourceUrl: 'https://github.com/bachal-mb/degens-casino-contracts/blob/09fc1ce3e8eee3927160aeedf40298aa10932f5a/src/DegensHouse.sol',
  license: 'MIT', compiler: 'v0.8.24+commit.e11b9ed9', evmVersion: 'shanghai', optimizer: { enabled: true, runs: 200 }, viaIR: false,
  constructorArgs: '0x00', deployTx: '0x4f5a142c892fec1b368c00c1aaf0ceb215bd7bd517a1dce499e6ed1d26e5ed03', deployBlock: 16488125,
  match: 'Creation input equals the build initcode plus constructor arguments.', checkedAt: '2026-12-14',
  abi: [{ type: 'function', name: 'placeBet', inputs: [], outputs: [], stateMutability: 'nonpayable' }],
};

function setup(withSource: boolean, tab = 'contract') {
  state.tab = tab;
  state.account = {
    address: HOUSE, evmAddress: HOUSE, balance: '0', balanceSource: 'rpc', txCount: 0, lastSeen: '2026-12-14T00:00:00Z',
    isContract: true, runtime: 'evm', isToken: false,
    ...(withSource ? { contractName: source.name, sourceVerified: true } : {}),
  } satisfies ApiAddress;
  state.token = {
    address: HOUSE, contractAddress: HOUSE, name: 'Unknown Token', symbol: 'Unknown', decimals: 18, holders: null, transfers: null,
    type: 'LEP100', runtime: 'evm', verified: withSource, ...(withSource ? { contractName: source.name, verifiedSource: source } : {}),
  } satisfies ApiTokenDetail;
}

afterEach(() => cleanup());

describe('verified contract profile', () => {
  it('names the contract, marks its source verified and shows the build', () => {
    setup(true); render(<AddressPage />);
    expect(screen.getByRole('heading', { name: /Degens Casino: LAX House/ })).toBeTruthy();
    expect(screen.getAllByRole('img', { name: 'Contract source verified' }).length).toBeGreaterThan(0);
    expect(screen.queryByText('Unknown Token')).toBeNull();
    expect(screen.queryByText('Total Supply')).toBeNull();
    expect(screen.queryByText('Holders')).toBeNull();
    expect(screen.queryByText('Interact')).toBeNull();
    expect(screen.getByText('src/DegensHouse.sol').getAttribute('href')).toBe(source.sourceUrl);
    expect(screen.getByText('solc v0.8.24+commit.e11b9ed9')).toBeTruthy();
    expect(screen.getByText('Enabled, 200 runs')).toBeTruthy();
    expect(screen.queryByText('Contract ABI (LEP-100 Standard)')).toBeNull();
    expect(screen.getByText(/"placeBet"/)).toBeTruthy();
  });

  it('falls back to the contract tab when another tab is requested', () => {
    setup(true, 'holders'); render(<AddressPage />);
    expect(screen.getByText('Contract Source')).toBeTruthy();
  });

  it('leaves unverified contracts unchanged', () => {
    setup(false); render(<AddressPage />);
    expect(screen.queryByText('Contract Source')).toBeNull();
    expect(screen.getByText(/Contract source has not been verified/)).toBeTruthy();
  });
});
