# Tokenizer

## Description

Tokenizer is a blockchain project developed as part of the
42 School curriculum.

The objective is to create, deploy, and manage a custom
cryptocurrency token on a public blockchain test network.

This project implements an ERC-20 token named **42Token**
using Solidity and the Ethereum blockchain.

The token is deployed on the Ethereum Sepolia testnet.

## Token Information

| Property | Value |
|----------|-------|
| Name | 42Token |
| Symbol | 42TK |
| Standard | ERC-20 |
| Blockchain | Ethereum |
| Network | Sepolia Testnet |
| Decimals | 18 |
| Initial Supply | 1,000,000 |
| Solidity Version | 0.8.39 |

## Smart Contract

The smart contract is deployed on Ethereum Sepolia.

**Contract Address:**

`0xaAf95692687f6390255f517330B528d477f95D77`

**Deployer Address:**

`0x9A6BEb9d58F96F5779bc1B3d3Eb9A4420701844D`

**Block Explorer:**

[View Token42 on Etherscan](https://sepolia.etherscan.io/address/0xaAf95692687f6390255f517330B528d477f95D77)

The contract source code has been verified on Etherscan.

## Technologies

The project uses:

- Solidity
- Ethereum
- ERC-20
- OpenZeppelin Contracts
- Hardhat 3
- TypeScript
- Ethers.js
- Mocha
- Chai
- Node.js

## Project Structure

```text
Tokenizer/
│
├── code/
│   └── Token42.sol
│
├── deployment/
│   ├── deploy.ts
│   ├── transfer.ts
│   └── check-balance.ts
│
├── documentation/
│   └── deployment.md
│
├── test/
│   └── Token42.test.ts
│
├── .env.example
├── .gitignore
├── Makefile
├── hardhat.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Installation

### Prerequisites

The following tools are required:

- Node.js
- npm
- Git

### Clone the repository

```bash
git clone <repository-url>
cd Tokenizer
```

Replace `<repository-url>` with the actual repository URL.

### Install dependencies

```bash
npm ci
```

## Environment Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

Configure the following variables:

```env
SEPOLIA_RPC_URL=
SEPOLIA_PRIVATE_KEY=
ETHERSCAN_API_KEY=
```

### SEPOLIA_RPC_URL

Ethereum Sepolia RPC endpoint.

An endpoint can be obtained from:

https://dashboard.alchemy.com/

### SEPOLIA_PRIVATE_KEY

Private key of a dedicated Ethereum test account.

The account must have sufficient Sepolia ETH to pay
transaction fees.

Test ETH can be obtained from a Sepolia faucet.

### ETHERSCAN_API_KEY

API key used for smart contract verification.

An API key can be obtained from:

https://etherscan.io/myapikey

**Never commit private keys or API credentials.**

## Compilation

Compile the smart contracts:

```bash
npx hardhat compile
```

## Testing

Run the unit tests:

```bash
npx hardhat test
```

The tests verify:

1. Token name and symbol.
2. Initial token supply.
3. Token transfers between Ethereum accounts.

Expected result:

```text
Token42
  ✔ Doit avoir le bon nom et symbole
  ✔ Doit créer 1 million de tokens
  ✔ Doit transférer 100 tokens

3 passing
```

## Local Deployment

Start a local Ethereum blockchain:

```bash
npx hardhat node
```

Keep this terminal running.

Open another terminal and deploy the contract:

```bash
npx hardhat run deployment/deploy.ts --network localhost
```

The deployment script displays:

- Deployer address
- Smart contract address
- Token name
- Token symbol
- Initial token balance

## Token Transfers

The project includes a script to transfer tokens
between Ethereum accounts.

Before running it, ensure that the contract address
in `deployment/transfer.ts` matches the locally
deployed contract.

Run:

```bash
npx hardhat run deployment/transfer.ts --network localhost
```

The script transfers 100 tokens from the deployer
to another account.

## Sepolia Deployment

Ensure that:

- The Sepolia RPC endpoint is configured.
- The deployment account has Sepolia ETH.
- The private key is configured securely.

Deploy the contract:

```bash
npx hardhat run deployment/deploy.ts --network sepolia
```

This operation creates a new contract on Sepolia
and consumes test ETH.

## Contract Verification

Verify the deployed contract using:

```bash
npx hardhat verify --network sepolia 0xaAf95692687f6390255f517330B528d477f95D77
```

The existing Token42 deployment has already been
verified successfully.

## ERC-20 Features

The token implements the ERC-20 standard through
OpenZeppelin.

Available functionality includes:

### balanceOf

Returns the token balance of an Ethereum address.

### transfer

Transfers tokens to another Ethereum address.

### approve

Authorizes another account to spend tokens.

### transferFrom

Transfers tokens using an existing allowance.

### totalSupply

Returns the total number of tokens in circulation.

## Security

The project follows these practices:

- Uses OpenZeppelin's ERC-20 implementation.
- Keeps private keys outside the source code.
- Excludes `.env` from Git.
- Includes automated tests.
- Uses a public Ethereum test network.
- Verifies the deployed contract source code.

The project is intended for educational purposes.

## Documentation

Additional deployment information is available in:

`documentation/deployment.md`

## Resources

- https://ethereum.org/
- https://docs.soliditylang.org/
- https://hardhat.org/
- https://docs.openzeppelin.com/contracts/
- https://sepolia.etherscan.io/

## Author

Maxime Gayout

42 School