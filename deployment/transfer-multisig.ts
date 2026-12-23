import hre from "hardhat";

async function main() {
  const { ethers } = await hre.network.create();

  // Comptes de notre blockchain locale
  const [acc1, acc2, acc3, receiver] =
    await ethers.getSigners();

  // Adresses des contrats locaux
  const tokenAddress =
    "0x5FbDB2315678afecb367f032d93F642f64180aa3";

  const walletAddress =
    "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

  // Connexion aux contrats existants
  const token = await ethers.getContractAt(
    "Token42",
    tokenAddress
  );

  const wallet = await ethers.getContractAt(
    "MultiSigWallet",
    walletAddress
  );

  const amount = ethers.parseUnits("100", 18);

  console.log("=== AVANT TRANSFERT ===");

  console.log(
    "MultiSig :",
    ethers.formatUnits(await wallet.getBalance(), 18)
  );

  console.log(
    "Receiver :",
    ethers.formatUnits(
      await token.balanceOf(receiver.address),
      18
    )
  );

  // 1. acc1 propose le transfert
  const transactionId = await wallet.getTransactionCount();

  await (
    await wallet.connect(acc1).submitTransaction(
      receiver.address,
      amount
    )
  ).wait();

  console.log("\nTransaction proposée :", transactionId);

  // 2. acc1 confirme
  await (
    await wallet.connect(acc1).confirmTransaction(
      transactionId
    )
  ).wait();

  console.log("acc1 a confirmé.");

  // 3. Vérifier qu'une confirmation ne suffit pas
  try {
    await (
      await wallet.connect(acc1).executeTransaction(
        transactionId
      )
    ).wait();

    throw new Error(
      "ERREUR : transfert exécuté avec une seule confirmation"
    );

  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes(
        "ERREUR : transfert exécuté"
      )
    ) {
      throw error;
    }

    console.log(
      "Transfert bloqué : une seule confirmation."
    );
  }

  // 4. acc2 confirme
  await (
    await wallet.connect(acc2).confirmTransaction(
      transactionId
    )
  ).wait();

  console.log("acc2 a confirmé.");

  // 5. acc1 exécute le transfert
  const tx = await wallet.connect(acc1).executeTransaction(
    transactionId
  );

  await tx.wait();

  console.log("\nTransaction exécutée :", tx.hash);

  // 6. Vérifier les soldes
  console.log("\n=== APRÈS TRANSFERT ===");

  const walletBalance = await wallet.getBalance();

  const receiverBalance = await token.balanceOf(
    receiver.address
  );

  console.log(
    "MultiSig :",
    ethers.formatUnits(walletBalance, 18)
  );

  console.log(
    "Receiver :",
    ethers.formatUnits(receiverBalance, 18)
  );

  const transaction = await wallet.transactions(
    transactionId
  );

  console.log(
    "Confirmations :",
    transaction.confirmations.toString()
  );

  console.log("Exécutée :", transaction.executed);

  if (
    walletBalance !== ethers.parseUnits("900", 18) ||
    receiverBalance !== amount ||
    !transaction.executed
  ) {
    throw new Error("Vérification finale échouée");
  }

  console.log("\n✅ Transfert multisignature réussi !");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});