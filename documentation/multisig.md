# MultiSigWallet Bonus

## Purpose

The Tokenizer bonus implements an educational **2-of-3 multisignature wallet** for the existing ERC-20 token **42Token (42TK)**. It controls outgoing transfers of tokens deposited into the wallet. It does not restrict transfers from ordinary token holders.

## Deployment on Sepolia

- Token42: `0xaAf95692687f6390255f517330B528d477f95D77`
- MultiSigWallet: `0xC283b91B76391CCa938D12e11ff8d2432e836D6F`
- [Verified source on Etherscan](https://sepolia.etherscan.io/address/0xC283b91B76391CCa938D12e11ff8d2432e836D6F#code)
- Required approvals: **2 of 3 distinct owners**

| Owner | Address |
| --- | --- |
| Account 1 | `0x9A6BEb9d58F96F5779bc1B3d3Eb9A4420701844D` |
| Account 2 | `0xE9b9341da7427dFe62483F233A4409D10690c2f1` |
| Account 3 | `0x7c8653A2af3f18219D73EE353e69b57AD07Cd1b5` |

Owners and the confirmation threshold are configured at deployment and cannot be changed through this contract.

## Workflow

1. A token holder transfers 42TK to the wallet contract address using ERC-20 `transfer`.
2. An authorized owner calls `submitTransaction(recipient, amount)`. This creates a proposal ID but **does not automatically confirm it**.
3. Two different owners each call `confirmTransaction(id)` from their own accounts. Each owner may confirm a proposal only once.
4. Any authorized owner calls `executeTransaction(id)` once the threshold is met. The wallet transfers the specified tokens to the recipient and marks the proposal executed.
5. Until execution, an owner can withdraw their approval using `revokeConfirmation(id)`.

All token amounts are expressed in the smallest units: **100 42TK = 100 × 10^18 units**.

## Public demonstration

Proposal **0** transferred **100 42TK** from the multisig to Account 3 after Account 1 and Account 2 confirmed it.

- [Initial deposit of 1,000 42TK](https://sepolia.etherscan.io/tx/0xc3708514a770382e5e00dd17578aa29794ae1627a3e7f5cb74dac35e9f2fd9ef)
- [Proposal submitted by Account 1](https://sepolia.etherscan.io/tx/0xacb0b35b4317c1c740a42d05aee5223acfd1b59f6692fcced4a019edfcb8944d)
- [Account 1's confirmation](https://sepolia.etherscan.io/tx/0xe32a97fb0cb9bc72494d6f5b8eecbcfc610a6785b523137b34bc5b2493361415)
- Account 2 separately confirmed via MetaMask using Etherscan's Write Contract interface.
- [Executed transfer](https://sepolia.etherscan.io/tx/0xacd66cdac6200b1d7c16ea82cfb5e2936ad6b013b5b464b9ac02ed09037d0578)

The recorded final balances were **900 42TK** in the multisig and **100 42TK** at Account 3's address. Proposal 0 was marked `executed = true` with 2 confirmations.

## Contract API

| Function | Purpose |
| --- | --- |
| `submitTransaction(to, amount)` | Create an outgoing token transfer proposal |
| `confirmTransaction(id)` | Confirm a pending proposal |
| `revokeConfirmation(id)` | Revoke the caller's confirmation before execution |
| `executeTransaction(id)` | Execute a proposal with sufficient approvals |
| `getTransactionCount()` | Count submitted proposals |
| `getBalance()` | Return the wallet's ERC-20 balance |
| `getOwners()` | Return authorized owners |
| `transactions(id)` | Read proposal recipient, amount, execution state, confirmation count |
| `isConfirmed(id, owner)` | Check whether an owner has confirmed |

## Tests and security checks

The latest recorded test run passed **14 tests** in total: 11 multisig tests and 3 Token42 tests. Multisig tests cover:

- Three owners and a 2-confirmation threshold
- Funding the wallet
- Rejection of execution with only one confirmation
- Successful transfer after two confirmations
- Prevention of duplicate confirmation
- Rejection of unauthorized proposal submission
- Prevention of repeated execution
- Revocation of a confirmation
- Rejection of duplicate owners
- Failure on insufficient token balance without marking the proposal executed
- Rejection of revocation after execution

The implementation uses OpenZeppelin `SafeERC20` for token transfers and marks a proposal executed before the external token call. A failed token transfer reverts the whole transaction, including that state change.

## Local testing

From the project root:

```bash
npm ci
npx hardhat compile
npx hardhat test
```

For the persistent local demonstration, start `npx hardhat node` in a separate terminal, then run:

```bash
npx hardhat run deployment/deploy-multisig.ts --network localhost
npx hardhat run deployment/transfer-multisig.ts --network localhost
```

Check the hard-coded local contract addresses before running the transfer script.

## Limitations

- This is a **testnet educational implementation**, not an audited production multisig.
- Owners and approval threshold cannot be changed after deployment.
- The wallet only supports outgoing transfers of the ERC-20 token selected at deployment.
- Owners sign ordinary on-chain transactions; this is not an off-chain signature collection protocol.
- Scripts for the public demonstration contain fixed addresses, amounts and proposal ID `0`. Re-running them can spend Sepolia ETH, deposit more tokens or fail on an already executed proposal.
- Never use publicly known Hardhat test private keys on Sepolia or publish real private keys in Git.