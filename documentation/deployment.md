# Deployment and Interaction Guide

This guide covers **how to run the project**. For obtaining and setting variables, see [Environment configuration](environment-variables.md). For contract behavior, see [Multisig design](multisig.md).

## Local network

After installing dependencies and running tests as shown in the [README](../README.md), open two terminals.

Terminal 1:

```bash
npx hardhat node
```

Terminal 2:

```bash
npx hardhat run deployment/deploy-multisig.ts --network localhost
```

Record the token and multisig addresses printed by the script. Update the local interaction script to use these addresses, then run:

```bash
npx hardhat run deployment/transfer-multisig.ts --network localhost
```

A local node restart resets its state. Do not assume addresses from a previous run still refer to deployed contracts.

## Sepolia deployment

**Prerequisite:** configure the evaluator's own RPC URL, funded testnet deployer and owners as described in [Environment configuration](environment-variables.md). Verify that the RPC chain ID is `11155111`.

1. Deploy a fresh token:

   ```bash
   npx hardhat run deployment/deploy.ts --network sepolia
   ```

2. Save the returned token address as `SEPOLIA_TOKEN_ADDRESS`.
3. Check that `deployment/deploy-multisig-sepolia.ts` uses the newly deployed token address, the evaluator's owners and desired threshold, not fixed demonstration values.
4. Deploy the wallet:

   ```bash
   npx hardhat run deployment/deploy-multisig-sepolia.ts --network sepolia
   ```

5. Save the returned wallet address as `SEPOLIA_MULTISIG_ADDRESS`.

Each deployment submits a new transaction and consumes test ETH.

## Funding and transfer

The scripts below are provided for a testnet demonstration:

```bash
npx hardhat run deployment/fund-multisig-sepolia.ts --network sepolia
npx hardhat run deployment/propose-multisig-sepolia.ts --network sepolia
npx hardhat run deployment/execute-multisig-sepolia.ts --network sepolia
```

**Do not execute these commands blindly.** First confirm that each script reads the current user's addresses, intended amount and **actual proposal ID**. Funding transfers tokens again every time it is run. A separate owner must confirm the proposal using their own account before execution. For the approval workflow, see [Multisig design](multisig.md).

## Contract source verification

Verification requires the exact sources, compiler settings and constructor arguments of the current deployment. For the multisig, those arguments are the token address, the owner array and the approval threshold. Hardhat 3 accepts a matching constructor-arguments module via `--constructor-args-path`.

Do not reuse a constructor-arguments file from someone else's deployment. Verification is optional for local tests and does not constitute a security audit.