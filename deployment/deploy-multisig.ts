import hre from "hardhat";
import { writeFile } from "node:fs/promises";

async function main() {
  const { ethers, networkName } = await hre.network.create();

  if (networkName !== "localhost") {
    throw new Error(
      "This script must only run on localhost"
    );
  }

  const [acc1, acc2, acc3] = await ethers.getSigners();

  // 1. Deploy ERC-20 token
  const token = await ethers.deployContract("Token42");

  await token.waitForDeployment();

  const tokenAddress = await token.getAddress();

  console.log("Token42 :", tokenAddress);

  // 2. Deploy multisig wallet
  const wallet = await ethers.deployContract(
    "MultiSigWallet",
    [
      tokenAddress,
      [acc1.address, acc2.address, acc3.address],
      2
    ]
  );

  await wallet.waitForDeployment();

  const multisigAddress = await wallet.getAddress();

  console.log("MultiSigWallet :", multisigAddress);

  // 3. Fund multisig
  const amount = ethers.parseUnits("1000", 18);

  const tx = await token.transfer(
    multisigAddress,
    amount
  );

  await tx.wait();

  console.log(
    "MultiSig balance :",
    ethers.formatUnits(await wallet.getBalance(), 18)
  );

  console.log(
    "Required confirmations :",
    (await wallet.requiredConfirmations()).toString()
  );

  // 4. Save deployed addresses
  const deployment = {
    network: networkName,
    tokenAddress,
    multisigAddress,
  };

  await writeFile(
    "deployment/addresses.local.json",
    JSON.stringify(deployment, null, 2) + "\n",
    "utf-8"
  );

  console.log("\nDeployment addresses saved successfully.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});