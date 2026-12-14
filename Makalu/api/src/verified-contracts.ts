/**
 * Solidity contracts whose source the Lithoscan operators have verified by hand.
 *
 * There is no public source-submission flow yet. An entry is added only after
 * an independent rebuild from the public repository matched the chain:
 *   - the deployment transaction input equals the build's initcode followed by
 *     the constructor arguments (the CBOR metadata hash pins every source file);
 *   - eth_getCode equals the build's runtime code outside its immutables.
 * Each entry records the repository commit, compiler settings and the date of
 * that check. Entries are keyed by chain and address; a matching ABI on another
 * address never decodes anything.
 */
import { Interface, type Fragment, type Result } from 'ethers';
import degensHouseAbi from './verified-contracts/degens-house.abi.js';
import degensPromoAbi from './verified-contracts/degens-promo.abi.js';

export interface VerifiedSource {
  name: string;
  contractName: string;
  sourcePath: string;
  repository: string;
  commit: string;
  sourceUrl: string;
  license: string;
  compiler: string;
  evmVersion: string;
  optimizer: { enabled: boolean; runs: number };
  viaIR: boolean;
  constructorArgs: string;
  deployTx: string;
  deployBlock: number;
  match: string;
  checkedAt: string;
  abi: readonly unknown[];
}

const DEGENS_REPO = 'https://github.com/bachal-mb/degens-casino-contracts';
const DEGENS_COMMIT = '09fc1ce3e8eee3927160aeedf40298aa10932f5a';
const DEGENS_BUILD = {
  repository: DEGENS_REPO,
  commit: DEGENS_COMMIT,
  license: 'MIT',
  compiler: 'v0.8.24+commit.e11b9ed9',
  evmVersion: 'shanghai',
  optimizer: { enabled: true, runs: 200 },
  viaIR: false,
  match: 'Creation input equals the build initcode plus constructor arguments; runtime code equals the build outside its immutables.',
  checkedAt: '2026-12-14',
} as const;

function degensHouse(name: string, deployTx: string, deployBlock: number, constructorArgs: string): VerifiedSource {
  return {
    ...DEGENS_BUILD, name, contractName: 'DegensHouse', sourcePath: 'src/DegensHouse.sol',
    sourceUrl: `${DEGENS_REPO}/blob/${DEGENS_COMMIT}/src/DegensHouse.sol`,
    constructorArgs, deployTx, deployBlock, abi: degensHouseAbi,
  };
}

const HOUSE_ARGS_COMMON_HEAD = '0x0000000000000000000000006e919ba2ea21d85b22888058b991642e7072e7530000000000000000000000000e07f450e52e27faafb61389647f03c7b496c070000000000000000000000000488359244bfd806660ea5e25a574eb1e965ed09c';
const HOUSE_DRAND_KEY = '0557ec32c2ad488e4d4f6008f89a346f18492092ccc0d594610de2732c8b808f07e1d1d335df83fa98462005690372c643340060d205306a9aa8106b6bd0b382297d3a4f9749b33eb2d904c9d9ebf17224150ddd7abd7567a9bec6c74480ee0b0095685ae3a85ba243747b1b2f426049010f6b73a0cf1d389351d5aaaa1047f6';

const REGISTRY: Record<number, Record<string, VerifiedSource>> = {
  9005: {
    '0x7020ea5b44650d82bae1742a76d9495c2f5741d6': degensHouse(
      'Degens Casino: LAX House',
      '0x4f5a142c892fec1b368c00c1aaf0ceb215bd7bd517a1dce499e6ed1d26e5ed03', 16488125,
      HOUSE_ARGS_COMMON_HEAD
        + '00000000000000000000000029147bebb1c49c3a54aa464137611fe708886df3' + HOUSE_DRAND_KEY
        + '000000000000000000000000000000000000000000000000000000000000000a00000000000000000000000000000000000000000000000000000000000000640000000000000000000000000000000000000000000000008ac7230489e8000000000000000000000000000000000000000000000000003635c9adc5dea00000000000000000000000000000000000000000000000000000016345785d8a00000000000000000000000000000000000000000000000000000de0b6b3a76400000000000000000000000000000000000000000000000000056bc75e2d6310000000000000000000000000000000000000000000000000021e19e0c9bab2400000000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000ad78ebc5ac62000000000000000000000000000000000000000000000000000000de0b6b3a764000000000000000000000000000000000000000000000000006c6b935b8bbd400000',
    ),
    '0x12cc0bda9e8a28cead41e759e89cefe5aab99365': degensHouse(
      'Degens Casino: LITHO House',
      '0xb196c85355292025865b130ad9621695dcd6e0470bd486e972b5396ca0589bc8', 16488127,
      HOUSE_ARGS_COMMON_HEAD
        + '0000000000000000000000000000000000000000000000000000000000000000' + HOUSE_DRAND_KEY
        + '000000000000000000000000000000000000000000000000000000000000000a00000000000000000000000000000000000000000000000000000000000000640000000000000000000000000000000000000000000000000de0b6b3a76400000000000000000000000000000000000000000000000000056bc75e2d63100000000000000000000000000000000000000000000000000000002386f26fc10000000000000000000000000000000000000000000000000000016345785d8a00000000000000000000000000000000000000000000000000008ac7230489e8000000000000000000000000000000000000000000000000003635c9adc5dea000000000000000000000000000000000000000000000000000000000000000000064000000000000000000000000000000000000000000000001158e460913d00000000000000000000000000000000000000000000000000000016345785d8a000000000000000000000000000000000000000000000000000ad78ebc5ac6200000',
    ),
    '0xbe02ee6866847e433577bd9995774e117572cc87': {
      ...DEGENS_BUILD,
      name: 'Degens Casino: Free Bets',
      contractName: 'DegensPromo',
      sourcePath: 'src/DegensPromo.sol',
      sourceUrl: `${DEGENS_REPO}/blob/${DEGENS_COMMIT}/src/DegensPromo.sol`,
      constructorArgs: '0x0000000000000000000000006e919ba2ea21d85b22888058b991642e7072e7530000000000000000000000007020ea5b44650d82bae1742a76d9495c2f5741d60000000000000000000000002f850fa406c3a64994965075ce22a108cac9a8630000000000000000000000000e07f450e52e27faafb61389647f03c7b496c070000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000003e8',
      deployTx: '0x632c5d3b3ab553ec29fbe8ef7f165b588e0f5f5ae34f2e49536fcdf92c1feb81',
      deployBlock: 16488132,
      abi: degensPromoAbi,
    },
  },
};

const interfaces = new Map<readonly unknown[], Interface>();
function iface(entry: VerifiedSource): Interface {
  let value = interfaces.get(entry.abi);
  if (!value) {
    value = new Interface(entry.abi as Fragment[]);
    interfaces.set(entry.abi, value);
  }
  return value;
}

export function getVerifiedContract(address: string | null | undefined, chainId: number): VerifiedSource | null {
  if (!address || !/^0x[0-9a-fA-F]{40}$/.test(address)) return null;
  return REGISTRY[chainId]?.[address.toLowerCase()] ?? null;
}

/** "placeBet" → "Place Bet", matching the explorer's other method labels. Constants stay as written. */
export function humanizeMethod(name: string): string {
  if (/^[A-Z0-9_]+$/.test(name)) return name;
  return name
    .replace(/_/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^./, (c) => c.toUpperCase());
}

/** Method name for a call to a verified contract, or undefined when the target or selector is unknown. */
export function decodeVerifiedMethod(to: string | null | undefined, inputData: string | null | undefined, chainId: number): string | undefined {
  const entry = getVerifiedContract(to, chainId);
  if (!entry || !inputData || inputData.length < 10) return undefined;
  try {
    const fn = iface(entry).getFunction(inputData.slice(0, 10).toLowerCase());
    return fn ? humanizeMethod(fn.name) : undefined;
  } catch {
    return undefined;
  }
}

export interface DecodedArg { name: string; type: string; indexed: boolean; value: unknown }
export interface DecodedLog { name: string; signature: string; args: DecodedArg[] }

function plain(value: unknown): unknown {
  if (typeof value === 'bigint') return value.toString();
  if (Array.isArray(value)) return value.map(plain);
  return value;
}

/** Event name and arguments for a log emitted by a verified contract; null when it cannot be decoded exactly. */
export function decodeVerifiedLog(address: string | null | undefined, topics: string[] | undefined, data: string | undefined, chainId: number): DecodedLog | null {
  const entry = getVerifiedContract(address, chainId);
  if (!entry || !Array.isArray(topics) || topics.length === 0) return null;
  try {
    const parsed = iface(entry).parseLog({ topics, data: data ?? '0x' });
    if (!parsed) return null;
    const args = parsed.fragment.inputs.map((input, i) => ({
      name: input.name,
      type: input.type,
      indexed: input.indexed === true,
      value: plain((parsed.args as Result)[i]),
    }));
    return { name: parsed.name, signature: parsed.signature, args };
  } catch {
    return null;
  }
}
