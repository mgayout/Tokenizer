import hre from "hardhat";

async function main() {

  // Connexion à la blockchain
  const { ethers } = await hre.network.create();

  // Récupération du compte de déploiement
  const [owner] = await ethers.getSigners();

  console.log("Compte de déploiement :", owner.address);

  // Déploiement du smart contract
  const token = await ethers.deployContract("Token42");

  // Attendre la confirmation du déploiement
  await token.waitForDeployment();

  // Récupération de l'adresse du contrat
  const address = await token.getAddress();

  console.log("Token42 déployé à :", address);

  // Vérification du token
  const name = await token.name();
  const symbol = await token.symbol();
  const balance = await token.balanceOf(owner.address);

  console.log("Nom :", name);
  console.log("Symbole :", symbol);
  console.log("Balance :", ethers.formatUnits(balance, 18));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});