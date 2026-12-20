import { afterEach, describe, expect, it } from 'vitest';
import { Interface, keccak256, toUtf8Bytes, type Fragment } from 'ethers';
import {
  decodeVerifiedLog,
  decodeVerifiedMethod,
  getVerifiedContract,
  humanizeMethod,
} from '../verified-contracts.js';
import { decodeMethodName } from '../routes.js';

const LAX_HOUSE = '0x7020eA5b44650D82BAE1742a76d9495C2f5741D6';
const LITHO_HOUSE = '0x12cC0Bda9e8a28cead41E759E89CEfE5aaB99365';
const PROMO = '0xBE02Ee6866847e433577bD9995774E117572CC87';
// LAX is a Lithic contract: verified, but called through the LithoVM gateway, so
// the Solidity decoders must never apply to it.
const OTHER = '0x29147bEbb1C49C3a54aA464137611FE708886df3';
const UNREGISTERED = '0x' + '12'.repeat(20);
const DGN = '0x4fd298618fbb1f58ce80c5caf2a0cd38f242be46';

// Constructor arguments measured from the deployment transactions on 2026-12-14
// (deployment input minus the rebuilt initcode).
const MEASURED_ARGS: Record<string, string> = {
  [LAX_HOUSE]: '0x0000000000000000000000006e919ba2ea21d85b22888058b991642e7072e7530000000000000000000000000e07f450e52e27faafb61389647f03c7b496c070000000000000000000000000488359244bfd806660ea5e25a574eb1e965ed09c00000000000000000000000029147bebb1c49c3a54aa464137611fe708886df30557ec32c2ad488e4d4f6008f89a346f18492092ccc0d594610de2732c8b808f07e1d1d335df83fa98462005690372c643340060d205306a9aa8106b6bd0b382297d3a4f9749b33eb2d904c9d9ebf17224150ddd7abd7567a9bec6c74480ee0b0095685ae3a85ba243747b1b2f426049010f6b73a0cf1d389351d5aaaa1047f6000000000000000000000000000000000000000000000000000000000000000a00000000000000000000000000000000000000000000000000000000000000640000000000000000000000000000000000000000000000008ac7230489e8000000000000000000000000000000000000000000000000003635c9adc5dea00000000000000000000000000000000000000000000000000000016345785d8a00000000000000000000000000000000000000000000000000000de0b6b3a76400000000000000000000000000000000000000000000000000056bc75e2d6310000000000000000000000000000000000000000000000000021e19e0c9bab2400000000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000ad78ebc5ac62000000000000000000000000000000000000000000000000000000de0b6b3a764000000000000000000000000000000000000000000000000006c6b935b8bbd400000',
  [LITHO_HOUSE]: '0x0000000000000000000000006e919ba2ea21d85b22888058b991642e7072e7530000000000000000000000000e07f450e52e27faafb61389647f03c7b496c070000000000000000000000000488359244bfd806660ea5e25a574eb1e965ed09c00000000000000000000000000000000000000000000000000000000000000000557ec32c2ad488e4d4f6008f89a346f18492092ccc0d594610de2732c8b808f07e1d1d335df83fa98462005690372c643340060d205306a9aa8106b6bd0b382297d3a4f9749b33eb2d904c9d9ebf17224150ddd7abd7567a9bec6c74480ee0b0095685ae3a85ba243747b1b2f426049010f6b73a0cf1d389351d5aaaa1047f6000000000000000000000000000000000000000000000000000000000000000a00000000000000000000000000000000000000000000000000000000000000640000000000000000000000000000000000000000000000000de0b6b3a76400000000000000000000000000000000000000000000000000056bc75e2d63100000000000000000000000000000000000000000000000000000002386f26fc10000000000000000000000000000000000000000000000000000016345785d8a00000000000000000000000000000000000000000000000000008ac7230489e8000000000000000000000000000000000000000000000000003635c9adc5dea000000000000000000000000000000000000000000000000000000000000000000064000000000000000000000000000000000000000000000001158e460913d00000000000000000000000000000000000000000000000000000016345785d8a000000000000000000000000000000000000000000000000000ad78ebc5ac6200000',
  [PROMO]: '0x0000000000000000000000006e919ba2ea21d85b22888058b991642e7072e7530000000000000000000000007020ea5b44650d82bae1742a76d9495c2f5741d60000000000000000000000002f850fa406c3a64994965075ce22a108cac9a8630000000000000000000000000e07f450e52e27faafb61389647f03c7b496c070000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000003e8',
};

// A real log from LAX House transaction 0x8d20e719…8ba5 (block 16,593,797).
const HOUSE_LOG = {
  topics: [
    '0x0947841ff401a391cab5772901eb3c20e8ae1361f641257c8c556d9ac0ad41c4',
    '0x0000000000000000000000000000000000000000000000000000000000000008',
    '0x0000000000000000000000008fdbee6b479dcae4627b71d9b053fca996836aaf',
    '0x0000000000000000000000008fdbee6b479dcae4627b71d9b053fca996836aaf',
  ],
  data: '0x000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001f5d2206a8620000000000000000000000000000000000000000000000000000000000000000000100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000003e19aee438eb0000',
};

const originalChainId = process.env.LITHO_CHAIN_ID;
afterEach(() => { process.env.LITHO_CHAIN_ID = originalChainId; });

describe('verified contract registry', () => {
  it('knows the three Degens contracts on mainnet only', () => {
    expect(getVerifiedContract(LAX_HOUSE, 9005)?.name).toBe('Degens Casino: LAX House');
    expect(getVerifiedContract(LITHO_HOUSE.toLowerCase(), 9005)?.name).toBe('Degens Casino: LITHO House');
    expect(getVerifiedContract(PROMO, 9005)?.contractName).toBe('DegensPromo');
    expect(getVerifiedContract(LAX_HOUSE, 700777)).toBeNull();
    expect(getVerifiedContract(UNREGISTERED, 9005)).toBeNull();
    expect(getVerifiedContract('litho1wqsw5k6yv5xc9whpws48dk2ftsh4wswkfp35pp', 9005)).toBeNull();
    expect(getVerifiedContract(null, 9005)).toBeNull();
  });

  it('stores exactly the constructor arguments measured on chain', () => {
    for (const [address, args] of Object.entries(MEASURED_ARGS)) {
      const entry = getVerifiedContract(address, 9005);
      expect(entry?.language === 'Solidity' ? entry.constructorArgs : null).toBe(args);
    }
  });

  it('carries the ABI with the selectors submitted for the Degens contracts', () => {
    const house = new Interface(getVerifiedContract(LAX_HOUSE, 9005)!.abi as Fragment[]);
    const promo = new Interface(getVerifiedContract(PROMO, 9005)!.abi as Fragment[]);
    let functions = 0; let events = 0; let errors = 0;
    const seen = new Set<string>();
    for (const i of [house, promo]) {
      i.forEachFunction((f) => { if (!seen.has(f.selector)) { seen.add(f.selector); functions++; } });
      i.forEachEvent((e) => { if (!seen.has(e.topicHash)) { seen.add(e.topicHash); events++; } });
      i.forEachError((e) => { if (!seen.has(e.selector)) { seen.add(e.selector); errors++; } });
    }
    expect({ functions, events, errors }).toEqual({ functions: 64, events: 23, errors: 60 });
  });
});

describe('verified Lithic contracts', () => {
  it('registers LAX and DGN on mainnet only', () => {
    expect(getVerifiedContract(OTHER, 9005)).toMatchObject({ language: 'Lithic', contractName: 'LithosphereAlgorithmic' });
    expect(getVerifiedContract(DGN.toUpperCase().replace('0X', '0x'), 9005)).toMatchObject({ language: 'Lithic', contractName: 'Degens' });
    expect(getVerifiedContract(OTHER, 700777)).toBeNull();
    expect(getVerifiedContract(DGN, 900523)).toBeNull();
  });

  it('embeds the exact source bytes that lithc rebuilt to the deployed code hash', () => {
    // Deployed code hashes recorded by the LithoVM gateway (LAX block 14,961,748; DGN block 16,878,521).
    const expected: Record<string, string> = {
      [OTHER]: '0xbf8236de51fb4c9595e95882ac2951d526e7ad20c53a59ca349288169e71c42c',
      [DGN]: '0xbdbd81c978009fe3004a967cb74d3dc2e792a92d0b2812b0f3dbea80d476fb7c',
    };
    for (const [address, codeHash] of Object.entries(expected)) {
      const entry = getVerifiedContract(address, 9005);
      if (entry?.language !== 'Lithic') throw new Error('expected a Lithic entry');
      expect(entry.codeHash).toBe(codeHash);
      expect(keccak256(toUtf8Bytes(entry.sourceCode))).toBe(entry.sourceHash);
      expect(entry.sourceCode).not.toContain('\r');
      expect(entry.compiler).toBe('lithc 0.2.0');
      expect(entry.compilerSource.commit).toMatch(/^[0-9a-f]{40}$/);
      expect(entry.derivedFrom.changes.length).toBeGreaterThan(0);
    }
  });

  it('keeps DGN fixed-supply and LAX mintable by its admin, as deployed', () => {
    const fns = (address: string) => (getVerifiedContract(address, 9005)!.abi as { type: string; name: string }[])
      .filter((i) => i.type === 'function').map((i) => i.name);
    expect(fns(OTHER)).toContain('mint');
    expect(fns(DGN)).not.toContain('mint');
    expect(fns(DGN)).toContain('max_supply');
  });

  it('never decodes Lithic calls or logs with the Solidity decoders', () => {
    expect(decodeVerifiedMethod(DGN, '0xa9059cbb0000', 9005)).toBeUndefined();
    expect(decodeVerifiedLog(DGN, HOUSE_LOG.topics, HOUSE_LOG.data, 9005)).toBeNull();
  });
});

describe('humanizeMethod', () => {
  it('matches the explorer label style', () => {
    expect(humanizeMethod('placeBet')).toBe('Place Bet');
    expect(humanizeMethod('transferOwnership')).toBe('Transfer Ownership');
    expect(humanizeMethod('BIND_DELAY')).toBe('BIND_DELAY');
    expect(humanizeMethod('setLPAddress')).toBe('Set LP Address');
  });
});

describe('method names', () => {
  it('decodes calls to a verified contract with its own ABI', () => {
    expect(decodeVerifiedMethod(LAX_HOUSE, '0x14c3526e0000', 9005)).toBeTypeOf('string');
    expect(decodeVerifiedMethod(LAX_HOUSE, '0x14c3526e0000', 9005)).not.toMatch(/^0x/);
  });

  it('never applies the ABI to another address or chain', () => {
    expect(decodeVerifiedMethod(OTHER, '0x14c3526e0000', 9005)).toBeUndefined();
    expect(decodeVerifiedMethod(LAX_HOUSE, '0x14c3526e0000', 700777)).toBeUndefined();
    expect(decodeVerifiedMethod(LAX_HOUSE, '0xdeadbeef', 9005)).toBeUndefined();
  });

  it('decodeMethodName prefers the verified ABI and keeps the generic table otherwise', () => {
    process.env.LITHO_CHAIN_ID = '9005';
    expect(decodeMethodName('0x14c3526e00', LAX_HOUSE)).not.toMatch(/^0x/);
    expect(decodeMethodName('0x14c3526e00', OTHER)).toBe('0x14c3526e');
    expect(decodeMethodName('0xa9059cbb00', OTHER)).toBe('Transfer');
    expect(decodeMethodName('0xa9059cbb00')).toBe('Transfer');
    process.env.LITHO_CHAIN_ID = '700777';
    expect(decodeMethodName('0x14c3526e00', LAX_HOUSE)).toBe('0x14c3526e');
  });
});

describe('decodeVerifiedLog', () => {
  it('decodes a real LAX House event with named arguments', () => {
    const decoded = decodeVerifiedLog(LAX_HOUSE, HOUSE_LOG.topics, HOUSE_LOG.data, 9005);
    expect(decoded).not.toBeNull();
    expect(decoded!.signature).toMatch(/^[A-Za-z]+\(/);
    expect(decoded!.args.length).toBeGreaterThanOrEqual(3);
    const indexed = decoded!.args.filter((a) => a.indexed);
    expect(indexed.map((a) => String(a.value).toLowerCase())).toEqual([
      '8',
      '0x8fdbee6b479dcae4627b71d9b053fca996836aaf',
      '0x8fdbee6b479dcae4627b71d9b053fca996836aaf',
    ]);
    for (const arg of decoded!.args) expect(typeof arg.value).not.toBe('bigint');
    expect(() => JSON.stringify(decoded)).not.toThrow();
  });

  it('returns null for other emitters, other chains and unknown topics', () => {
    expect(decodeVerifiedLog(OTHER, HOUSE_LOG.topics, HOUSE_LOG.data, 9005)).toBeNull();
    expect(decodeVerifiedLog(LAX_HOUSE, HOUSE_LOG.topics, HOUSE_LOG.data, 700777)).toBeNull();
    expect(decodeVerifiedLog(LAX_HOUSE, ['0x' + '11'.repeat(32)], '0x', 9005)).toBeNull();
    expect(decodeVerifiedLog(LAX_HOUSE, [], '0x', 9005)).toBeNull();
  });
});
