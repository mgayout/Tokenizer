# Deployment and Interaction Guide

This guide explains how to deploy and interact with Tokenizer contracts on a local Hardhat blockchain or Ethereum Sepolia.

For environment variables, see [Environment Configuration](environment-variables.md).

For multisignature wallet behavior, see [Multisig Documentation](multisig.md).

## 1. Prerequisites

Required tools:

- Node.js compatible with Hardhat 3
- npm
- Git
- GNU Make

Install dependencies:

```bash
make install
```

Compile contracts:

```bash
make compile
```

Run automated tests:

```bash
make test
```

The project includes 14 automated tests covering the ERC-20 token and multisignature wallet.

## 2. Local Deployment

Local deployment requires no external wallet, RPC provider or private key.

### Step 1: Start the local blockchain

In the first terminal:

```bash
make node
```

Keep this terminal running.

### Step 2: Deploy the contracts

Open a second terminal at the project root:

```bash
make local-multisig
```

This command automatically:

1. Deploys Token42.
2. Deploys MultiSigWallet with three owners.
3. Configures two required confirmations.
4. Transfers 1,000 tokens to the multisig.
5. Saves both contract addresses.

The addresses are stored in:

```text
deployment/addresses.local.json
```

Example:

```json
{
  "network": "localhost",
  "tokenAddress": "0x...",
  "multisigAddress": "0x..."
}
```

This file is generated automatically and excluded from Git.

### Step 3: Execute a multisignature transfer

Run:

```bash
make local-transfer
```

The script automatically:

1. Reads the deployed contract addresses.
2. Creates a proposal to transfer 100 tokens.
3. Confirms the proposal with the first owner.
4. Verifies that execution with one confirmation is rejected.
5. Confirms the proposal with a second owner.
6. Executes the transfer.
7. Verifies the final balances.

Expected result:

```text
MultiSig : 900.0
Receiver : 100.0
Confirmations : 2
Executed : true

Multisig transfer successful!
```

No manual address configuration is required.

### Important: Local blockchain resets

Stopping the Hardhat node resets its blockchain state.

After restarting the node, run:

```bash
make local-multisig
```

before executing another transfer.

The deployment script will update the local address file.

## 3. Sepolia Deployment

Sepolia is an Ethereum public test network.

Transactions require Sepolia test ETH for gas fees.

Unlike the local demonstration, Sepolia requires external wallet configuration.

### Step 1: Configure the environment

Create the environment file:

```bash
cp .env.example .env
```

Configure the required values:

```dotenv
SEPOLIA_RPC_URL=
SEPOLIA_PRIVATE_KEY=

MULTISIG_OWNER_1=
MULTISIG_OWNER_2=
MULTISIG_OWNER_3=

MULTISIG_REQUIRED_CONFIRMATIONS=2

MULTISIG_FUND_AMOUNT=1000
MULTISIG_TRANSFER_AMOUNT=100

MULTISIG_RECEIVER_ADDRESS=
MULTISIG_TRANSACTION_ID=
```

See `documentation/environment-variables.md` for detailed instructions.

Never commit `.env` or expose private keys.

Use three distinct multisig owner addresses.

### Step 2: Check the deployer balance

```bash
make sepolia-balance
```

Ensure the deployer has enough Sepolia ETH for deployment transactions.

### Step 3: Deploy Token42

```bash
make sepolia-token
```

The script deploys a new ERC-20 token.

Its address is automatically recorded in:

```text
deployment/addresses.sepolia.json
```

Example:

```json
{
  "network": "sepolia",
  "tokenAddress": "0x..."
}
```

The script refuses to overwrite an existing deployment file.

Do not delete this file merely to repeat a deployment. Archive it first if intentionally starting a new deployment.

### Step 4: Deploy MultiSigWallet

```bash
make sepolia-multisig
```

The script:

1. Reads the token address from the deployment file.
2. Loads the configured owners.
3. Validates the multisig configuration.
4. Deploys MultiSigWallet.
5. Verifies its owners and confirmation threshold.
6. Records the multisig address.

The deployment file now contains:

```json
{
  "network": "sepolia",
  "tokenAddress": "0x...",
  "multisigAddress": "0x..."
}
```

Both addresses are automatically reused by subsequent scripts.

### Step 5: Fund the multisig

Configure the funding amount in `.env`:

```dotenv
MULTISIG_FUND_AMOUNT=1000
```

Run:

```bash
make sepolia-fund
```

The script:

1. Reads the deployed addresses.
2. Verifies the contracts.
3. Checks the token balance of the sender.
4. Transfers the configured amount.
5. Verifies the resulting multisig balance.

WARNING: Running this command multiple times transfers tokens multiple times.

### Step 6: Create a transfer proposal

Configure the recipient and amount:

```dotenv
MULTISIG_RECEIVER_ADDRESS=0x...
MULTISIG_TRANSFER_AMOUNT=100
```

Run:

```bash
make sepolia-propose
```

The script:

1. Reads the multisig address.
2. Validates the recipient and amount.
3. Verifies that the proposer is an owner.
4. Creates a transfer proposal.
5. Submits the first confirmation.
6. Displays the proposal ID.

Example:

```text
Proposal ID : 0
Confirmations : 1
Executed : false
```

Save the displayed proposal ID.

### Step 7: Obtain the second confirmation

The multisig requires two confirmations from distinct owners.

A second owner must confirm the proposal using their own wallet or an appropriately configured interaction tool.

The second confirmation must be submitted on Sepolia.

The second owner needs Sepolia ETH to pay transaction fees.

The proposal cannot be executed until the required number of confirmations has been reached.

### Step 8: Execute the transfer

Configure the proposal ID:

```dotenv
MULTISIG_TRANSACTION_ID=0
```

Replace `0` with the actual proposal ID.

Run:

```bash
make sepolia-execute
```

The script:

1. Reads the proposal ID.
2. Verifies that the proposal exists.
3. Checks that it has enough confirmations.
4. Verifies that it has not already been executed.
5. Executes the token transfer.
6. Checks the resulting balances.

The transfer is successful only when the proposal is marked as executed and the expected token balances are verified.

## 4. Contract Source Verification

The project provides Makefile commands for contract verification.

Token verification:

```bash
make sepolia-verify-token TOKEN_ADDRESS=0x...
```

Multisig verification:

```bash
make sepolia-verify-multisig \
  MULTISIG_ADDRESS=0x... \
  CONSTRUCTOR_ARGS_PATH=path/to/arguments.js
```

Replace the example values with those of the current deployment.

The multisig constructor arguments must match the actual deployment:

1. Token contract address.
2. Array of owner addresses.
3. Required confirmation threshold.

Verification also requires the appropriate Etherscan configuration.

Never reuse constructor arguments from an unrelated deployment.

## 5. Security Considerations

- Never commit private keys or API credentials.
- Never use default Hardhat development keys on public networks.
- Always verify the network before deploying.
- Confirm recipient addresses and transfer amounts before sending transactions.
- Keep deployment records for contracts deployed on public networks.
- Do not assume that a successful transaction can be reversed.
- The contracts are educational and have not been independently audited for production use.

## 6. Deployment Files

The project automatically generates:

```text
deployment/addresses.local.json
deployment/addresses.sepolia.json
```

Both files are excluded from Git.

The local file contains addresses valid for the current local blockchain.

The Sepolia file records addresses deployed on the public test network.

These files contain public contract addresses, not private keys.

Do not confuse generated deployment records with environment secrets.

## 7. Available Commands

Run:

```bash
make help
```

Main commands:

| Command | Description |
| --- | --- |
| `make install` | Install dependencies |
| `make compile` | Compile Solidity contracts |
| `make test` | Run automated tests |
| `make node` | Start a local blockchain |
| `make local-multisig` | Deploy and fund a local multisig |
| `make local-transfer` | Demonstrate a local multisig transfer |
| `make sepolia-balance` | Check Sepolia deployer balance |
| `make sepolia-token` | Deploy a new Sepolia token |
| `make sepolia-multisig` | Deploy a new Sepolia multisig |
| `make sepolia-fund` | Fund the Sepolia multisig |
| `make sepolia-propose` | Create and first-confirm a proposal |
| `make sepolia-execute` | Execute a sufficiently confirmed proposal |

## 8. Validation Status

The local deployment and multisignature transfer workflow has been successfully tested from a clean installation.

The automated Sepolia scripts pass TypeScript validation, but the complete updated Sepolia deployment workflow has not yet been tested end-to-end.

Public network transactions should be reviewed carefully before execution.