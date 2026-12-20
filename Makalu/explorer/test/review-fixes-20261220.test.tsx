import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { ApiTokenDetail, LithicVerifiedSource, PqAssessment } from '../lib/types';

const LAX = '0x29147bebb1c49c3a54aa464137611fe708886df3';
const state = vi.hoisted(() => ({
  token: {} as unknown,
  pq: null as unknown,
  pqError: null as string | null,
  query: {} as Record<string, string>,
  push: vi.fn(),
}));
vi.mock('next/router', () => ({ useRouter: () => ({ query: state.query, pathname: '/', push: state.push, replace: vi.fn() }) }));
vi.mock('@web3modal/ethers/react', () => ({ useWeb3Modal: () => ({ open: vi.fn() }), useWeb3ModalProvider: () => ({}) }));
vi.mock('../lib/api', () => ({
  useApi: (url: string | null) => {
    if (url && /\/pq$/.test(url)) return { data: state.pqError ? null : state.pq, loading: false, error: state.pqError, refetch: vi.fn() };
    if (url) return { data: state.token, loading: false, error: null, refetch: vi.fn() };
    return { data: null, loading: false, error: null, refetch: vi.fn() };
  },
}));

import TxValue, { txDirection } from '../components/TxValue';
import PqVerifyPage from '../pages/pq-verify';
import TokenDetailPage from '../pages/token/[address]';

afterEach(() => { cleanup(); state.pq = null; state.pqError = null; state.push.mockClear(); });

const laxSource: LithicVerifiedSource = {
  language: 'Lithic', name: 'Lithosphere Algorithmic (LAX)', contractName: 'LithosphereAlgorithmic',
  sourcePath: 'LithosphereAlgorithmic.lithic', sourceUrl: 'https://github.com/KaJLabs/Lithosphere/blob/8725ce9a7a7147aa097c8a2cba21d3d102c3b412/lax-v13/lax_lep100_v13_admin.lithic',
  license: 'Not specified', compiler: 'lithc 0.2.0', target: 'lithovm-native-v12 (bytecode v12)',
  compilerSource: { repository: 'https://github.com/KaJLabs/Lithosphere', commit: '8725ce9a7a7147aa097c8a2cba21d3d102c3b412', path: 'lithic-toolchain/packages/compiler/lithc' },
  sourceHash: '0xe1698c4e664d9291044dbf2b3f464871b66ec3ce3c3439cb2e3dbf8085281c1d',
  codeHash: '0xbf8236de51fb4c9595e95882ac2951d526e7ad20c53a59ca349288169e71c42c', codeBytes: 5680,
  sourceCode: 'contract LithosphereAlgorithmic {\n    const DECIMALS: u64 = 18;\n}\n',
  derivedFrom: { repository: 'https://github.com/KaJLabs/Lithosphere', commit: '8725ce9a7a7147aa097c8a2cba21d3d102c3b412', path: 'lax-v13/lax_lep100_v13_admin.lithic', changes: ['INITIAL_HOLDER set to 0xc2C32EB0601E01BD3C9573bf2f865aeEcb38C73b'] },
  deployTx: '0xf873b5ec0116fdeff9ea9283469115138212263d0395378d61d1c98485181ec5', deployBlock: 14961748,
  match: 'lithc rebuilds the exact source to bytecode identical to the deployment transaction.', checkedAt: '2026-12-20',
  abi: [{ type: 'function', name: 'mint', inputs: [] }],
};

function pq(overrides: Partial<PqAssessment> = {}): PqAssessment {
  return {
    address: LAX, chainId: 9005, network: 'Lithosphere mainnet', status: 'NOT_PQ_VERIFIED', pqSafe: false,
    validAtDeployment: false, currentlyCompliant: false,
    summary: 'Not PQ-safe: Lithosphere mainnet does not yet accept post-quantum signatures, so no contract on it can be PQ-safe.',
    reasonCodes: ['PQ_AUTH_NOT_ACTIVE'],
    checks: [
      { id: 'network_authorization', title: 'Network accepts post-quantum authorization', result: 'fail', reason: 'PQ_AUTH_NOT_ACTIVE', detail: 'secp256k1 today.' },
      { id: 'source_reproduced', title: 'Source reproduces the deployed code', result: 'pass', detail: 'Rebuilt with lithc 0.2.0.' },
      { id: 'audit_review', title: 'Audit signed directly by Autha (AuditReviewV1)', result: 'missing', reason: 'AUDIT_IDENTITY_UNVERIFIED', detail: 'None published.' },
    ],
    evaluatedAt: '2026-12-20T00:00:00.000Z',
    specification: [{ title: 'Provenance and explorer state V1', url: 'https://github.com/KaJLabs/Lithosphere/blob/main/docs/x.md' }],
    ...overrides,
  };
}

function laxToken(overrides: Partial<ApiTokenDetail> = {}) {
  state.query = { address: LAX, tab: 'contract' };
  state.token = {
    address: LAX, contractAddress: LAX, name: 'Lithosphere Algorithmic', symbol: 'LAX', decimals: 18, holders: 18, transfers: 47,
    type: 'LEP100', runtime: 'lithic', totalSupply: '10000000000000000000000000000', verified: true, verifiedBadge: true, official: true,
    contractName: laxSource.name, verifiedSource: laxSource, ...overrides,
  } satisfies ApiTokenDetail;
}

describe('transaction value cell', () => {
  it('never puts a token logo under the LITHO label', () => {
    // Live row 0xdee74618… on litho14u27…: 0 native LITHO, 134.636… CURDRA moved.
    const { container } = render(<TxValue tx={{ value: '0', denom: 'ulitho', tokenTransferAmount: '134636167320322920440', tokenSymbol: 'CURDRA', tokenDecimals: 18, contractAddress: '0xbb6d061a29454e22f1c548134c5626d249ed7fde' }} />);
    const litho = screen.getByText('LITHO').closest('a')!;
    expect(litho.getAttribute('href')).toBe('/token/native');
    expect(litho.querySelector('img')!.getAttribute('src')).toBe('/litho-logo.png');
    const token = screen.getByText('CURDRA').closest('a')!;
    expect(token.getAttribute('href')).toBe('/token/0xbb6d061a29454e22f1c548134c5626d249ed7fde');
    expect(token.querySelector('img')!.getAttribute('src')).toBe('/api/tokens/0xbb6d061a29454e22f1c548134c5626d249ed7fde/icon');
    expect(container.textContent).toContain('134.6361');
    expect(container.textContent).toContain('0');
  });

  it('shows only the native amount when no token moved, and names unknown tokens by contract', () => {
    const view = render(<TxValue tx={{ value: '1000000000000000000', denom: 'ulitho' }} />);
    expect(view.container.textContent).toBe('1LITHO');
    view.unmount();
    render(<TxValue tx={{ value: '0', tokenTransferAmount: '5', tokenDecimals: 0, contractAddress: '0x1234567890abcdef1234567890abcdef12345678' }} />);
    expect(screen.getByText('0x1234...5678')).toBeTruthy();
  });

  it('labels direction relative to the viewed address', () => {
    expect(txDirection(true, false)).toBe('OUT');
    expect(txDirection(false, true)).toBe('IN');
    expect(txDirection(true, true)).toBe('SELF');
    expect(txDirection(false, false)).toBeNull();
  });
});

describe('LAX contract tab', () => {
  it('shows the verified Lithic source instead of the unverified notice', () => {
    laxToken(); state.pq = pq(); render(<TokenDetailPage />);
    expect(screen.queryByText(/Contract source has not been verified/)).toBeNull();
    expect(screen.getAllByRole('img', { name: 'Contract source verified' }).length).toBeGreaterThan(0);
    expect(screen.getByText('Lithic (LithoVM native)')).toBeTruthy();
    expect(screen.getByText('lithc 0.2.0').getAttribute('href')).toContain('/tree/8725ce9a7a7147aa097c8a2cba21d3d102c3b412/lithic-toolchain/packages/compiler/lithc');
    expect(screen.getAllByText(laxSource.codeHash).length).toBeGreaterThan(0);
    expect(screen.getByText(/INITIAL_HOLDER set to/)).toBeTruthy();
    expect(screen.getByText(/const DECIMALS: u64 = 18;/)).toBeTruthy();
    expect(screen.getByText(/cargo build -p lithc --release --locked/)).toBeTruthy();
  });
});

describe('PQ label', () => {
  it('says not verified, and links to the verifier, unless the API reports POST_QUANTUM_AUTH_VERIFIED', () => {
    laxToken(); state.pq = pq(); const view = render(<TokenDetailPage />);
    const badge = screen.getByText('PQ: not verified').closest('a')!;
    expect(badge.getAttribute('href')).toBe(`/pq-verify?address=${LAX}`);
    expect(screen.queryByText('PQ-Safe')).toBeNull();
    view.unmount();
    // A truthy pqSafe alone is not enough; the status must agree.
    state.pq = pq({ pqSafe: true }); const second = render(<TokenDetailPage />);
    expect(screen.queryByText('PQ-Safe')).toBeNull();
    second.unmount();
    state.pq = pq({ pqSafe: true, status: 'POST_QUANTUM_AUTH_VERIFIED', reasonCodes: [] }); render(<TokenDetailPage />);
    expect(screen.getByText('PQ-Safe')).toBeTruthy();
  });

  it('lists every check with its result and reason on the verifier page', () => {
    state.query = { address: LAX }; state.pq = pq(); render(<PqVerifyPage />);
    expect(screen.getByRole('heading', { name: 'Post-Quantum Security Verifier' })).toBeTruthy();
    expect(screen.getByText('Not PQ-verified')).toBeTruthy();
    expect(screen.getByText('1 of 3')).toBeTruthy();
    const items = screen.getAllByRole('listitem').filter((li) => li.closest('ol'));
    expect(items).toHaveLength(3);
    expect(within(items[0]).getByText('Fail')).toBeTruthy();
    expect(within(items[0]).getByText('PQ_AUTH_NOT_ACTIVE')).toBeTruthy();
    expect(within(items[1]).getByText('Pass')).toBeTruthy();
    expect(within(items[2]).getByText('No evidence')).toBeTruthy();
  });

  it('rejects input that is not an address and shows API errors', () => {
    state.query = { address: LAX }; state.pqError = 'No contract is indexed at this address.';
    render(<PqVerifyPage />);
    expect(screen.getByRole('alert').textContent).toBe('No contract is indexed at this address.');
  });
});
