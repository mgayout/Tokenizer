import hre from "hardhat";

async function main() {
  const { ethers } = await hre.network.create();

  const walletAddress =
    "0xC283b91B76391CCa938D12e11ff8d2432e836D6F";

  const tokenAddress =
    "0xaAf95692687f6390255f517330B528d477f95D77";

  const receiverAddress =
    "0x7c8653A2af3f18219D73EE353e69b57AD07Cd1b5";

  const transactionId = 0;

  const [alice] = await ethers.getSigners();

  const wallet = await ethers.getContractAt(
    "MultiSigWallet",
    walletAddress
  );

  const token = await ethers.getContractAt(
    "Token42",
    tokenAddress
  );

  // Vérifier la transaction avant exécution
  const transaction = await wallet.transactions(transactionId);

  console.log("Compte :", alice.address);
  console.log("Confirmations :", transaction.confirmations.toString());
  console.log("Déjà exécutée :", transaction.executed);

  if (transaction.executed) {
    throw new Error("Transaction déjà exécutée");
  }

  if (transaction.confirmations < 2n) {
    throw new Error("Confirmations insuffisantes");
  }

  const expectedAmount = ethers.parseUnits("100", 18);

  if (
    transaction.to.toLowerCase() !== receiverAddress.toLowerCase() ||
    transaction.amount !== expectedAmount
  ) {
    throw new Error("Destinataire ou montant inattendu");
  }

  // Exécuter le transfert
  const tx = await wallet.executeTransaction(transactionId);

  await tx.wait();

  console.log("Transaction exécutée :", tx.hash);

  // Vérifier les résultats
  const walletBalance = await wallet.getBalance();

  const receiverBalance = await token.balanceOf(receiverAddress);

  const updatedTransaction = await wallet.transactions(transactionId);

  console.log(
    "Solde MultiSig :",
    ethers.formatUnits(walletBalance, 18)
  );

  console.log(
    "Solde Charlie :",
    ethers.formatUnits(receiverBalance, 18)
  );

  console.log("Exécutée :", updatedTransaction.executed);

  if (!updatedTransaction.executed) {
    throw new Error("La transaction n'est pas marquée comme exécutée");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});