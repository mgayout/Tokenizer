# Tokenizer

Tokenizer is an educational Ethereum project developed for the 42 curriculum.

It implements an ERC-20 token using Solidity and OpenZeppelin, with a multisignature wallet as an additional feature. The wallet requires approval from multiple distinct owners before transferring tokens it holds.

## Why Ethereum?

Ethereum was chosen because it supports programmable smart contracts, the widely adopted ERC-20 fungible-token standard, and mature Solidity tooling. Its Sepolia testnet allows the contracts to be deployed and demonstrated publicly using test ETH rather than real funds. The trade-off is that on-chain transactions require gas and the contracts must be treated as security-sensitive code.

For the reasoning behind the token design, tooling, supply and multisignature architecture, see [Technical Choices](documentation/technical-choices.md).

## Technology

- Ethereum and Sepolia testnet
- Solidity 0.8.39
- OpenZeppelin ERC-20 and SafeERC20
- Hardhat 3
- TypeScript and Ethers.js

## Project Structure

- `code/`: Solidity smart contracts.
- `test/`: automated contract tests.
- `deployment/`: deployment and interaction scripts.
- `documentation/`: configuration, deployment, design and technical decisions.
- `Makefile`: commands for installation, testing and deployment.

## Quick Start

Requirements: Node.js compatible with Hardhat 3, npm, Git and GNU Make.

```bash
cd Tokenizer
make install
make compile
make test
```

The project includes 14 automated tests: 3 for the ERC-20 token and 11 for the multisignature wallet.

## Local Demonstration

No external wallet, RPC provider or private key is required.

In terminal 1:

```bash
make node
```

Keep this terminal running. In terminal 2:

```bash
make local-multisig
make local-transfer
```

`make local-multisig` deploys a fresh token and a 2-of-3 multisignature wallet, funds it with 1,000 tokens, and records their addresses in `deployment/addresses.local.json`. `make local-transfer` proposes a transfer of 100 tokens, confirms it with one owner, checks that execution is blocked, obtains a second confirmation, executes the transfer, and verifies the balances (900 tokens remaining in the wallet and 100 received).

No manual contract address configuration is required. Restarting the local node resets its state, so deploy again before repeating the demonstration.

## Sepolia Testnet

Public testnet deployment requires a Sepolia RPC endpoint, a funded test-only account, three distinct multisig owners, and the relevant `.env` values. The scripts record new contract addresses in `deployment/addresses.sepolia.json`, which is excluded from Git. Sepolia transactions consume test ETH.

The updated Sepolia scripts pass TypeScript validation, but the complete refactored workflow has not yet been tested end-to-end. Review configuration, network and amounts before sending transactions.

## Documentation

- [Technical choices](documentation/technical-choices.md)
- [Environment variables](documentation/environment-variables.md)
- [Deployment and interaction](documentation/deployment.md)
- [Multisignature design](documentation/multisig.md)
- [Public deployment record](documentation/public-deployment.md)

## Security

- Never commit `.env`, private keys, recovery phrases or API credentials.
- Never use publicly known Hardhat development keys on public networks.
- Generated deployment address files are excluded from Git.
- This is an educational implementation and has not been independently audited for production custody.