import { sepoliaConfig } from "./config.js";
import hre from "hardhat";

async function main() {

  const { ethers } = await hre.network.create();

  // Token42 already deployed on Sepolia
  const tokenAddress = sepoliaConfig.tokenAddress;

  // Multisig owners
  const owner1 = process.env.MULTISIG_OWNER_1;
  const owner2 = process.env.MULTISIG_OWNER_2;
  const owner3 = process.env.MULTISIG_OWNER_3;

  if (!owner1 || !owner2 || !owner3) {
    throw new Error("Missing multisig owners in .env");
  }

  const owners = [owner1, owner2, owner3];

  // Validate addresses
  for (const owner of owners) {
    if (!ethers.isAddress(owner)) {
      throw new Error(`Invalid owner address: ${owner}`);
    }
  }

  if (new Set(owners.map(a => a.toLowerCase())).size !== 3) {
    throw new Error("Owners must be different");
  }

  // Check deployer
  const [deployer] = await ethers.getSigners();

  console.log("Deployer :", deployer.address);
  console.log("Token42 :", tokenAddress);
  console.log("Owners :", owners);

  // Deploy multisig
  const wallet = await ethers.deployContract(
    "MultiSigWallet",
    [
      tokenAddress,
      owners,
      2
    ]
  );

  await wallet.waitForDeployment();

  console.log(
    "MultiSigWallet deployed at :",
    await wallet.getAddress()
  );

  console.log(
    "Required confirmations :",
    (await wallet.requiredConfirmations()).toString()
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});