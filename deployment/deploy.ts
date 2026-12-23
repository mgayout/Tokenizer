import hre from "hardhat";

import {
  access,
  writeFile
} from "node:fs/promises";

const DEPLOYMENT_FILE =
  "deployment/addresses.sepolia.json";

async function main() {

  const { ethers, networkName } =
    await hre.network.create();

  // ============================================================
  // 1. CHECK NETWORK
  // ============================================================

  if (networkName !== "sepolia") {
    throw new Error(
      "This script must run on Sepolia"
    );
  }

  // ============================================================
  // 2. PREVENT ACCIDENTAL REDEPLOYMENT
  // ============================================================

  try {
    await access(DEPLOYMENT_FILE);

    throw new Error(
      "Deployment file already exists. " +
      "Remove or archive it before creating a new deployment."
    );

  } catch (error) {

    if (
      !(error instanceof Error) ||
      !("code" in error) ||
      error.code !== "ENOENT"
    ) {
      throw error;
    }
  }

  // ============================================================
  // 3. GET DEPLOYER
  // ============================================================

  const [deployer] = await ethers.getSigners();

  console.log("Network :", networkName);
  console.log("Deployer :", deployer.address);

  // ============================================================
  // 4. DEPLOY TOKEN
  // ============================================================

  const token = await ethers.deployContract("Token42");

  await token.waitForDeployment();

  const tokenAddress = await token.getAddress();

  console.log("Token42 deployed at :", tokenAddress);

  // ============================================================
  // 5. VERIFY TOKEN
  // ============================================================

  const name = await token.name();
  const symbol = await token.symbol();
  const balance = await token.balanceOf(
    deployer.address
  );

  console.log("Name :", name);
  console.log("Symbol :", symbol);

  console.log(
    "Balance :",
    ethers.formatUnits(balance, 18)
  );

  // ============================================================
  // 6. SAVE DEPLOYMENT ADDRESS
  // ============================================================

  const deployment = {
    network: networkName,
    tokenAddress
  };

  await writeFile(
    DEPLOYMENT_FILE,
    JSON.stringify(deployment, null, 2) + "\n",
    {
      encoding: "utf-8",
      flag: "wx"
    }
  );

  console.log(
    "Deployment saved to :",
    DEPLOYMENT_FILE
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});