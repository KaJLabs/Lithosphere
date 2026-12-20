/**
 * Post-quantum (PQ) security assessment for a contract, following the explorer
 * rules in KaJLabs/Lithosphere docs/workstreams/lithic-pq-security/remediation/
 * PROVENANCE_AND_EXPLORER_STATE_V1.md and AUTHORIZATION_AND_LITHIC_EFFECT_MODEL_V1.md.
 *
 * The "PQ-Safe" label is the spec's POST_QUANTUM_AUTH_VERIFIED status. It needs every
 * gate below to pass: the network must accept ML-DSA authorization, the source must
 * be reproduced, every privileged effect must be dominated by a post-quantum policy
 * (proved by a compiler manifest), and the build, audit, deployment and transparency
 * evidence must verify against a consensus provenance registry. Missing or
 * unverifiable evidence fails closed. The status is informational and grants no
 * protocol capability.
 */
import type { VerifiedSource } from './verified-contracts.js';

export type PqCheckResult = 'pass' | 'fail' | 'missing';

export interface PqCheck {
  id: string;
  title: string;
  result: PqCheckResult;
  /** Exact reason code when the check does not pass. */
  reason?: string;
  detail: string;
}

export type PqStatus = 'POST_QUANTUM_AUTH_VERIFIED' | 'NOT_PQ_VERIFIED';

export interface PqAssessment {
  address: string;
  chainId: number;
  network: string;
  status: PqStatus;
  pqSafe: boolean;
  validAtDeployment: boolean;
  currentlyCompliant: boolean;
  summary: string;
  reasonCodes: string[];
  checks: PqCheck[];
  evaluatedAt: string;
  specification: { title: string; url: string }[];
}

interface NetworkPqProfile {
  name: string;
  /** True only once ML-DSA authorization profiles are ACTIVE in consensus. */
  pqAuthorizationActive: boolean;
  /** True only once a consensus ProvenanceRegistry trust root exists. */
  provenanceRegistryActive: boolean;
}

// Every Lithosphere network authorizes transactions with secp256k1 today. The PQ
// workstream is a Phase 0 R8 candidate, disabled and non-consensus on all of them.
const NETWORKS: Record<number, NetworkPqProfile> = {
  9005: { name: 'Lithosphere mainnet', pqAuthorizationActive: false, provenanceRegistryActive: false },
  700777: { name: 'Makalu testnet', pqAuthorizationActive: false, provenanceRegistryActive: false },
  900523: { name: 'Kamet testnet', pqAuthorizationActive: false, provenanceRegistryActive: false },
};

/**
 * Evidence packages published for a contract, keyed by chain and address. Each value
 * holds the commitments of the spec's envelopes. Empty: no contract on any
 * Lithosphere network has published PQ provenance evidence.
 */
export interface PqEvidencePackage {
  buildProvenance: string;
  compilerManifest: string;
  auditReview: string;
  deploymentAttestation: string;
  transparencyCheckpoint: string;
}
const EVIDENCE: Record<number, Record<string, PqEvidencePackage>> = {};

const SPEC_BASE = 'https://github.com/KaJLabs/Lithosphere/blob/main/docs/workstreams/lithic-pq-security/remediation';
const SPECIFICATION = [
  { title: 'Provenance and explorer state V1', url: `${SPEC_BASE}/PROVENANCE_AND_EXPLORER_STATE_V1.md` },
  { title: 'Authorization and Lithic effect model V1', url: `${SPEC_BASE}/AUTHORIZATION_AND_LITHIC_EFFECT_MODEL_V1.md` },
  { title: 'Crypto registry and profiles V1', url: `${SPEC_BASE}/CRYPTO_REGISTRY_AND_PROFILES_V1.md` },
];

/** Entry points that perform a protected effect in the spec's sense (mint, burn by an
 * authority, authority change, upgrade, pause) when named as in the standard templates. */
const PRIVILEGED = /^(mint|admin_?burn|freeze|unfreeze|pause|unpause|transfer_?admin|accept_?admin|cancel_?admin_?transfer|set_?admin|transfer_?ownership|accept_?ownership|renounce_?ownership|upgrade_?to(_?and_?call)?|grant_?role|revoke_?role|renounce_?role)$/i;
/** Setters such as setFee or set_fee. */
const SETTER = /^(set[A-Z]|set_)/;

function functionNames(abi: readonly unknown[] | null | undefined): string[] {
  if (!Array.isArray(abi)) return [];
  const names = new Set<string>();
  for (const item of abi) {
    if (!item || typeof item !== 'object') continue;
    const { type, name, stateMutability } = item as { type?: string; name?: string; stateMutability?: string };
    if (typeof name !== 'string') continue;
    if (type !== 'function' && type !== undefined) continue;
    if (stateMutability === 'view' || stateMutability === 'pure') continue;
    names.add(name);
  }
  return [...names];
}

export function privilegedEntrypoints(abi: readonly unknown[] | null | undefined): string[] {
  return functionNames(abi).filter((name) => PRIVILEGED.test(name) || SETTER.test(name)).sort();
}

export function assessPq(input: {
  address: string;
  chainId: number;
  verifiedSource: VerifiedSource | null;
  /** ABI known to the indexer (Lithic contracts publish their interface in the bytecode). */
  abi?: readonly unknown[] | null;
  now?: Date;
}): PqAssessment {
  const { address, chainId, verifiedSource } = input;
  const network = NETWORKS[chainId] ?? { name: `Chain ${chainId}`, pqAuthorizationActive: false, provenanceRegistryActive: false };
  const evidence = EVIDENCE[chainId]?.[address.toLowerCase()] ?? null;
  const checks: PqCheck[] = [];

  checks.push(network.pqAuthorizationActive
    ? { id: 'network_authorization', title: 'Network accepts post-quantum authorization', result: 'pass',
        detail: `${network.name} has ACTIVE ML-DSA authorization profiles in consensus.` }
    : { id: 'network_authorization', title: 'Network accepts post-quantum authorization', result: 'fail', reason: 'PQ_AUTH_NOT_ACTIVE',
        detail: `Every transaction on ${network.name}, including every call to this contract, is authorized by a secp256k1 ECDSA signature. The ML-DSA-65 and ML-DSA-87 profiles are specified but not active in consensus, so a large quantum computer could forge the signature behind any call.` });

  checks.push(verifiedSource
    ? { id: 'source_reproduced', title: 'Source reproduces the deployed code', result: 'pass',
        detail: `Rebuilt with ${verifiedSource.language === 'Lithic' ? verifiedSource.compiler : `solc ${verifiedSource.compiler}`} and matched to the chain on ${verifiedSource.checkedAt}.` }
    : { id: 'source_reproduced', title: 'Source reproduces the deployed code', result: 'fail', reason: 'SOURCE_NOT_VERIFIED',
        detail: 'No source has been rebuilt to this contract\'s deployed code, so its effects and authorities cannot be analysed.' });

  const abi = verifiedSource?.abi ?? input.abi ?? null;
  const privileged = privilegedEntrypoints(abi);
  if (privileged.length > 0) {
    checks.push({ id: 'privileged_authority', title: 'Privileged effects require a post-quantum policy', result: 'fail', reason: 'CLASSICAL_AUTHORITY',
      detail: `Privileged entry points (${privileged.join(', ')}) are controlled by an account or role check that authorizes with secp256k1, not by a post-quantum policy.` });
  } else {
    checks.push({ id: 'privileged_authority', title: 'Privileged effects require a post-quantum policy', result: 'missing',
      reason: abi ? 'EFFECT_ANALYSIS_UNAVAILABLE' : 'UNKNOWN_PRIVILEGED_EFFECT',
      detail: abi
        ? 'No privileged entry point was found by name, but only a compiler manifest with the complete effect and authority graphs can prove that no privileged effect exists.'
        : 'The contract interface is unknown, so privileged effects cannot be ruled out.' });
  }

  checks.push(network.provenanceRegistryActive
    ? { id: 'provenance_registry', title: 'Consensus provenance registry', result: 'pass', detail: `${network.name} has a consensus ProvenanceRegistry trust root.` }
    : { id: 'provenance_registry', title: 'Consensus provenance registry', result: 'fail', reason: 'PROVENANCE_REGISTRY_NOT_ACTIVE',
        detail: `${network.name} has no consensus ProvenanceRegistry, so no build, compiler, audit or deployment issuer can be authenticated.` });

  const evidenceChecks: [keyof PqEvidencePackage, string, string, string][] = [
    ['buildProvenance', 'build_provenance', 'Build provenance (BuildProvenanceV1)', 'reproducible build of the exact source commit'],
    ['compilerManifest', 'compiler_manifest', 'Compiler manifest (CompilerManifestV1)', 'compiler manifest proving zero classical and zero unknown privileged paths'],
    ['auditReview', 'audit_review', 'Audit signed directly by Autha (AuditReviewV1)', 'audit review signed by a registered Autha AUDITOR key with fix review passed'],
    ['deploymentAttestation', 'deployment_attestation', 'Deployment attestation (DeploymentAttestationV1)', 'attestation binding this address, creation transaction and runtime code'],
    ['transparencyCheckpoint', 'transparency_inclusion', 'Transparency log inclusion', 'inclusion of every envelope under a signed, consistent checkpoint'],
  ];
  for (const [key, id, title, what] of evidenceChecks) {
    if (!evidence?.[key]) {
      checks.push({ id, title, result: 'missing', reason: id === 'audit_review' ? 'AUDIT_IDENTITY_UNVERIFIED' : 'EVIDENCE_MISSING',
        detail: `No ${what} has been published for this contract.` });
    } else {
      // Envelopes carry ML-DSA AuthorizationV1 signatures; this build has no verifier for
      // them, and an unverified commitment is never treated as evidence.
      checks.push({ id, title, result: 'fail', reason: 'VERIFIER_NOT_AVAILABLE',
        detail: `Evidence commitment ${evidence[key]} is published, but this explorer cannot yet verify its ML-DSA authorization, so it is not accepted.` });
    }
  }

  const reasonCodes = [...new Set(checks.flatMap((c) => (c.result !== 'pass' && c.reason ? [c.reason] : [])))];
  const pqSafe = reasonCodes.length === 0;
  return {
    address: address.toLowerCase(),
    chainId,
    network: network.name,
    status: pqSafe ? 'POST_QUANTUM_AUTH_VERIFIED' : 'NOT_PQ_VERIFIED',
    pqSafe,
    validAtDeployment: pqSafe,
    currentlyCompliant: pqSafe,
    summary: pqSafe
      ? 'PQ-Safe: every privileged effect requires a post-quantum policy, and the build, audit, deployment and transparency evidence verified.'
      : network.pqAuthorizationActive
        ? 'Not PQ-verified: required post-quantum evidence is missing or did not verify.'
        : `Not PQ-safe: ${network.name} does not yet accept post-quantum signatures, so no contract on it can be PQ-safe.`,
    reasonCodes,
    checks,
    evaluatedAt: (input.now ?? new Date()).toISOString(),
    specification: SPECIFICATION,
  };
}
