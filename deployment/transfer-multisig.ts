import hre from "hardhat";
import { readFile } from "node:fs/promises";

async function main() {
  const { ethers, networkName } = await hre.network.create();

  if (networkName !== "localhost") {
    throw new Error(
      "This script must only run on localhost"
    );
  }

  // 1. Read deployment addresses
  const content = await readFile(
    "deployment/addresses.local.json",
    "utf-8"
  );

  const deployment = JSON.parse(content);

  const tokenAddress = ethers.getAddress(
    deployment.tokenAddress
  );

  const walletAddress = ethers.getAddress(
    deployment.multisigAddress
  );

  // 2. Get local accounts
  const [acc1, acc2, , receiver] =
    await ethers.getSigners();

  // 3. Connect to deployed contracts
  const token = await ethers.getContractAt(
    "Token42",
    tokenAddress
  );

  const wallet = await ethers.getContractAt(
    "MultiSigWallet",
    walletAddress
  );

  // Check contracts exist on the running node
  if (
    (await ethers.provider.getCode(tokenAddress)) === "0x" ||
    (await ethers.provider.getCode(walletAddress)) === "0x"
  ) {
    throw new Error(
      "Contracts not found. Run make local-multisig first."
    );
  }

  const amount = ethers.parseUnits("100", 18);

  const walletBalanceBefore = await wallet.getBalance();
  const receiverBalanceBefore = await token.balanceOf(
    receiver.address
  );

  console.log("=== BEFORE TRANSFER ===");

  console.log(
    "MultiSig :",
    ethers.formatUnits(walletBalanceBefore, 18)
  );

  console.log(
    "Receiver :",
    ethers.formatUnits(receiverBalanceBefore, 18)
  );

  // 4. Submit transaction
  const transactionId = await wallet.getTransactionCount();

  await (
    await wallet.connect(acc1).submitTransaction(
      receiver.address,
      amount
    )
  ).wait();

  console.log(
    "\nTransaction proposed :",
    transactionId.toString()
  );

  // 5. First confirmation
  await (
    await wallet.connect(acc1).confirmTransaction(
      transactionId
    )
  ).wait();

  console.log("Account 1 confirmed.");

  // 6. Check one confirmation is insufficient
  let blocked = false;

  try {
    const tx = await wallet.connect(acc1)
      .executeTransaction(transactionId);

    await tx.wait();
  } catch (error) {
    const message = String(error);

    if (message.includes("Not enough confirmations")) {
      blocked = true;
    } else {
      throw error;
    }
  }

  if (!blocked) {
    throw new Error(
      "Security check failed: execution was not rejected."
    );
  }

  console.log("Transfer blocked with one confirmation.");

  // 7. Second confirmation
  await (
    await wallet.connect(acc2).confirmTransaction(
      transactionId
    )
  ).wait();

  console.log("Account 2 confirmed.");

  // 8. Execute transaction
  const tx = await wallet.connect(acc1)
    .executeTransaction(transactionId);

  await tx.wait();

  console.log("\nTransaction executed :", tx.hash);

  // 9. Verify balances
  const walletBalanceAfter = await wallet.getBalance();

  const receiverBalanceAfter = await token.balanceOf(
    receiver.address
  );

  const transaction = await wallet.transactions(
    transactionId
  );

  console.log("\n=== AFTER TRANSFER ===");

  console.log(
    "MultiSig :",
    ethers.formatUnits(walletBalanceAfter, 18)
  );

  console.log(
    "Receiver :",
    ethers.formatUnits(receiverBalanceAfter, 18)
  );

  console.log(
    "Confirmations :",
    transaction.confirmations.toString()
  );

  console.log("Executed :", transaction.executed);

  // Verify balance changes instead of fixed final balances
  if (
    walletBalanceAfter !== walletBalanceBefore - amount ||
    receiverBalanceAfter !== receiverBalanceBefore + amount ||
    !transaction.executed ||
    transaction.confirmations < 2n
  ) {
    throw new Error(
      "Final multisig verification failed"
    );
  }

  console.log("\nMultisig transfer successful!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});