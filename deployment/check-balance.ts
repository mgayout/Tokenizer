import hre from "hardhat";

async function main() {

  const { ethers } = await hre.network.create();

  const [owner] = await ethers.getSigners();

  const balance = await ethers.provider.getBalance(
    owner.address
  );

  console.log("Adresse :", owner.address);

  console.log(
    "Solde ETH :",
    ethers.formatEther(balance)
  );

}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});