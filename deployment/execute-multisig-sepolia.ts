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

  // 2. Read deployed addresses
  const content = await readFile(
    DEPLOYMENT_FILE,
    "utf-8"
  );

  const deployment = JSON.parse(content);

  if (
    deployment.network !== "sepolia" ||
    !deployment.tokenAddress ||
    !deployment.multisigAddress
  ) {
    throw new Error("Invalid Sepolia deployment file");
  }

  const tokenAddress = ethers.getAddress(
    deployment.tokenAddress
  );

  const walletAddress = ethers.getAddress(
    deployment.multisigAddress
  );

  // 3. Read proposal ID
  const idString = requiredEnv(
    "MULTISIG_TRANSACTION_ID"
  );

  if (!/^\d+$/.test(idString)) {
    throw new Error(
      "MULTISIG_TRANSACTION_ID must be a non-negative integer"
    );
  }

  const transactionId = BigInt(idString);

  // 4. Verify contracts exist
  if (
    (await ethers.provider.getCode(tokenAddress)) === "0x" ||
    (await ethers.provider.getCode(walletAddress)) === "0x"
  ) {
    throw new Error("Contracts not found on Sepolia");
  }

  // 5. Connect to contracts
  const token = await ethers.getContractAt(
    "Token42",
    tokenAddress
  );

  const wallet = await ethers.getContractAt(
    "MultiSigWallet",
    walletAddress
  );

  // Verify wallet token
  if (
    (await wallet.token()).toLowerCase() !==
    tokenAddress.toLowerCase()
  ) {
    throw new Error("Multisig token mismatch");
  }

  // 6. Verify proposal exists
  const transactionCount =
    await wallet.getTransactionCount();

  if (transactionId >= transactionCount) {
    throw new Error("Proposal does not exist");
  }

  // 7. Read proposal
  const transaction = await wallet.transactions(
    transactionId
  );

  if (transaction.executed) {
    throw new Error("Proposal already executed");
  }

  const requiredConfirmations =
    await wallet.requiredConfirmations();

  if (
    transaction.confirmations < requiredConfirmations
  ) {
    throw new Error(
      "Not enough confirmations to execute proposal"
    );
  }

  // 8. Verify executor
  const [executor] = await ethers.getSigners();

  if (!(await wallet.isOwner(executor.address))) {
    throw new Error(
      "The configured account is not a multisig owner"
    );
  }

  // 9. Read balances before execution
  const walletBalanceBefore = await wallet.getBalance();

  const receiverBalanceBefore = await token.balanceOf(
    transaction.to
  );

  if (walletBalanceBefore < transaction.amount) {
    throw new Error("Insufficient multisig balance");
  }

  const decimals = await token.decimals();

  console.log("=== PROPOSAL ===");
  console.log("Network :", networkName);
  console.log("Multisig :", walletAddress);
  console.log("Executor :", executor.address);
  console.log("Proposal ID :", transactionId.toString());
  console.log("Recipient :", transaction.to);

  console.log(
    "Amount :",
    ethers.formatUnits(transaction.amount, decimals)
  );

  console.log(
    "Confirmations :",
    transaction.confirmations.toString(),
    "/",
    requiredConfirmations.toString()
  );

  console.log("Executed :", transaction.executed);

  // 10. Execute proposal
  const tx = await wallet.executeTransaction(
    transactionId
  );

  await tx.wait();

  console.log("\nExecution transaction :", tx.hash);

  // 11. Verify final state
  const updatedTransaction = await wallet.transactions(
    transactionId
  );

  const walletBalanceAfter = await wallet.getBalance();

  const receiverBalanceAfter = await token.balanceOf(
    transaction.to
  );

  if (!updatedTransaction.executed) {
    throw new Error(
      "Proposal was not marked as executed"
    );
  }

  if (
    walletBalanceAfter !==
      walletBalanceBefore - transaction.amount ||
    receiverBalanceAfter !==
      receiverBalanceBefore + transaction.amount
  ) {
    throw new Error(
      "Token balance verification failed"
    );
  }

  console.log("\n=== RESULT ===");

  console.log(
    "Multisig balance :",
    ethers.formatUnits(walletBalanceAfter, decimals)
  );

  console.log(
    "Recipient balance :",
    ethers.formatUnits(receiverBalanceAfter, decimals)
  );

  console.log("Executed :", updatedTransaction.executed);

  console.log("\nMultisig transfer successful!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});