# Multisignature Wallet Design

## Purpose

`MultiSigWallet.sol` controls outgoing transfers of the ERC-20 tokens **held by the wallet**, using a threshold of confirmations from distinct owners. It does not restrict unrelated token holders. The example configuration is 2 approvals out of 3 owners.

## Lifecycle

1. Deploy the wallet with a token contract address, a unique owner list and a valid approval threshold.
2. Deposit ERC-20 tokens into the wallet.
3. An owner calls `submitTransaction(to, amount)`. Submission **does not** count as a confirmation.
4. Owners call `confirmTransaction(id)` separately; each owner can confirm once.
5. An authorized owner calls `executeTransaction(id)` after the threshold is met.
6. Before execution, owners can remove their own approvals with `revokeConfirmation(id)`.

Token amounts use the smallest ERC-20 units. For a token with 18 decimals, one whole token corresponds to `10^18` units.

## Read functions

| Function | Purpose |
| --- | --- |
| `getOwners()` | List authorized owners |
| `getBalance()` | Return the wallet's token balance |
| `getTransactionCount()` | Count proposals |
| `transactions(id)` | Read recipient, amount, execution state and confirmation count |
| `isConfirmed(id, owner)` | Check an owner's approval |

## Tests

Run `npx hardhat test` as shown in the [README](../README.md). The recorded suite includes 11 multisig tests covering initialization, funding, insufficient approvals, successful transfer, duplicate approvals, unauthorized callers, repeated execution, revocation, duplicate owners, insufficient funds and revocation after execution. The token has 3 additional tests.

## Security and limitations

- Uses OpenZeppelin `SafeERC20` for token interactions.
- Marks a proposal executed before calling the token; a failed transfer reverts the state change.
- Owners and approval threshold are fixed at deployment in this implementation.
- Owners send separate on-chain confirmations; this is not an off-chain signature aggregation protocol.
- Educational and testnet-oriented, **not audited** for production custody.

For account setup and deployment commands, use [Environment configuration](environment-variables.md) and [Deployment guide](deployment.md).