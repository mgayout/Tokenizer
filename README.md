# Tokenizer

## Overview

Tokenizer is an educational Ethereum project for creating an ERC-20 token and an optional multisignature wallet. The wallet requires a configurable number of approvals from distinct owners before transferring tokens held by the wallet.

**No personal wallet, deployed contract, token balance, or transaction is required to compile and test the project locally.** Public-network deployment requires each user to supply their own testnet RPC endpoint, funded test account, token deployment and owner addresses.

## Components

- `code/Token42.sol`: ERC-20 token implemented using OpenZeppelin.
- `code/MultiSigWallet.sol`: ERC-20 wallet with proposal, confirmation, revocation and execution functions.
- `test/`: automated token and multisig tests.
- `deployment/`: scripts for local and testnet deployment and interaction.
- `documentation/`: setup, deployment and multisig instructions.

## Requirements

- Node.js compatible with the installed Hardhat 3 version
- npm and Git

## Install and test locally

```bash
git clone <YOUR_REPOSITORY_URL>
cd Tokenizer
npm ci
npx hardhat compile
npx hardhat test
```

Tests use local simulated accounts and contracts. No `.env` or real funds should be required for the local test suite. The last recorded test suite included 14 tests; run it yourself to check the current checkout.

## Local demonstration

Start a local chain in terminal 1:

```bash
npx hardhat node
```

In terminal 2:

```bash
npx hardhat run deployment/deploy-multisig.ts --network localhost
```

Record the contract addresses printed by the deployment. Configure the local interaction script to use **those newly generated addresses**, then run:

```bash
npx hardhat run deployment/transfer-multisig.ts --network localhost
```

The local node is temporary: restarting it resets deployed contracts and balances. Never use Hardhat's default test private keys on a public network.

## Testnet configuration

Copy the example file and fill it with **your own** testnet configuration:

```bash
cp .env.example .env
```

| Variable | Purpose |
| --- | --- |
| `SEPOLIA_RPC_URL` | RPC endpoint for the Ethereum Sepolia testnet (chain ID `11155111`) |
| `SEPOLIA_PRIVATE_KEY` | Private key of a dedicated, funded testnet deployer |
| `ETHERSCAN_API_KEY` | Optional key for source-code verification |
| `SEPOLIA_TOKEN_ADDRESS` | Address of a token deployed by the current user |
| `SEPOLIA_MULTISIG_ADDRESS` | Address of the current user's multisig |
| `MULTISIG_OWNER_1` / `_2` / `_3` | Three distinct public owner addresses |
| `MULTISIG_REQUIRED_CONFIRMATIONS` | Approval threshold, for example `2` |
| `MULTISIG_RECEIVER_ADDRESS` | Intended transfer recipient |
| `LOCAL_TOKEN_ADDRESS` / `LOCAL_MULTISIG_ADDRESS` | Addresses from the currently running local node |

Only the relevant variables are needed for a given task. Never commit `.env`, private keys, recovery phrases or API credentials. Public addresses are not secrets, but this repository intentionally does not document any particular user's addresses.

## Deploy your own contracts on Sepolia

1. Create a dedicated testnet account and fund it with test ETH.
2. Set `SEPOLIA_RPC_URL` to a **Sepolia** endpoint, not mainnet.
3. Set `SEPOLIA_PRIVATE_KEY` to the key of the funded testnet account.
4. Deploy a fresh token:

   ```bash
   npx hardhat run deployment/deploy.ts --network sepolia
   ```

5. Save the newly returned token address in your local configuration.
6. Configure three distinct owner addresses and the confirmation threshold.
7. Deploy a new wallet referencing **your own token address**:

   ```bash
   npx hardhat run deployment/deploy-multisig-sepolia.ts --network sepolia
   ```

8. Save the newly returned multisig address in your local configuration.

**Before running these scripts:** inspect them for any remaining fixed demonstration addresses. Every deployment must use the current user's configuration. Testnet deployment sends transactions and consumes test ETH.

## Transfer workflow

1. Transfer ERC-20 tokens to the wallet address.
2. An authorized owner calls `submitTransaction(recipient, amount)`.
3. Two different owners call `confirmTransaction(proposalId)` from their own wallets (assuming a 2-of-3 setup).
4. An authorized owner calls `executeTransaction(proposalId)` after the threshold is met.
5. Read the transaction state and recipient balance to verify the outcome.

Scripts available for the Sepolia demonstration:

```bash
npx hardhat run deployment/fund-multisig-sepolia.ts --network sepolia
npx hardhat run deployment/propose-multisig-sepolia.ts --network sepolia
npx hardhat run deployment/execute-multisig-sepolia.ts --network sepolia
```

**Do not run these blindly.** Confirm that each script reads your own token and wallet addresses, intended recipient, amount and actual proposal ID. A second owner must sign separately, for example through a verified contract interface in a compatible wallet. Avoid storing other owners' private keys in the repository.

## Contract verification

Source verification requires the exact Solidity sources, compiler settings and constructor arguments from **your deployment**. For a multisig, the constructor arguments are the token address, owner-address array and approval threshold. If needed, create a local constructor-arguments module matching your deployment and pass it to Hardhat's `--constructor-args-path` option. Do not reuse arguments from another deployment.

## Security and limitations

- Uses OpenZeppelin ERC-20 and SafeERC20.
- The wallet blocks duplicate confirmations and repeated execution.
- Owners and approval threshold are fixed by this educational implementation.
- It only controls tokens deposited into the wallet; it does not restrict unrelated token holders.
- This code is educational and **not audited for production custody**.
- Review and remove any hard-coded demonstration addresses from scripts before claiming that the repository is fully reusable.

## Documentation

- `documentation/deployment.md`: deployment procedure without user-specific addresses
- `documentation/multisig.md`: multisig workflow, tests and limitations