# Environment Configuration

This document is the single reference for configuring environment variables in Tokenizer.

The project supports two environments:

- **Local Hardhat network:** no external wallet, RPC provider or private key required.
- **Ethereum Sepolia:** requires a testnet RPC endpoint, a funded account and multisignature wallet configuration.

Contract addresses are automatically generated and stored in deployment files.

No personal account or previously deployed contract address is required to reproduce the project.

## 1. Create the Environment File

From the repository root:

```bash
cp .env.example .env
```

Edit `.env` and configure the variables required for your intended workflow.

The `.env` file is excluded from Git.

Never commit:

- Private keys
- Recovery phrases
- Authenticated RPC URLs
- API credentials

The `.env.example` file must contain placeholders or safe example values only.

## 2. Local Environment

The local demonstration does not require any environment variables.

Start a local blockchain:

```bash
make node
```

In another terminal:

```bash
make local-multisig
make local-transfer
```

The deployment script automatically creates:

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

The transfer script automatically reads these addresses.

There is no need to configure:

- `LOCAL_TOKEN_ADDRESS`
- `LOCAL_MULTISIG_ADDRESS`

These legacy variables are no longer required for the automated local multisignature demonstration.

## 3. Sepolia Environment Variables

Sepolia requires configuration before sending transactions.

### Network and Account

| Variable | Description | Required |
| --- | --- | --- |
| `SEPOLIA_RPC_URL` | Ethereum Sepolia RPC endpoint | Yes |
| `SEPOLIA_PRIVATE_KEY` | Private key of a dedicated testnet account | Yes |
| `ETHERSCAN_API_KEY` | Etherscan API key for contract verification | Only for verification |

### Multisignature Owners

| Variable | Description | Required |
| --- | --- | --- |
| `MULTISIG_OWNER_1` | Public Ethereum address of the first owner | Yes |
| `MULTISIG_OWNER_2` | Public Ethereum address of the second owner | Yes |
| `MULTISIG_OWNER_3` | Public Ethereum address of the third owner | Yes |
| `MULTISIG_REQUIRED_CONFIRMATIONS` | Number of approvals required to execute a transfer | Yes |

For the standard demonstration:

```dotenv
MULTISIG_REQUIRED_CONFIRMATIONS=2
```

The three owner addresses must be distinct.

The required confirmation threshold must be valid for the number of owners.

For a 2-of-3 multisig, two different owners must confirm a proposal before execution.

### Funding Configuration

| Variable | Description | Example |
| --- | --- | --- |
| `MULTISIG_FUND_AMOUNT` | Number of tokens transferred to the multisig | `1000` |

Example:

```dotenv
MULTISIG_FUND_AMOUNT=1000
```

This amount is expressed in tokens, not wei.

The funding script automatically reads the token's decimal precision.

Running the funding command multiple times performs multiple transfers.

### Transfer Configuration

| Variable | Description | Example |
| --- | --- | --- |
| `MULTISIG_RECEIVER_ADDRESS` | Public address of the token recipient | `0x...` |
| `MULTISIG_TRANSFER_AMOUNT` | Number of tokens to transfer | `100` |
| `MULTISIG_TRANSACTION_ID` | ID of the proposal to execute | `0` |

Example:

```dotenv
MULTISIG_RECEIVER_ADDRESS=
MULTISIG_TRANSFER_AMOUNT=100
MULTISIG_TRANSACTION_ID=
```

The recipient address must be a valid Ethereum address.

The transfer amount must be positive.

The transaction ID must be a non-negative integer corresponding to an existing proposal.

The proposal script displays the ID after creating the proposal.

A second owner must independently confirm the proposal before execution.

## 4. Complete Environment Example

A typical `.env.example` configuration is:

```dotenv
# Sepolia network
SEPOLIA_RPC_URL=
SEPOLIA_PRIVATE_KEY=

# Contract verification
ETHERSCAN_API_KEY=

# Multisig owners
MULTISIG_OWNER_1=
MULTISIG_OWNER_2=
MULTISIG_OWNER_3=

# Multisig threshold
MULTISIG_REQUIRED_CONFIRMATIONS=2

# Funding
MULTISIG_FUND_AMOUNT=1000

# Transfer
MULTISIG_RECEIVER_ADDRESS=
MULTISIG_TRANSFER_AMOUNT=100

# Proposal execution
MULTISIG_TRANSACTION_ID=
```

Only configure the variables required for the operation you intend to perform.

Never place real private keys in `.env.example`.

## 5. Obtaining Sepolia Credentials

### Sepolia RPC Endpoint

Create an Ethereum Sepolia RPC endpoint using a provider such as Alchemy.

The Sepolia chain ID is:

```text
11155111
```

Ethereum Mainnet uses chain ID `1`.

Always verify that the configured RPC endpoint points to Sepolia.

### Testnet Private Key

Create a dedicated test account using a wallet such as MetaMask.

Export the private key of this test-only account and store it securely in `.env`.

Never use an account holding real funds.

The deployer must have enough Sepolia test ETH to pay deployment and transaction fees.

### Etherscan API Key

Create an API key through Etherscan.

Store it in:

```dotenv
ETHERSCAN_API_KEY=
```

This key is used for contract source verification.

It is not required for local tests.

## 6. Automatically Generated Contract Addresses

The deployment scripts generate two files.

### Local Deployment

```text
deployment/addresses.local.json
```

This file contains:

```json
{
  "network": "localhost",
  "tokenAddress": "0x...",
  "multisigAddress": "0x..."
}
```

### Sepolia Deployment

```text
deployment/addresses.sepolia.json
```

After deploying the token:

```json
{
  "network": "sepolia",
  "tokenAddress": "0x..."
}
```

After deploying the multisig:

```json
{
  "network": "sepolia",
  "tokenAddress": "0x...",
  "multisigAddress": "0x..."
}
```

These files are automatically generated and excluded from Git.

They contain public contract addresses, not private keys.

The deployment scripts use these files instead of requiring the evaluator to manually copy contract addresses into `.env`.

Keep the Sepolia deployment file as a record of the contracts deployed during your evaluation.

## 7. Legacy Address Variables

Earlier versions of Tokenizer used the following environment variables:

```dotenv
LOCAL_TOKEN_ADDRESS=
LOCAL_MULTISIG_ADDRESS=

SEPOLIA_TOKEN_ADDRESS=
SEPOLIA_MULTISIG_ADDRESS=
```

The automated local multisignature and Sepolia deployment workflows now use generated JSON files instead.

These legacy variables are not required for those workflows.

Before removing them from an existing configuration, verify that no other custom scripts depend on them.

## 8. Recommended Setup Order

### Local

1. Install dependencies.
2. Compile contracts.
3. Run automated tests.
4. Start the local Hardhat node.
5. Deploy the token and multisig.
6. Execute the local multisignature demonstration.

No `.env` configuration is required.

### Sepolia

1. Create `.env` from `.env.example`.
2. Configure the Sepolia RPC endpoint and deployer account.
3. Fund the deployer with Sepolia test ETH.
4. Configure three distinct multisig owners.
5. Configure the required confirmation threshold.
6. Deploy the token.
7. Deploy the multisig.
8. Configure and execute the funding operation.
9. Configure the recipient and transfer amount.
10. Create a transfer proposal.
11. Obtain an independent second-owner confirmation.
12. Configure the proposal ID.
13. Execute the confirmed proposal.

For the complete procedure, see [Deployment and Interaction Guide](deployment.md).

## 9. Security Notes

- Never commit `.env`.
- Never publish private keys or recovery phrases.
- Never use default Hardhat development private keys on Sepolia.
- Use dedicated testnet accounts.
- Verify all recipient addresses before submitting transactions.
- Review transfer amounts before sending tokens.
- Keep records of public-network deployments.
- Do not reuse historical deployment addresses when evaluating a fresh deployment.

The project is educational and is not intended for production custody of digital assets.