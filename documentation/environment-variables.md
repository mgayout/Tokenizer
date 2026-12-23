# Environment Variables Setup Guide

This guide explains how **any evaluator or developer** can configure Tokenizer without using another person's accounts, API credentials, contract addresses, or deployment history.

## 1. Create your local environment file

From the repository root:

```bash
cp .env.example .env
```

Edit `.env` locally. **Never commit `.env`, private keys, wallet recovery phrases, or API keys.** Confirm `.gitignore` ignores `.env`.

For local compilation and unit tests, no public-network credentials should be necessary:

```bash
npm ci
npx hardhat compile
npx hardhat test
```

## 2. Variable reference

| Variable | Where to get it | When it is needed |
| --- | --- | --- |
| `SEPOLIA_RPC_URL` | Create an Ethereum **Sepolia** RPC endpoint in an Alchemy application or another provider | Before any Sepolia network operation |
| `SEPOLIA_PRIVATE_KEY` | Export the private key of a **dedicated test-only** Ethereum account from MetaMask | Before signed Sepolia transactions |
| `ETHERSCAN_API_KEY` | Create an API key in the Etherscan API dashboard | For source verification |
| `SEPOLIA_TOKEN_ADDRESS` | Copy the address printed by the user's own token deployment script | After deploying the token |
| `SEPOLIA_MULTISIG_ADDRESS` | Copy the address printed by the user's own multisig deployment script | After deploying the multisig |
| `MULTISIG_OWNER_1` | Public address of owner account 1 in MetaMask | Before deploying the multisig |
| `MULTISIG_OWNER_2` | Public address of owner account 2 in MetaMask | Before deploying the multisig |
| `MULTISIG_OWNER_3` | Public address of owner account 3 in MetaMask | Before deploying the multisig |
| `MULTISIG_REQUIRED_CONFIRMATIONS` | Choose a positive integer no greater than the number of distinct owners; e.g. `2` for 2-of-3 | Before deploying the multisig |
| `MULTISIG_RECEIVER_ADDRESS` | Public address of the intended recipient, copied from a wallet | Before proposing a transfer |
| `LOCAL_TOKEN_ADDRESS` | Copy the token address printed by a deployment on the current Hardhat local node | After local deployment |
| `LOCAL_MULTISIG_ADDRESS` | Copy the multisig address printed by a deployment on the current Hardhat local node | After local deployment |

## 3. Get a Sepolia RPC endpoint

1. Open the [Alchemy dashboard](https://dashboard.alchemy.com/) and sign in or create an account.
2. Create or select an Ethereum application and choose **Sepolia**, not Ethereum Mainnet.
3. Copy the application's HTTPS RPC endpoint.
4. Put the full URL into `SEPOLIA_RPC_URL` in your local `.env`.

The endpoint typically begins with `https://eth-sepolia.g.alchemy.com/v2/` and contains an API credential. Do not publish the complete URL. **Sepolia chain ID is `11155111`; mainnet is `1`.**

To check the chain ID without printing the URL:

```bash
node -r dotenv/config -e '
const { JsonRpcProvider } = require("ethers");
(async () => {
  const provider = new JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
  console.log("Chain ID:", (await provider.getNetwork()).chainId.toString());
})().catch(e => { console.error(e.message); process.exitCode = 1; });
'
```

Expected: `Chain ID: 11155111`.

## 4. Prepare a testnet wallet and private key

1. Install MetaMask from its official website and create a **dedicated test-only wallet/account**.
2. Select the account intended to deploy contracts.
3. Open its account details and find the option to reveal/export that **account's private key**. UI labels may differ by version.
4. Store the key **only** in `SEPOLIA_PRIVATE_KEY` in your local `.env` (or use a secure Hardhat keystore).
5. Fund that public account address with **Sepolia test ETH** from a testnet faucet. Test ETH pays transaction fees and has no real monetary value.

A private key is **not** the same as a public account address. Never share it, paste it in a chat, or commit it. Do not export the recovery phrase when you only need a single account's key. Never use Hardhat's public local development private keys on Sepolia.

## 5. Get an Etherscan API key

1. Open [Etherscan API keys](https://etherscan.io/myapikey).
2. Sign in or register.
3. Create a new API key and store it locally as `ETHERSCAN_API_KEY`.

This key is needed to verify contract source code on Etherscan, not for local unit tests.

## 6. Set up multisig owners and recipient

1. Create or select **three distinct Ethereum test accounts** in MetaMask.
2. Copy each account's **public address**, not its private key.
3. Assign the addresses to `MULTISIG_OWNER_1`, `MULTISIG_OWNER_2` and `MULTISIG_OWNER_3`.
4. Set `MULTISIG_REQUIRED_CONFIRMATIONS=2` for a 2-of-3 wallet.
5. Set `MULTISIG_RECEIVER_ADDRESS` to the public address intended to receive tokens. This may be a separate test account.

Each owner who sends an on-chain confirmation needs Sepolia ETH for gas. The multisig deployment itself only needs the deployer's private key; other owners can sign later with their own wallets.

## 7. Get public contract addresses from your own deployment

### Sepolia token address

Once RPC and the funded deployer are configured:

```bash
npx hardhat run deployment/deploy.ts --network sepolia
```

Copy the token address **printed by your run** into `SEPOLIA_TOKEN_ADDRESS`.

### Sepolia multisig address

Configure the owner addresses and threshold. Ensure the multisig deployment script reads **your token address and owners**, not fixed example addresses. Then run:

```bash
npx hardhat run deployment/deploy-multisig-sepolia.ts --network sepolia
```

Copy the wallet address printed by your run into `SEPOLIA_MULTISIG_ADDRESS`.

**Both commands send transactions and consume Sepolia ETH.** Each new deployment may have a different address. Do not run them repeatedly just to retrieve an old address.

## 8. Get local contract addresses

Start a persistent Hardhat node in terminal 1:

```bash
npx hardhat node
```

In terminal 2:

```bash
npx hardhat run deployment/deploy-multisig.ts --network localhost
```

Copy the printed token and multisig addresses into `LOCAL_TOKEN_ADDRESS` and `LOCAL_MULTISIG_ADDRESS`. These addresses only refer to the current local chain state. Restarting the node resets that state.

## 9. Recommended order

1. **Local testing:** `npm ci`, `npx hardhat compile`, `npx hardhat test`.
2. **Testnet access:** set `SEPOLIA_RPC_URL` and `SEPOLIA_PRIVATE_KEY`, confirm the network and fund the deployer.
3. **Owners:** set the three owner addresses and approval threshold.
4. **Token deployment:** deploy and fill `SEPOLIA_TOKEN_ADDRESS`.
5. **Multisig deployment:** deploy and fill `SEPOLIA_MULTISIG_ADDRESS`.
6. **Transfer demonstration:** set the recipient and ensure a second owner can confirm independently.
7. **Verification:** set `ETHERSCAN_API_KEY` and supply the exact constructor arguments from the user's deployment.


## 10. Reproducibility checklist

- `.env` is ignored by Git; `.env.example` contains no real secrets.
- The project compiles and its tests run with `npm ci` and `npx hardhat test`.
- Every deployment script reads the evaluator's own addresses instead of hard-coded historical addresses.
- Scripts display newly deployed addresses and later scripts use those values.
- A transfer script uses the **actual proposal ID**, not a permanently hard-coded `0`.
- A second owner signs independently and never needs to reveal their private key to the deployer.
- No historical personal wallet, contract address, transaction hash, RPC API token or private key appears in tracked documentation.

**Important:** documentation alone does not remove hard-coded addresses from existing TypeScript scripts. Audit and refactor those scripts before claiming that the entire repository is fully reusable.