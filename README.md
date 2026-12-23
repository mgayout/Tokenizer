# Tokenizer

## Description

Tokenizer is a blockchain project developed as part of the 42 School curriculum. It implements **42Token (42TK)**, a fixed-supply ERC-20 token on Ethereum, and a **2-of-3 multisignature wallet** as a bonus.

Both contracts are deployed on the public **Sepolia testnet**. The multisig holds ERC-20 tokens and requires two distinct authorized owners to confirm a proposed outgoing transfer before an owner can execute it. Ordinary transfers from other token holders are not subject to this rule.

## Token information

| Property | Value |
| --- | --- |
| Name | 42Token |
| Symbol | 42TK |
| Standard | ERC-20 |
| Blockchain | Ethereum |
| Network | Sepolia (chain ID 11155111) |
| Decimals | 18 |
| Initial supply | 1,000,000 42TK |
| Solidity compiler | 0.8.39 |

## Public deployments

| Contract | Sepolia address | Source |
| --- | --- | --- |
| Token42 | `0xaAf95692687f6390255f517330B528d477f95D77` | [Verified on Etherscan](https://sepolia.etherscan.io/address/0xaAf95692687f6390255f517330B528d477f95D77#code) |
| MultiSigWallet | `0xC283b91B76391CCa938D12e11ff8d2432e836D6F` | [Verified on Etherscan](https://sepolia.etherscan.io/address/0xC283b91B76391CCa938D12e11ff8d2432e836D6F#code) |

Deployer / owner acc1: `0x9A6BEb9d58F96F5779bc1B3d3Eb9A4420701844D`

Multisig owners:

- acc1: `0x9A6BEb9d58F96F5779bc1B3d3Eb9A4420701844D`
- acc2: `0xE9b9341da7427dFe62483F233A4409D10690c2f1`
- acc3: `0x7c8653A2af3f18219D73EE353e69b57AD07Cd1b5`

Required confirmations: **2 of 3**. Owners are fixed at deployment in this educational implementation.

### Public multisig demonstration

1. Funded the multisig with **1,000 42TK**: [funding transaction](https://sepolia.etherscan.io/tx/0xc3708514a770382e5e00dd17578aa29794ae1627a3e7f5cb74dac35e9f2fd9ef).
2. acc1 submitted proposal **ID 0** to send **100 42TK** to acc3 and confirmed it.
3. acc2 confirmed proposal 0 separately using MetaMask.
4. acc1 executed the proposal: [execution transaction](https://sepolia.etherscan.io/tx/0xacd66cdac6200b1d7c16ea82cfb5e2936ad6b013b5b464b9ac02ed09037d0578).

Observed result: **900 42TK** remained in the multisig, **100 42TK** reached acc3, and proposal 0 was marked executed. This is a Sepolia testnet demonstration, not a security audit.

## Technologies

- Solidity and Ethereum ERC-20
- OpenZeppelin Contracts (`ERC20`, `SafeERC20`)
- Hardhat 3, TypeScript, ethers.js
- Mocha and Chai
- Node.js and npm

## Project structure

```text
Tokenizer/
├── code/
│   ├── Token42.sol
│   └── MultiSigWallet.sol
├── deployment/
│   ├── deploy.ts
│   ├── transfer.ts
│   ├── check-balance.ts
│   ├── deploy-multisig.ts
│   ├── transfer-multisig.ts
│   ├── deploy-multisig-sepolia.ts
│   ├── fund-multisig-sepolia.ts
│   ├── propose-multisig-sepolia.ts
│   ├── execute-multisig-sepolia.ts
│   └── multisig-arguments.ts
├── documentation/
│   └── deployment.md
├── test/
│   ├── Token42.test.ts
│   └── MultiSigWallet.test.ts
├── .env.example
├── .gitignore
├── Makefile
├── hardhat.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

The tree lists the scripts used in this project; check your working tree before committing. Generated folders such as `node_modules/`, `artifacts/`, and `cache/` are omitted.

## Installation

Prerequisites: Node.js compatible with Hardhat 3, npm, and Git.

```bash
git clone <repository-url>
cd Tokenizer
npm ci
```

Replace `<repository-url>` with the actual repository URL.

## Environment configuration

```bash
cp .env.example .env
```

Set these values in `.env`:

```dotenv
SEPOLIA_RPC_URL=
SEPOLIA_PRIVATE_KEY=
ETHERSCAN_API_KEY=
MULTISIG_OWNER_1=
MULTISIG_OWNER_2=
MULTISIG_OWNER_3=
```

- `SEPOLIA_RPC_URL`: Sepolia HTTPS RPC endpoint from [Alchemy](https://dashboard.alchemy.com/) or another provider. Check that its chain ID is **11155111**, not mainnet's **1**.
- `SEPOLIA_PRIVATE_KEY`: private key of a **dedicated test-only account** holding Sepolia ETH for gas. Never use Hardhat's publicly known development keys on Sepolia.
- `ETHERSCAN_API_KEY`: key from [Etherscan](https://etherscan.io/myapikey) for source verification.
- `MULTISIG_OWNER_1`, `_2`, `_3`: **public** Ethereum addresses of three different owners. Only the deployer private key is needed for multisig deployment; other owners sign their own confirmations separately.

Never commit `.env`, private keys, recovery phrases, or API credentials. Keep `.env.example` free of real secrets. Sepolia ETH has no monetary value; obtain it from a testnet faucet.

## Compile and test

```bash
npx hardhat compile
npx hardhat test
```

Last recorded test run: **14 passing** (3 `Token42` tests and 11 `MultiSigWallet` tests). Coverage includes token identity, initial supply and transfers; multisig owners, funding, confirmation threshold, successful transfer, duplicate confirmations, unauthorized callers, repeated execution, revocation, duplicate owners and insufficient funds.

`No contracts to compile` means the compiled sources are unchanged.

## Local deployment and transfer

Start a persistent local node in terminal 1:

```bash
npx hardhat node
```

In terminal 2:

```bash
npx hardhat run deployment/deploy.ts --network localhost
npx hardhat run deployment/transfer.ts --network localhost
```

The transfer script uses a local contract address: ensure it matches the address printed by the deployment script. Restarting the node resets its state.

### Local multisig demonstration

With the local node still running:

```bash
npx hardhat run deployment/deploy-multisig.ts --network localhost
npx hardhat run deployment/transfer-multisig.ts --network localhost
```

The first script deploys a fresh token and multisig and funds the wallet with 1,000 42TK. The second demonstrates the 2-of-3 confirmation workflow. Ensure the hard-coded local addresses match the deployed contracts and start from the expected fresh state.

## Sepolia deployment

**These commands send real testnet transactions and consume Sepolia ETH.** Do not rerun them simply to inspect the existing deployments.

Deploy a new Token42 contract:

```bash
npx hardhat run deployment/deploy.ts --network sepolia
```

Deploy a new multisig pointing to the **existing** Token42 address, using the three owner addresses from `.env`:

```bash
npx hardhat run deployment/deploy-multisig-sepolia.ts --network sepolia
```

Fund the already deployed multisig with tokens:

```bash
npx hardhat run deployment/fund-multisig-sepolia.ts --network sepolia
```

**Warning:** the funding script transfers another 1,000 42TK each time it is run. Verify addresses and balances before using it.

### Propose, confirm and execute a multisig transfer

1. acc1 proposes and confirms a transfer using:

   ```bash
   npx hardhat run deployment/propose-multisig-sepolia.ts --network sepolia
   ```

2. acc2 selects his account on **Sepolia** in MetaMask and uses the verified multisig's [Write Contract interface](https://sepolia.etherscan.io/address/0xC283b91B76391CCa938D12e11ff8d2432e836D6F#writeContract) to call `confirmTransaction(transactionId)`. This does **not** require storing acc2's private key in the project.
3. Once the proposal has at least two confirmations, acc1 can execute it:

   ```bash
   npx hardhat run deployment/execute-multisig-sepolia.ts --network sepolia
   ```

**Important:** the example scripts use fixed addresses and the demonstration proposal ID **0**. They are not generic reusable transaction managers. Inspect the actual proposal ID, destination, amount and `executed` flag before running. Do not rerun the execution of proposal 0 after it has succeeded.

## Source verification

Both deployed contracts are already verified on Etherscan. To verify a **new** deployment, use the corresponding address and original constructor arguments.

Token42 has no explicit constructor arguments:

```bash
npx hardhat verify --network sepolia <TOKEN_ADDRESS>
```

For MultiSigWallet, `deployment/multisig-arguments.ts` exports the token address, owner array and confirmation threshold:

```bash
npx hardhat verify --network sepolia \
  --constructor-args-path deployment/multisig-arguments.ts \
  <MULTISIG_ADDRESS>
```

The constructor arguments and compiler settings must match the deployed contract. The verified source is available on [Etherscan](https://sepolia.etherscan.io/address/0xC283b91B76391CCa938D12e11ff8d2432e836D6F#code).

## Contract functionality

### Token42 (ERC-20)

- `balanceOf(address)`: token balance
- `transfer(address,uint256)`: transfer tokens
- `approve(address,uint256)`: approve an allowance
- `transferFrom(address,address,uint256)`: transfer using allowance
- `totalSupply()`: total supply

### MultiSigWallet (bonus)

- `submitTransaction(to, amount)`: propose an ERC-20 transfer; does **not** automatically confirm it
- `confirmTransaction(id)`: add one owner's confirmation
- `revokeConfirmation(id)`: withdraw one's confirmation before execution
- `executeTransaction(id)`: execute once the 2-of-3 threshold is met
- `getOwners()`, `getBalance()`, `getTransactionCount()`: inspect wallet state
- `transactions(id)`, `isConfirmed(id, owner)`: inspect proposal and approvals

The wallet only controls tokens **deposited at its address**. It does not impose multisig approval on unrelated holders of 42TK.

## Security and limitations

- Uses OpenZeppelin ERC-20 and SafeERC20 for token interactions.
- Requires distinct authorized owners and prevents duplicate approvals and repeat execution.
- Updates execution state before calling the token contract.
- Keeps secrets outside tracked source files.
- Tested on a public **testnet** only; **not audited** and not intended for production custody.
- The sample deployment and interaction scripts contain fixed demonstration addresses and amounts. Review them before reuse.

## Documentation and resources

- `documentation/deployment.md`: deployment notes
- [Ethereum](https://ethereum.org/)
- [Solidity](https://docs.soliditylang.org/)
- [Hardhat](https://hardhat.org/)
- [OpenZeppelin](https://docs.openzeppelin.com/contracts/)
- [Sepolia Etherscan](https://sepolia.etherscan.io/)

## Author

Maxime Gayout  
42 School