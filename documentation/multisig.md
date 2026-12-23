# Multisignature Wallet

## Overview

`MultiSigWallet.sol` is an educational ERC-20 wallet requiring approval from a configurable number of distinct owners. No particular person's account, token deployment, address or transaction is required to understand or test it.

## Operation

1. Deploy the wallet with a token address, a unique list of owners and a valid approval threshold.
2. Fund the wallet using an ERC-20 transfer to the wallet's contract address.
3. An owner calls `submitTransaction(to, amount)` to create a proposal. Submission does **not** automatically count as a confirmation.
4. Owners separately call `confirmTransaction(id)`; each can confirm once.
5. An owner calls `executeTransaction(id)` after the required approvals have been recorded.
6. Until execution, an owner can call `revokeConfirmation(id)` to remove their approval.

A 2-of-3 setup is an example, not a requirement tied to any particular account. Token amounts are expressed in the token's smallest units (for an 18-decimal token, multiply by `10^18`).

## Read functions

- `getOwners()`: authorized owner list
- `getBalance()`: ERC-20 balance held by the wallet
- `getTransactionCount()`: proposal count
- `transactions(id)`: recipient, amount, executed flag and confirmation count
- `isConfirmed(id, owner)`: whether an owner has confirmed

## Testing

```bash
npm ci
npx hardhat compile
npx hardhat test
```

The recorded suite contains 11 multisig tests and 3 token tests. It covers initialization, funding, insufficient approvals, successful transfer, duplicate approvals, unauthorized callers, repeated execution, revocation, duplicate owners, insufficient funds and revocation after execution.

For a persistent local demonstration, start `npx hardhat node` and run `deployment/deploy-multisig.ts` on `localhost`, followed by `deployment/transfer-multisig.ts` after setting the newly deployed local addresses.

## Security boundaries

- Only tokens deposited in the wallet are controlled by its approval rules.
- Owner list and approval threshold cannot be changed after deployment in this implementation.
- Uses OpenZeppelin `SafeERC20` for token transfers and marks a proposal executed before the external token call.
- A reverted token transfer also reverts the execution-state update.
- This implementation is educational, not audited and not intended for production asset custody.
- Each user must supply their own testnet accounts and deployment addresses; never publish private keys.