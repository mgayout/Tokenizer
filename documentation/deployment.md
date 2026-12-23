# Deployment Guide

## Goal

Deploy an ERC-20 token and a multisignature wallet on a local Ethereum network or the Sepolia testnet using **the evaluator's own accounts and addresses**. This document intentionally contains no historical wallet addresses, contract addresses, token balances, transaction hashes or personal identifiers.

## Local deployment

```bash
npm ci
npx hardhat compile
npx hardhat test
```

In one terminal:

```bash
npx hardhat node
```

In another:

```bash
npx hardhat run deployment/deploy-multisig.ts --network localhost
```

The local multisig script deploys a fresh token, deploys a wallet with test owners, and funds it. Record the **new addresses printed by your run**. Before using `deployment/transfer-multisig.ts`, update its configuration to reference these addresses. A local node restart resets its state.

## Sepolia prerequisites

- A dedicated Ethereum test account holding enough Sepolia ETH for transaction fees.
- A Sepolia RPC endpoint with chain ID `11155111`.
- Three distinct owner addresses and a chosen confirmation threshold.
- An optional Etherscan API key if source verification is desired.

Copy `.env.example` to `.env` and fill in your own values. Never publish `.env` or any private key. Check that `SEPOLIA_RPC_URL` does not point to Ethereum mainnet (chain ID `1`).

## Public testnet deployment

1. Deploy a fresh ERC-20 token:

   ```bash
   npx hardhat run deployment/deploy.ts --network sepolia
   ```

2. Save the returned token address in `SEPOLIA_TOKEN_ADDRESS` (or the equivalent script configuration).
3. Set `MULTISIG_OWNER_1`, `_2`, `_3` to your own distinct public owner addresses and configure `MULTISIG_REQUIRED_CONFIRMATIONS`.
4. Ensure `deployment/deploy-multisig-sepolia.ts` reads these values instead of fixed sample addresses.
5. Deploy the wallet:

   ```bash
   npx hardhat run deployment/deploy-multisig-sepolia.ts --network sepolia
   ```

6. Save the returned address as `SEPOLIA_MULTISIG_ADDRESS`.

These steps submit transactions and consume Sepolia ETH. Do not repeat deployments unnecessarily.

## Funding and multisig execution

After verifying your addresses, fund the wallet with your own token using `deployment/fund-multisig-sepolia.ts`. The proposal script creates a new proposal and the first owner confirms it. Another owner confirms separately with their own wallet. Only then can an authorized owner execute it.

**Check before every write:** token address, multisig address, recipient, token amount, proposal ID, current confirmation count and execution state. Existing demonstration scripts may contain fixed addresses or proposal IDs and must be made configurable before general reuse.

## Source verification

To verify a contract, submit its exact original source and compilation settings. For the multisig, the constructor requires:

1. Token contract address
2. Array of owner addresses
3. Required confirmation count

For Hardhat 3, a constructor-arguments module can be supplied with `--constructor-args-path`. Generate one for **your own deployment**; do not use another user's historical constructor values.

## Security

Only use testnet accounts and test ETH. Never use publicly known local Hardhat private keys on Sepolia. Keep `.env` ignored by Git. Verification of source code does not constitute a security audit.