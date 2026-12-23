import hre from "hardhat";

async function main() {
  const { ethers } = await hre.network.create();

  const [acc1, acc2, acc3] = await ethers.getSigners();

  // Deploy Token42
  const token = await ethers.deployContract("Token42");
  await token.waitForDeployment();

  console.log("Token42 :", await token.getAddress());

  // Deploy multisig
  const wallet = await ethers.deployContract(
    "MultiSigWallet",
    [
      await token.getAddress(),
      [acc1.address, acc2.address, acc3.address],
      2
    ]
  );

  await wallet.waitForDeployment();

  console.log("MultiSigWallet :", await wallet.getAddress());

  // Fund multisig with 1000 tokens
  const amount = ethers.parseUnits("1000", 18);

  await (
    await token.transfer(await wallet.getAddress(), amount)
  ).wait();

  console.log(
    "MultiSig balance :",
    ethers.formatUnits(await wallet.getBalance(), 18)
  );

  console.log("Required confirmations :",
    await wallet.requiredConfirmations()
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});