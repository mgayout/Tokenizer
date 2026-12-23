import { sepoliaConfig } from "./config.js";
import hre from "hardhat";

async function main() {
  const { ethers } = await hre.network.create();

  const walletAddress = sepoliaConfig.walletAddress;
  const receiverAddress = sepoliaConfig.receiverAddress;

  const [acc1] = await ethers.getSigners();

  const wallet = await ethers.getContractAt(
    "MultiSigWallet",
    walletAddress
  );

  const amount = ethers.parseUnits("100", 18);

  // Récupérer l'identifiant de la prochaine proposition
  const transactionId = await wallet.getTransactionCount();

  console.log("acc1 :", acc1.address);
  console.log("Destinataire :", receiverAddress);
  console.log("Montant : 100 42TK");

  // acc1 propose le transfert
  const tx = await wallet.submitTransaction(
    receiverAddress,
    amount
  );

  await tx.wait();

  console.log("Proposition créée :", transactionId.toString());
  console.log("Transaction hash :", tx.hash);

  // acc1 confirme
  const confirmTx = await wallet.confirmTransaction(
    transactionId
  );

  await confirmTx.wait();

  console.log("Confirmation acc1 :", confirmTx.hash);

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