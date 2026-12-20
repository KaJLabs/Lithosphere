/* eslint-disable */
/**
 * GENERATED FILE — DO NOT EDIT.
 *
 * Regenerate via:  pnpm --filter @lithosphere/sdk codegen:openapi
 * Source of truth: docs/api-reference/openapi.yaml
 *
 * Drift-gated in CI: `openapi-codegen-check` runs the codegen and fails
 * on `git diff --exit-code`. If you see a diff locally, commit it.
 */
export type paths = {
    "/address/{address}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Address overview — balance, nonce, type (EOA/contract). */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description Hex (0x…) or bech32 (`litho1…`) address. Server lowercases hex inputs. */
                    address: components["parameters"]["AddressPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Address summary. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/address/{address}/token-transfers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Token transfers involving an address. */
        get: {
            parameters: {
                query?: {
                    /** @description Page size. Capped server-side at 100. */
                    limit?: components["parameters"]["LimitQuery"];
                    /** @description Skip the first N results. */
                    offset?: components["parameters"]["OffsetQuery"];
                };
                header?: never;
                path: {
                    /** @description Hex (0x…) or bech32 (`litho1…`) address. Server lowercases hex inputs. */
                    address: components["parameters"]["AddressPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Paginated transfer list. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/address/{address}/tokens": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** LEP100 token balances held by an address. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description Hex (0x…) or bech32 (`litho1…`) address. Server lowercases hex inputs. */
                    address: components["parameters"]["AddressPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Per-token balance list. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/address/{address}/txs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Transactions involving an address. */
        get: {
            parameters: {
                query?: {
                    /** @description Page size. Capped server-side at 100. */
                    limit?: components["parameters"]["LimitQuery"];
                    /** @description Skip the first N results. */
                    offset?: components["parameters"]["OffsetQuery"];
                };
                header?: never;
                path: {
                    /** @description Hex (0x…) or bech32 (`litho1…`) address. Server lowercases hex inputs. */
                    address: components["parameters"]["AddressPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Paginated tx list. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Validate the Bearer session token and return the verified identity. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Verified identity ({ ok, address, chainId, expiresAt }). */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description Missing */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/nonce": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Issue a one-time SIWE nonce for an address (returned as plain text). */
        get: {
            parameters: {
                query: {
                    address: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Plain-text nonce. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "text/plain": string;
                    };
                };
                /** @description Invalid address. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Verify a signed SIWE message and issue a session token. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        address: string;
                        message: string;
                        signature: string;
                    };
                };
            };
            responses: {
                /** @description Session issued. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description Missing or invalid fields. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Bad signature or invalid/expired nonce. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/blocks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List indexed blocks (newest first). */
        get: {
            parameters: {
                query?: {
                    /** @description Page size. Capped server-side at 100. */
                    limit?: components["parameters"]["LimitQuery"];
                    /** @description Skip the first N results. */
                    offset?: components["parameters"]["OffsetQuery"];
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Paginated block list. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/blocks/{height}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a block by height. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    height: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Block detail with tx summary. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description Block not indexed. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bridge/chains": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Supported chains + bridge addresses (proxied from the bridge API). */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Supported chains. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bridge/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Static bridge config — addresses, chains, and Route-1 token pairs. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Bridge configuration. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bridge/signatures/{txHash}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Collected validator signatures for a bridge transfer. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    txHash: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Signature list. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description Invalid bridge transaction hash. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bridge/status/{txHash}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Bridge transfer status for an internal bridge tx hash. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    txHash: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Transfer status. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description Invalid bridge transaction hash. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bridge/transactions/{address}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Bridge transfer history for an address. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description Hex (0x…) or bech32 (`litho1…`) address. Server lowercases hex inputs. */
                    address: components["parameters"]["AddressPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Transfer history. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description Invalid wallet address. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Public chain configuration (chain-id, denom, RPC URLs). */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Frontend bootstrap config. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/contracts/{address}/pq": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Post-quantum (PQ) security assessment of a contract.
         * @description Evaluates the PQ-Safe claim against every gate of the Lithic PQ provenance specification and fails closed. `pqSafe` is true only when every check passes.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description LEP100 token contract address (hex). */
                    address: components["parameters"]["TokenAddressPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Assessment with per-check results and reason codes. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description Not a contract address. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description No contract indexed at this address. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/debug": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Indexer status — head height, lag, last-poll-error. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Operational debug snapshot. Not authenticated; values are coarse. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/faucet/claim": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Request a testnet LITHO drip for an address. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description Recipient (hex or bech32). */
                        address: string;
                        /** @description hCaptcha token if enabled. */
                        captcha?: string;
                    };
                };
            };
            responses: {
                /** @description Drip submitted. Response includes tx hash. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Validation error (bad address */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Cooldown active for this address / IP. */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/faucet/info": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Faucet drip amount, cooldown window, captcha provider. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Faucet policy snapshot. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/litho/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Demo router root — lists demo endpoints. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Demo router descriptor. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/litho/balance/{address}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Stub balance endpoint (returns 0; placeholder for SDK examples). */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description Hex (0x…) or bech32 (`litho1…`) address. Server lowercases hex inputs. */
                    address: components["parameters"]["AddressPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Address + placeholder balance. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/litho/transfer": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Stub transfer endpoint (returns a static demo hash; no signing). */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": components["schemas"]["JsonObject"];
                };
            };
            responses: {
                /** @description Demo response with a sentinel tx hash. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/market-summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * LITHO market quote, native supply, bonded voting power and recent transaction rate.
         * @description Market prices are decimal strings. Supply and bondedTokens are raw ulitho strings (18 decimals); transactionsPerSecond is a decimal string over the last 60 seconds. Missing or stale provider data is null, never a synthetic live quote. Market cap based on total supply is a total-supply valuation, not circulating market cap.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Market and chain metrics with independent unavailable states. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description Market summary temporarily unavailable. */
                503: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/nfts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List indexed NFT (LEP100-6) collections with item / holder / transfer counts. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description NFT collection array. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/nfts/transfers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Recent NFT transfers across all collections. */
        get: {
            parameters: {
                query?: {
                    /** @description Page size. Capped server-side at 100. */
                    limit?: components["parameters"]["LimitQuery"];
                    /** @description Skip the first N results. */
                    offset?: components["parameters"]["OffsetQuery"];
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Paginated NFT transfer list. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/price": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** LITHO traded or market price from Ignite DEX, with a fresh Magma reference fallback (cached). */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Nullable price with quote currency, source, kind, timestamp, and optional 24-hour change. Testnet retains its fixed simulation price. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/quantt/insights": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Fetch a QUANTTS market snapshot through the server-side partner adapter. */
        get: {
            parameters: {
                query: {
                    symbol: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Provider response wrapped with provider and normalized symbol metadata. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description Invalid asset symbol. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Quantt is not configured. */
                503: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/quantt/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Report whether the Quantt adapter has approved server configuration. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Configuration status and public portal links; never includes credentials. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/stats/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Chain summary — height, txs, validators, last-block-time. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Headline metrics. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tokens": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List indexed LEP100 tokens. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Token registry. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tokens/{address}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Token metadata + supply. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description LEP100 token contract address (hex). */
                    address: components["parameters"]["TokenAddressPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Token detail. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description Token not indexed. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tokens/{address}/holders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Largest holders of a token. */
        get: {
            parameters: {
                query?: {
                    /** @description Page size. Capped server-side at 100. */
                    limit?: components["parameters"]["LimitQuery"];
                    /** @description Skip the first N results. */
                    offset?: components["parameters"]["OffsetQuery"];
                };
                header?: never;
                path: {
                    /** @description LEP100 token contract address (hex). */
                    address: components["parameters"]["TokenAddressPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Holder leaderboard (paged). */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tokens/{address}/icon": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Redirect to the token's artwork (pinned first-party art, else the Degens registry). */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description LEP100 token contract address (hex). */
                    address: components["parameters"]["TokenAddressPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Redirect to the icon image. */
                302: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description No icon for this token. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tokens/{address}/roles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** LEP100 role grants for a token (admin / minter / burner). */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description LEP100 token contract address (hex). */
                    address: components["parameters"]["TokenAddressPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Role assignment list. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tokens/{address}/transfers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Recent transfers of a token. */
        get: {
            parameters: {
                query?: {
                    /** @description Page size. Capped server-side at 100. */
                    limit?: components["parameters"]["LimitQuery"];
                    /** @description Skip the first N results. */
                    offset?: components["parameters"]["OffsetQuery"];
                };
                header?: never;
                path: {
                    /** @description LEP100 token contract address (hex). */
                    address: components["parameters"]["TokenAddressPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Paginated transfer list. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/tokens/{address}/verify-deployer": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Record that the signed-in Thanos account is the token's recorded deployer. */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description LEP100 token contract address (hex). */
                    address: components["parameters"]["TokenAddressPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Deployer verified. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description Invalid token contract address. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Sign-in with the deployer wallet on this network is required. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description The signed-in account is not the recorded deployer. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/top-assets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Home-page asset ranking — LITHO, pinned first-party assets, the LEP100 with the most holders, then the newest Degens launch on this chain. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Ranked tokens; each carries rankReason (native, featured, most-holders or latest-degens-launch). */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/txs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List indexed transactions (newest first). */
        get: {
            parameters: {
                query?: {
                    /** @description Page size. Capped server-side at 100. */
                    limit?: components["parameters"]["LimitQuery"];
                    /** @description Skip the first N results. */
                    offset?: components["parameters"]["OffsetQuery"];
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Paginated transaction list. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/txs/{hash}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a transaction by hash (Cosmos or EVM). */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description Transaction hash (0x-prefixed 32-byte EVM hash or 64-char Cosmos hash). */
                    hash: components["parameters"]["TxHashPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Transaction detail. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Not found in DB or on-chain. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/txs/{hash}/inclusions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every block that included this transaction hash, newest first. */
        get: {
            parameters: {
                query?: {
                    /** @description Page size. Capped server-side at 100. */
                    limit?: components["parameters"]["LimitQuery"];
                    /** @description Skip the first N results. */
                    offset?: components["parameters"]["OffsetQuery"];
                };
                header?: never;
                path: {
                    /** @description Transaction hash (0x-prefixed 32-byte EVM hash or 64-char Cosmos hash). */
                    hash: components["parameters"]["TxHashPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Inclusion list. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description Invalid transaction hash. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Inclusion history is not enabled on this deployment. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/txs/{hash}/logs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** EVM logs emitted by a transaction. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description Transaction hash (0x-prefixed 32-byte EVM hash or 64-char Cosmos hash). */
                    hash: components["parameters"]["TxHashPath"];
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Ordered log array. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/validators": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Active and inactive validator set. */
        get: {
            parameters: {
                query?: {
                    /** @description Set to 1 to include signing-window uptime and missed-block metrics. */
                    metrics?: "1";
                    search?: string;
                    sort?: "tokens" | "uptime" | "commission" | "missed";
                    status?: "active" | "inactive";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Validator metadata array. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/validators/{operatorAddress}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Validator metadata and staking details for an operator address. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    operatorAddress: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Validator detail. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description Validator not found. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/validators/{operatorAddress}/avatar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Redirect to the validator profile image associated with its Keybase identity. */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    operatorAddress: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Validator profile image found. */
                302: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description Validator has no resolvable profile image. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
};
export type webhooks = Record<string, never>;
export type components = {
    schemas: {
        JsonObject: {
            [key: string]: unknown;
        };
        Pagination: {
            limit?: number;
            offset?: number;
            total?: number;
        };
    };
    responses: never;
    parameters: {
        /** @description Hex (0x…) or bech32 (`litho1…`) address. Server lowercases hex inputs. */
        AddressPath: string;
        /** @description Page size. Capped server-side at 100. */
        LimitQuery: number;
        /** @description Skip the first N results. */
        OffsetQuery: number;
        /** @description LEP100 token contract address (hex). */
        TokenAddressPath: string;
        /** @description Transaction hash (0x-prefixed 32-byte EVM hash or 64-char Cosmos hash). */
        TxHashPath: string;
    };
    requestBodies: never;
    headers: never;
    pathItems: never;
};
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
