import hre from "hardhat";
import { readFile } from "node:fs/promises";

const DEPLOYMENT_FILE =
  "deployment/addresses.local.json";

async function main() {
  const { ethers, networkName } = await hre.network.create();

  // 1. Verify network
  if (networkName !== "localhost") {
    throw new Error(
      "This script must run on localhost"
    );
  }

  // 2. Read deployed token address
  const content = await readFile(
    DEPLOYMENT_FILE,
    "utf-8"
  );

  const deployment = JSON.parse(content);

  if (
    deployment.network !== "localhost" ||
    !deployment.tokenAddress
  ) {
    throw new Error(
      "Invalid local deployment file"
    );
  }

  const tokenAddress = ethers.getAddress(
    deployment.tokenAddress
  );

  // 3. Verify contract exists
  const code = await ethers.provider.getCode(tokenAddress);

  if (code === "0x") {
    throw new Error(
      "Token contract not found. Run make local-multisig first."
    );
  }

  // 4. Connect to deployed token
  const token = await ethers.getContractAt(
    "Token42",
    tokenAddress
  );

  // 5. Get local accounts
  const [owner, receiver] = await ethers.getSigners();

  const decimals = await token.decimals();

  const amount = ethers.parseUnits(
    "100",
    Number(decimals)
  );

  // 6. Read balances before transfer
  const ownerBalanceBefore = await token.balanceOf(
    owner.address
  );

  const receiverBalanceBefore = await token.balanceOf(
    receiver.address
  );

  console.log("=== BEFORE TRANSFER ===");

  console.log(
    "Owner :",
    ethers.formatUnits(ownerBalanceBefore, decimals)
  );

  console.log(
    "Receiver :",
    ethers.formatUnits(receiverBalanceBefore, decimals)
  );

  // 7. Execute transfer
  const tx = await token.transfer(
    receiver.address,
    amount
  );

  await tx.wait();

  console.log("\nTransaction :", tx.hash);

  // 8. Read balances after transfer
  const ownerBalanceAfter = await token.balanceOf(
    owner.address
  );

  const receiverBalanceAfter = await token.balanceOf(
    receiver.address
  );

  console.log("\n=== AFTER TRANSFER ===");

  console.log(
    "Owner :",
    ethers.formatUnits(ownerBalanceAfter, decimals)
  );

  console.log(
    "Receiver :",
    ethers.formatUnits(receiverBalanceAfter, decimals)
  );

  // 9. Verify transfer
  if (
    ownerBalanceAfter !== ownerBalanceBefore - amount ||
    receiverBalanceAfter !== receiverBalanceBefore + amount
  ) {
    throw new Error(
      "Token transfer verification failed"
    );
  }

  console.log("\nERC-20 transfer successful!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});