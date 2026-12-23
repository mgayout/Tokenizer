import hre from "hardhat";
import { readFile } from "node:fs/promises";
import { requiredEnv } from "./config.js";

const DEPLOYMENT_FILE =
  "deployment/addresses.sepolia.json";

async function main() {
  const { ethers, networkName } = await hre.network.create();

  // 1. Verify network
  if (networkName !== "sepolia") {
    throw new Error("This script must run on Sepolia");
  }

  // 2. Read deployed contract addresses
  const content = await readFile(
    DEPLOYMENT_FILE,
    "utf-8"
  );

  const deployment = JSON.parse(content);

  if (deployment.network !== "sepolia") {
    throw new Error("Invalid deployment network");
  }

  if (!deployment.tokenAddress || !deployment.multisigAddress) {
    throw new Error(
      "Missing deployed contract addresses"
    );
  }

  const tokenAddress = ethers.getAddress(
    deployment.tokenAddress
  );

  const walletAddress = ethers.getAddress(
    deployment.multisigAddress
  );

  // 3. Verify contracts exist
  const tokenCode = await ethers.provider.getCode(tokenAddress);
  const walletCode = await ethers.provider.getCode(walletAddress);

  if (tokenCode === "0x" || walletCode === "0x") {
    throw new Error("Deployed contracts not found");
  }

  // 4. Connect to contracts
  const token = await ethers.getContractAt(
    "Token42",
    tokenAddress
  );

  const wallet = await ethers.getContractAt(
    "MultiSigWallet",
    walletAddress
  );

  // Verify wallet uses this token
  const walletToken = await wallet.token();

  if (walletToken.toLowerCase() !== tokenAddress.toLowerCase()) {
    throw new Error(
      "Multisig is configured with a different token"
    );
  }

  // 5. Read configurable amount
  const amountString = requiredEnv("MULTISIG_FUND_AMOUNT");

  if (!/^\d+(\.\d+)?$/.test(amountString)) {
    throw new Error("Invalid funding amount");
  }

  const decimals = await token.decimals();

  const amount = ethers.parseUnits(
    amountString,
    Number(decimals)
  );

  if (amount <= 0n) {
    throw new Error("Funding amount must be positive");
  }

  // 6. Check sender balance
  const [sender] = await ethers.getSigners();

  const senderBalance = await token.balanceOf(
    sender.address
  );

  if (senderBalance < amount) {
    throw new Error(
      "Insufficient token balance"
    );
  }

  const walletBalanceBefore = await wallet.getBalance();

  console.log("Network :", networkName);
  console.log("Sender :", sender.address);
  console.log("Token :", tokenAddress);
  console.log("Multisig :", walletAddress);
  console.log("Amount :", amountString);

  console.log(
    "Multisig balance before :",
    ethers.formatUnits(walletBalanceBefore, decimals)
  );

  // 7. Transfer tokens
  const tx = await token.transfer(
    walletAddress,
    amount
  );

  await tx.wait();

  console.log("Transaction :", tx.hash);

  // 8. Verify transfer
  const walletBalanceAfter = await wallet.getBalance();

  console.log(
    "Multisig balance after :",
    ethers.formatUnits(walletBalanceAfter, decimals)
  );

  if (walletBalanceAfter !== walletBalanceBefore + amount) {
    throw new Error(
      "Funding balance verification failed"
    );
  }

  console.log("Multisig funding successful!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});