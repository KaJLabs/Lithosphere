// ABI emitted by lithc 0.2.0 for LithosphereAlgorithmic.
const abi = [
  {
    "inputs": [
      {
        "name": "from",
        "type": "address"
      },
      {
        "name": "to",
        "type": "address"
      },
      {
        "name": "amount",
        "type": "u256"
      }
    ],
    "name": "Transfer",
    "type": "event"
  },
  {
    "inputs": [
      {
        "name": "owner",
        "type": "address"
      },
      {
        "name": "spender",
        "type": "address"
      },
      {
        "name": "amount",
        "type": "u256"
      }
    ],
    "name": "Approval",
    "type": "event"
  },
  {
    "inputs": [
      {
        "name": "current",
        "type": "address"
      },
      {
        "name": "pending",
        "type": "address"
      }
    ],
    "name": "AdminTransferStarted",
    "type": "event"
  },
  {
    "inputs": [
      {
        "name": "current",
        "type": "address"
      },
      {
        "name": "pending",
        "type": "address"
      }
    ],
    "name": "AdminTransferCancelled",
    "type": "event"
  },
  {
    "inputs": [
      {
        "name": "previous",
        "type": "address"
      },
      {
        "name": "next",
        "type": "address"
      }
    ],
    "name": "AdminTransferred",
    "type": "event"
  },
  {
    "inputs": [
      {
        "name": "account",
        "type": "address"
      }
    ],
    "name": "Paused",
    "type": "event"
  },
  {
    "inputs": [
      {
        "name": "account",
        "type": "address"
      }
    ],
    "name": "Unpaused",
    "type": "event"
  },
  {
    "inputs": [
      {
        "name": "account",
        "type": "address"
      }
    ],
    "name": "Frozen",
    "type": "event"
  },
  {
    "inputs": [
      {
        "name": "account",
        "type": "address"
      }
    ],
    "name": "Unfrozen",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "name",
    "outputs": [
      {
        "type": "string"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [],
    "name": "symbol",
    "outputs": [
      {
        "type": "string"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [],
    "name": "decimals",
    "outputs": [
      {
        "type": "u64"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [],
    "name": "total_supply",
    "outputs": [
      {
        "type": "u256"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [
      {
        "name": "account",
        "type": "address"
      }
    ],
    "name": "balance_of",
    "outputs": [
      {
        "type": "u256"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [
      {
        "name": "owner",
        "type": "address"
      },
      {
        "name": "spender",
        "type": "address"
      }
    ],
    "name": "allowance",
    "outputs": [
      {
        "type": "u256"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [],
    "name": "admin",
    "outputs": [
      {
        "type": "address"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [],
    "name": "pending_admin",
    "outputs": [
      {
        "type": "address"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [],
    "name": "paused",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [
      {
        "name": "account",
        "type": "address"
      }
    ],
    "name": "is_frozen",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [
      {
        "name": "initial_holder",
        "type": "address"
      },
      {
        "name": "admin",
        "type": "address"
      },
      {
        "name": "name",
        "type": "string"
      },
      {
        "name": "symbol",
        "type": "string"
      }
    ],
    "name": "initialize",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [
      {
        "name": "to",
        "type": "address"
      },
      {
        "name": "amount",
        "type": "u256"
      }
    ],
    "name": "transfer",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [
      {
        "name": "spender",
        "type": "address"
      },
      {
        "name": "amount",
        "type": "u256"
      }
    ],
    "name": "approve",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [
      {
        "name": "from",
        "type": "address"
      },
      {
        "name": "to",
        "type": "address"
      },
      {
        "name": "amount",
        "type": "u256"
      }
    ],
    "name": "transfer_from",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [
      {
        "name": "amount",
        "type": "u256"
      }
    ],
    "name": "burn",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [
      {
        "name": "to",
        "type": "address"
      },
      {
        "name": "amount",
        "type": "u256"
      }
    ],
    "name": "mint",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [
      {
        "name": "from",
        "type": "address"
      },
      {
        "name": "amount",
        "type": "u256"
      }
    ],
    "name": "admin_burn",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [
      {
        "name": "account",
        "type": "address"
      }
    ],
    "name": "freeze",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [
      {
        "name": "account",
        "type": "address"
      }
    ],
    "name": "unfreeze",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [],
    "name": "pause",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [],
    "name": "unpause",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [
      {
        "name": "next",
        "type": "address"
      }
    ],
    "name": "transfer_admin",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [],
    "name": "cancel_admin_transfer",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  },
  {
    "inputs": [],
    "name": "accept_admin",
    "outputs": [
      {
        "type": "bool"
      }
    ],
    "type": "function"
  }
] as const;
export default abi;
