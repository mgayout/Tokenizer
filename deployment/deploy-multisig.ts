import hre from "hardhat";

async function main() {
  const { ethers } = await hre.network.create();

  const [alice, bob, charlie] = await ethers.getSigners();

  // Deploy Token42
  const token = await ethers.deployContract("Token42");
  await token.waitForDeployment();

  console.log("Token42 :", await token.getAddress());

  // Deploy multisig
  const wallet = await ethers.deployContract(
    "MultiSigWallet",
    [
      await token.getAddress(),
      [alice.address, bob.address, charlie.address],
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