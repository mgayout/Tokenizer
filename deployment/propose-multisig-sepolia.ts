import hre from "hardhat";
import { readFile } from "node:fs/promises";

import {
  requiredAddress,
  requiredEnv
} from "./config.js";

const DEPLOYMENT_FILE =
  "deployment/addresses.sepolia.json";

async function main() {
  const { ethers, networkName } = await hre.network.create();

  // 1. Verify network
  if (networkName !== "sepolia") {
    throw new Error("This script must run on Sepolia");
  }

  // 2. Read deployment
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

  // 3. Read configurable recipient
  const receiverAddress = requiredAddress(
    "MULTISIG_RECEIVER_ADDRESS"
  );

  // 4. Read configurable amount
  const amountString = requiredEnv(
    "MULTISIG_TRANSFER_AMOUNT"
  );

  if (!/^\d+(\.\d+)?$/.test(amountString)) {
    throw new Error("Invalid transfer amount");
  }

  // 5. Verify contracts exist
  if (
    (await ethers.provider.getCode(tokenAddress)) === "0x" ||
    (await ethers.provider.getCode(walletAddress)) === "0x"
  ) {
    throw new Error("Contracts not found on Sepolia");
  }

  // 6. Connect to contracts
  const token = await ethers.getContractAt(
    "Token42",
    tokenAddress
  );

  const wallet = await ethers.getContractAt(
    "MultiSigWallet",
    walletAddress
  );

  // Verify wallet uses the expected token
  const walletToken = await wallet.token();

  if (
    walletToken.toLowerCase() !== tokenAddress.toLowerCase()
  ) {
    throw new Error("Multisig token mismatch");
  }

  const decimals = await token.decimals();

  const amount = ethers.parseUnits(
    amountString,
    Number(decimals)
  );

  if (amount <= 0n) {
    throw new Error("Transfer amount must be positive");
  }

  // 7. Verify proposer is an owner
  const [proposer] = await ethers.getSigners();

  if (!(await wallet.isOwner(proposer.address))) {
    throw new Error(
      "The configured account is not a multisig owner"
    );
  }

  // 8. Check available balance
  const walletBalance = await wallet.getBalance();

  if (walletBalance < amount) {
    throw new Error(
      "Insufficient multisig token balance"
    );
  }

  // 9. Read next proposal ID
  const transactionId = await wallet.getTransactionCount();

  console.log("Network :", networkName);
  console.log("Multisig :", walletAddress);
  console.log("Proposer :", proposer.address);
  console.log("Recipient :", receiverAddress);
  console.log("Amount :", amountString);
  console.log("Proposal ID :", transactionId.toString());

  // 10. Submit proposal
  const tx = await wallet.submitTransaction(
    receiverAddress,
    amount
  );

  await tx.wait();

  console.log("Proposal transaction :", tx.hash);

  // 11. First confirmation
  const confirmationTx = await wallet.confirmTransaction(
    transactionId
  );

  await confirmationTx.wait();

  console.log(
    "Confirmation transaction :",
    confirmationTx.hash
  );

  // 12. Verify proposal state
  const transaction = await wallet.transactions(
    transactionId
  );

  if (
    transaction.to.toLowerCase() !==
      receiverAddress.toLowerCase() ||
    transaction.amount !== amount ||
    transaction.executed ||
    transaction.confirmations !== 1n
  ) {
    throw new Error(
      "Proposal verification failed"
    );
  }

  console.log(
    "Confirmations :",
    transaction.confirmations.toString()
  );

  console.log("Executed :", transaction.executed);

  console.log(
    "Proposal created successfully. " +
    "A second owner must confirm it."
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});