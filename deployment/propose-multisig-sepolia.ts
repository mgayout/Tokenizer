import hre from "hardhat";

async function main() {
  const { ethers } = await hre.network.create();

  const walletAddress =
    "0xC283b91B76391CCa938D12e11ff8d2432e836D6F";

  const receiverAddress =
    "0x7c8653A2af3f18219D73EE353e69b57AD07Cd1b5";

  const [alice] = await ethers.getSigners();

  const wallet = await ethers.getContractAt(
    "MultiSigWallet",
    walletAddress
  );

  const amount = ethers.parseUnits("100", 18);

  // Récupérer l'identifiant de la prochaine proposition
  const transactionId = await wallet.getTransactionCount();

  console.log("Alice :", alice.address);
  console.log("Destinataire :", receiverAddress);
  console.log("Montant : 100 42TK");

  // Alice propose le transfert
  const tx = await wallet.submitTransaction(
    receiverAddress,
    amount
  );

  await tx.wait();

  console.log("Proposition créée :", transactionId.toString());
  console.log("Transaction hash :", tx.hash);

  // Alice confirme
  const confirmTx = await wallet.confirmTransaction(
    transactionId
  );

  await confirmTx.wait();

  console.log("Confirmation Alice :", confirmTx.hash);

  // Vérifier le nombre de confirmations
  const transaction = await wallet.transactions(transactionId);

  console.log(
    "Confirmations :",
    transaction.confirmations.toString(),
    "/ 2"
  );

  console.log("Exécutée :", transaction.executed);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});