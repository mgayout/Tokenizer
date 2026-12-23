import hre from "hardhat";

import {
  readFile,
  writeFile
} from "node:fs/promises";

import {
  getMultisigOwners,
  getRequiredConfirmations
} from "./config.js";

const DEPLOYMENT_FILE =
  "deployment/addresses.sepolia.json";

async function main() {
  const { ethers, networkName } = await hre.network.create();

  // 1. Verify network
  if (networkName !== "sepolia") {
    throw new Error("This script must run on Sepolia");
  }

  // 2. Read previous deployment
  const content = await readFile(
    DEPLOYMENT_FILE,
    "utf-8"
  );

  const deployment = JSON.parse(content);

  if (deployment.network !== "sepolia") {
    throw new Error("Invalid deployment network");
  }

  if (deployment.multisigAddress) {
    throw new Error(
      "A multisig address is already recorded"
    );
  }

  // 3. Validate token address
  const tokenAddress = ethers.getAddress(
    deployment.tokenAddress
  );

  const code = await ethers.provider.getCode(tokenAddress);

  if (code === "0x") {
    throw new Error(
      "No token contract found at the recorded address"
    );
  }

  // 4. Read multisig configuration
  const owners = getMultisigOwners();

  const requiredConfirmations =
    getRequiredConfirmations();

  const [deployer] = await ethers.getSigners();

  console.log("Network :", networkName);
  console.log("Deployer :", deployer.address);
  console.log("Token :", tokenAddress);
  console.log("Owners :", owners);
  console.log("Required confirmations :", requiredConfirmations);

  // 5. Deploy multisig
  const wallet = await ethers.deployContract(
    "MultiSigWallet",
    [
      tokenAddress,
      owners,
      requiredConfirmations
    ]
  );

  await wallet.waitForDeployment();

  const multisigAddress = await wallet.getAddress();

  console.log(
    "MultiSigWallet deployed at :",
    multisigAddress
  );

  // 6. Verify deployed configuration
  const actualOwners = await wallet.getOwners();

  const actualConfirmations =
    await wallet.requiredConfirmations();

  if (
    actualOwners.length !== owners.length ||
    actualOwners.some(
      (address, index) =>
        address.toLowerCase() !== owners[index].toLowerCase()
    ) ||
    actualConfirmations !== BigInt(requiredConfirmations)
  ) {
    throw new Error(
      "Deployed multisig configuration mismatch"
    );
  }

  // 7. Save multisig address
  deployment.multisigAddress = multisigAddress;

  await writeFile(
    DEPLOYMENT_FILE,
    JSON.stringify(deployment, null, 2) + "\n",
    "utf-8"
  );

  console.log(
    "Deployment updated :",
    DEPLOYMENT_FILE
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});