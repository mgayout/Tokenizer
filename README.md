# Tokenizer

Tokenizer is an educational Ethereum project featuring an ERC-20 token and a multisignature wallet bonus. The wallet requires approvals from distinct owners before transferring tokens it holds.

## Project layout

- `code/Token42.sol`: ERC-20 implementation using OpenZeppelin.
- `code/MultiSigWallet.sol`: proposal, approval, revocation and execution logic.
- `test/`: automated token and multisig tests.
- `deployment/`: scripts for local and Sepolia deployments and interactions.
- `documentation/`: focused guides listed below.

## Quick start (local, no wallet required)

Requirements: Node.js compatible with Hardhat 3, npm and Git.

```bash
git clone <YOUR_REPOSITORY_URL>
cd Tokenizer
npm ci
npx hardhat compile
npx hardhat test
```

The last recorded run passed 14 tests (3 ERC-20, 11 multisig). Re-run them on your own checkout.

To demonstrate a persistent local blockchain, start a node in one terminal:

```bash
npx hardhat node
```

In another terminal:

```bash
npx hardhat run deployment/deploy-multisig.ts --network localhost
```

Then configure the interaction script with the **addresses printed by this deployment** and run:

```bash
npx hardhat run deployment/transfer-multisig.ts --network localhost
```

Local chain state is reset when the node restarts.

## Public testnet

A public Sepolia deployment is **optional for local tests** and requires the evaluator's own RPC endpoint, funded testnet account and wallet addresses. It consumes Sepolia test ETH.

1. Follow [Environment configuration](documentation/environment-variables.md) to create `.env` and obtain the necessary values.
2. Follow [Deployment guide](documentation/deployment.md) to deploy your own token and multisig and to interact with them.
3. Read [Multisig design](documentation/multisig.md) for the contract workflow and security limitations.

**Do not run testnet scripts before checking them for hard-coded historical addresses, amounts or proposal IDs.** The documentation is generic; the scripts must also be refactored to use each evaluator's own configuration.

## Security

- Never commit `.env`, private keys, recovery phrases or API credentials.
- Never use publicly known Hardhat development private keys on a public network.
- The implementation is for education and has **not been audited** for production custody.