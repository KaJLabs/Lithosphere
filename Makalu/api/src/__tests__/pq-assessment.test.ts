import { describe, expect, it } from 'vitest';

import { assessPq, privilegedEntrypoints } from '../pq-assessment.js';
import { getVerifiedContract } from '../verified-contracts.js';

const LAX = '0x29147bebb1c49c3a54aa464137611fe708886df3';
const DGN = '0x4fd298618fbb1f58ce80c5caf2a0cd38f242be46';
const LAX_HOUSE = '0x7020ea5b44650d82bae1742a76d9495c2f5741d6';
const UNKNOWN = '0x' + '12'.repeat(20);
const now = new Date('2026-12-20T00:00:00Z');

describe('PQ assessment', () => {
  it('never labels a contract PQ-safe while its network authorizes with secp256k1', () => {
    for (const chainId of [9005, 700777, 900523, 1]) {
      for (const address of [LAX, DGN, LAX_HOUSE, UNKNOWN]) {
        const result = assessPq({ address, chainId, verifiedSource: getVerifiedContract(address, chainId), now });
        expect(result.pqSafe).toBe(false);
        expect(result.status).toBe('NOT_PQ_VERIFIED');
        expect(result.validAtDeployment).toBe(false);
        expect(result.currentlyCompliant).toBe(false);
        expect(result.reasonCodes).toContain('PQ_AUTH_NOT_ACTIVE');
        expect(result.reasonCodes).toContain('PROVENANCE_REGISTRY_NOT_ACTIVE');
      }
    }
  });

  it('credits a reproduced source and names the classical admin entry points', () => {
    const result = assessPq({ address: DGN, chainId: 9005, verifiedSource: getVerifiedContract(DGN, 9005), now });
    const byId = Object.fromEntries(result.checks.map((c) => [c.id, c]));
    expect(result.network).toBe('Lithosphere mainnet');
    expect(byId.source_reproduced.result).toBe('pass');
    expect(byId.source_reproduced.detail).toContain('lithc 0.2.0');
    expect(byId.privileged_authority).toMatchObject({ result: 'fail', reason: 'CLASSICAL_AUTHORITY' });
    expect(byId.privileged_authority.detail).toContain('freeze');
    expect(byId.privileged_authority.detail).not.toContain('mint');
    expect(byId.audit_review).toMatchObject({ result: 'missing', reason: 'AUDIT_IDENTITY_UNVERIFIED' });
    expect(result.summary).toMatch(/does not yet accept post-quantum signatures/);
    expect(result.evaluatedAt).toBe('2026-12-20T00:00:00.000Z');
  });

  it('fails an unverified contract on source and unknown privileged effects', () => {
    const result = assessPq({ address: UNKNOWN, chainId: 9005, verifiedSource: null, abi: null, now });
    expect(result.reasonCodes).toEqual(expect.arrayContaining(['SOURCE_NOT_VERIFIED', 'UNKNOWN_PRIVILEGED_EFFECT', 'EVIDENCE_MISSING']));
    expect(result.checks.every((c) => c.result !== 'pass')).toBe(true);
  });

  it('links the normative specification', () => {
    const result = assessPq({ address: LAX, chainId: 9005, verifiedSource: null, now });
    expect(result.specification.map((s) => s.url)).toContain(
      'https://github.com/KaJLabs/Lithosphere/blob/main/docs/workstreams/lithic-pq-security/remediation/PROVENANCE_AND_EXPLORER_STATE_V1.md',
    );
  });
});

describe('privilegedEntrypoints', () => {
  it('finds admin controls but not user calls or views', () => {
    const abi = ['transfer', 'approve', 'burn', 'settle', 'withdraw', 'setFee', 'set_admin', 'pause', 'paused', 'admin', 'transferOwnership', 'mint']
      .map((name) => ({ type: 'function', name }));
    abi.push({ type: 'function', name: 'setLimit', stateMutability: 'view' } as never);
    abi.push({ type: 'event', name: 'Paused' });
    expect(privilegedEntrypoints(abi)).toEqual(['mint', 'pause', 'setFee', 'set_admin', 'transferOwnership']);
    expect(privilegedEntrypoints(null)).toEqual([]);
  });
});
