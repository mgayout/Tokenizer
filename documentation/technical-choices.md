# Technical Choices and Design Rationale

This document explains the principal technical decisions in Tokenizer. Operational instructions are kept separately in [Deployment and Interaction](deployment.md), and multisig behavior is detailed in [Multisignature Wallet Design](multisig.md).

## Ethereum rather than a custom blockchain

Ethereum was selected because the assignment needs a deployable fungible token and Ethereum provides programmable smart contracts, a widely recognized token ecosystem and a public testnet. Building a separate blockchain would add consensus and infrastructure work unrelated to the goal of implementing a token. The trade-offs are gas costs and dependence on Ethereum's execution environment.

## ERC-20 rather than a custom token interface

ERC-20 defines familiar functions and events for a fungible token, including `transfer`, `balanceOf`, `totalSupply` and `Transfer`. Using this standard makes the token easier to interact with using existing Ethereum wallets and tools, and gives evaluators a predictable interface. ERC-20 does not itself enforce multisignature approval for every holder: the wallet controls only the tokens deposited into it.

## Solidity and OpenZeppelin

Solidity is the smart-contract language used for this Ethereum implementation. OpenZeppelin's ERC-20 implementation avoids reimplementing common token accounting logic and provides a well-established foundation. The multisignature wallet uses `SafeERC20` for token interactions, reducing assumptions about ERC-20 return values. Using established libraries reduces custom code, but does not eliminate contract risks or replace testing and review.

## Token name, ticker and fixed supply

The token is named `42Token` with symbol `42TK` to make its association with the 42 curriculum immediately visible. The design creates **1,000,000 tokens** at deployment and does not expose a later minting mechanism. A fixed supply makes the initial distribution and total supply straightforward to explain and test. It is not a claim of financial value or scarcity-driven investment utility.

The ERC-20 uses 18 decimal places: amounts sent to contracts are expressed in smallest units, so 100 tokens correspond to `100 * 10^18` units.

## Hardhat 3, TypeScript and Ethers.js

Hardhat 3 provides compilation, a local Ethereum-compatible network, automated tests and deployment workflows in one toolchain. TypeScript helps catch interface and configuration mistakes before running scripts, while Ethers.js handles account signers, contract calls and token-unit conversions. The Makefile gives evaluators consistent commands rather than requiring them to memorize long Hardhat invocations.

## Sepolia rather than Ethereum Mainnet

Sepolia permits a publicly inspectable deployment and real on-chain interaction without spending mainnet ETH. It is appropriate for demonstrating deployment, source verification and multisig confirmations. Test ETH still has to be obtained and transactions still consume gas; Sepolia is not a substitute for a production security review.

## Why a 2-of-3 multisignature wallet?

The bonus wallet holds ERC-20 tokens and requires two confirmations from three distinct authorized owners before an outgoing transfer can be executed. This avoids unilateral execution by one owner while allowing the wallet to operate if one owner is unavailable. Compared with 3-of-3, availability improves at the cost of requiring fewer compromised owners to authorize a malicious transfer. Compared with 1-of-3, it provides a meaningful approval threshold.

Submission and confirmation are separate actions; proposing a transfer does not implicitly approve it. The wallet checks owner authorization, prevents duplicate approvals and double execution, and supports revoking an approval before execution. Owners and the threshold are fixed at deployment for simplicity. This is an on-chain approval scheme, not off-chain cryptographic signature aggregation.

## Deployment addresses and configuration

Deployment scripts generate `deployment/addresses.local.json` or `deployment/addresses.sepolia.json` rather than requiring users to copy contract addresses into scripts. This reduces manual errors and supports repeatable local demonstrations. The files are excluded from Git because they describe a particular deployment, not reusable defaults. The public historical Sepolia addresses are recorded separately in [Public Deployment](public-deployment.md) for evaluation.

Secrets such as the Sepolia private key remain in an ignored `.env` file; `.env.example` contains only placeholders and safe example settings. Testnet actions remain deliberate rather than automatically sending funds during installation.

## Testing strategy and limits

The project includes 14 automated tests: three for ERC-20 behavior and eleven for the multisignature wallet. The wallet tests cover approval thresholds, authorization, duplicate confirmations, revocation, insufficient balance and prevention of repeated execution. A clean local installation has also been used to compile, test, deploy, fund and demonstrate the 2-of-3 transfer workflow.

The updated Sepolia deployment and interaction scripts have passed TypeScript checking but have **not** been validated as a complete new public-network deployment. Automated tests and source verification do not constitute a professional security audit. The contracts are intended for education and testnet demonstration, not production asset custody.