import { sepoliaConfig } from "./config.js";
import hre from "hardhat";

async function main() {

  const { ethers } = await hre.network.create();

  // Récupération des comptes
  const [owner, receiver] = await ethers.getSigners();

  // Adresse du contrat déployé
  const tokenAddress = sepoliaConfig.tokenAddress;

  // Connexion au contrat existant
  const token = await ethers.getContractAt(
    "Token42",
    tokenAddress
  );

  // Montant à transférer
  const amount = ethers.parseUnits("100", 18);

  // Soldes avant transfert
  console.log("=== AVANT TRANSFERT ===");

  console.log(
    "Owner :",
    ethers.formatUnits(await token.balanceOf(owner.address), 18)
  );

  console.log(
    "Receiver :",
    ethers.formatUnits(await token.balanceOf(receiver.address), 18)
  );

  // Transfert
  const tx = await token.transfer(receiver.address, amount);

  await tx.wait();

  console.log("\nTransaction :", tx.hash);

  // Soldes après transfert
  console.log("\n=== APRÈS TRANSFERT ===");

  console.log(
    "Owner :",
    ethers.formatUnits(await token.balanceOf(owner.address), 18)
  );

  console.log(
    "Receiver :",
    ethers.formatUnits(await token.balanceOf(receiver.address), 18)
  );

}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});