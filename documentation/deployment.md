# Tokenizer Deployment Documentation

## Overview

Tokenizer is a 42 School blockchain project deployed on **Ethereum Sepolia (testnet, chain ID 11155111)**. It includes an ERC-20 token and an optional 2-of-3 multisignature wallet for managing tokens deposited into the wallet.

The addresses and transaction hashes below document the existing deployment. Running deployment or funding scripts again creates additional transactions and may deploy new contracts or transfer more test tokens.

## Token42 (ERC-20)

| Property | Value |
| --- | --- |
| Name | 42Token |
| Symbol | 42TK |
| Standard | ERC-20 |
| Initial supply | 1,000,000 42TK |
| Decimals | 18 |
| Solidity compiler | 0.8.39 |
| Deployer | `0x9A6BEb9d58F96F5779bc1B3d3Eb9A4420701844D` |
| Contract | `0xaAf95692687f6390255f517330B528d477f95D77` |

- [Token42 on Sepolia Etherscan](https://sepolia.etherscan.io/address/0xaAf95692687f6390255f517330B528d477f95D77#code)
- Source verification: **successful on Etherscan**.

The token was deployed with `deployment/deploy.ts` using Hardhat 3 and the OpenZeppelin ERC-20 implementation.

## MultiSigWallet (bonus)

| Property | Value |
| --- | --- |
| Contract | `0xC283b91B76391CCa938D12e11ff8d2432e836D6F` |
| Managed token | `0xaAf95692687f6390255f517330B528d477f95D77` |
| Owner count | 3 |
| Required confirmations | 2 |
| Deployer | `0x9A6BEb9d58F96F5779bc1B3d3Eb9A4420701844D` |

Owners configured at deployment:

1. `0x9A6BEb9d58F96F5779bc1B3d3Eb9A4420701844D`
2. `0xE9b9341da7427dFe62483F233A4409D10690c2f1`
3. `0x7c8653A2af3f18219D73EE353e69b57AD07Cd1b5`

- [MultiSigWallet on Sepolia Etherscan](https://sepolia.etherscan.io/address/0xC283b91B76391CCa938D12e11ff8d2432e836D6F#code)
- [MultiSigWallet on Sourcify](https://sourcify.dev/server/repo-ui/11155111/0xC283b91B76391CCa938D12e11ff8d2432e836D6F)
- Source verification: **successful on Etherscan and Sourcify**. Blockscout returned HTTP 403 during verification; this did not invalidate the successful verifications.

The multisig was deployed with `deployment/deploy-multisig-sepolia.ts`. It references the existing Token42 contract; it does **not** mint new tokens. Only tokens held by the multisig require its approvals for outgoing transfers.

## Public multisig demonstration

1. **Funding:** acc1 sent 1,000 42TK to the multisig using `deployment/fund-multisig-sepolia.ts`.
   - [Funding transaction](https://sepolia.etherscan.io/tx/0xc3708514a770382e5e00dd17578aa29794ae1627a3e7f5cb74dac35e9f2fd9ef)
2. **Proposal 0:** acc1 proposed sending 100 42TK to acc3, then confirmed the proposal.
   - [Proposal transaction](https://sepolia.etherscan.io/tx/0xacb0b35b4317c1c740a42d05aee5223acfd1b59f6692fcced4a019edfcb8944d)
   - [acc1 confirmation](https://sepolia.etherscan.io/tx/0xe32a97fb0cb9bc72494d6f5b8eecbcfc610a6785b523137b34bc5b2493361415)
3. **Second approval:** acc2 confirmed proposal 0 separately using MetaMask and Etherscan's Write Contract interface.
4. **Execution:** acc1 executed proposal 0 after two confirmations.
   - [Execution transaction](https://sepolia.etherscan.io/tx/0xacd66cdac6200b1d7c16ea82cfb5e2936ad6b013b5b464b9ac02ed09037d0578)

Observed after execution:

| Account | 42TK balance |
| --- | ---: |
| MultiSigWallet | 900 |
| acc3 | 100 |

Proposal 0 was reported as **executed = true**, with **2 confirmations**. The recorded balances reflect the demonstration, not a guarantee of future balances.

## Reproduce locally

Install dependencies and run the tests:

```bash
npm ci
npx hardhat compile
npx hardhat test
```

The last recorded run passed **14 tests**: 3 for Token42 and 11 for MultiSigWallet.

In one terminal, start a local node:

```bash
npx hardhat node
```

In a second terminal:

```bash
npx hardhat run deployment/deploy-multisig.ts --network localhost
npx hardhat run deployment/transfer-multisig.ts --network localhost
```

The local demo deploys a fresh token, funds a multisig, and tests the confirmation workflow. The local transfer script uses hard-coded contract addresses; check them against the addresses printed by deployment before running. Restarting the node resets local state.

## Sepolia deployment and verification commands

Configure `.env` using `.env.example` with a **Sepolia** RPC URL, a dedicated test account private key, an Etherscan API key, and three distinct **public** owner addresses. Never commit `.env` or private keys.

To deploy a **new** multisig referencing the existing Token42:

```bash
npx hardhat run deployment/deploy-multisig-sepolia.ts --network sepolia
```

To verify a multisig deployment, `deployment/multisig-arguments.ts` must export exactly the constructor values used for that deployment: token address, owner address array, and required confirmations.

```bash
npx hardhat verify --network sepolia \
  --constructor-args-path deployment/multisig-arguments.ts \
  0xC283b91B76391CCa938D12e11ff8d2432e836D6F
```

This existing contract has already been verified. The command above is provided for reproducibility, not as a required step to repeat.

**Do not rerun** the existing funding, proposal, or execution scripts blindly: they send testnet transactions and some use fixed proposal ID `0` and fixed amounts.

## Tools and limitations

- Solidity 0.8.39
- Hardhat 3, TypeScript, ethers.js, Mocha and Chai
- OpenZeppelin ERC-20 and SafeERC20
- Alchemy Sepolia RPC, MetaMask and Etherscan

This is an **educational testnet deployment**, not a production wallet or an audited custody solution. Source-code verification proves correspondence to deployed bytecode, not security.