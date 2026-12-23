# Public Deployment - Tokenizer

This file records the **public smart contract deployment** required by the Tokenizer subject. Contract addresses are public blockchain identifiers, **not private keys**. Do not include wallet private keys, recovery phrases, authenticated RPC URLs, or API credentials here.

## Token

- Blockchain: Ethereum
- Network: Sepolia testnet
- Chain ID: `11155111`
- Contract name: `Token42`
- Token name: `42Token`
- Ticker: `42TK`
- Standard: ERC-20
- Contract address: `0xaAf95692687f6390255f517330B528d477f95D77`
- Source verification: successful on Sepolia Etherscan

## Multisignature bonus

- Contract name: `MultiSigWallet`
- Contract address: `0xC283b91B76391CCa938D12e11ff8d2432e836D6F`
- Managed asset: ERC-20 token above
- Approval rule: 2 confirmations from 3 distinct authorized owners
- Source verification: successful on Sepolia Etherscan and Sourcify

## Reproducibility

These addresses identify an existing demonstration deployment. **They are not configuration defaults for other users.** A corrector should follow the [deployment guide](deployment.md) and use their own addresses and testnet accounts. The README and deployment scripts must not require access to the original deployer's account.

Public blockchain addresses and contract source verification do not constitute a security audit.