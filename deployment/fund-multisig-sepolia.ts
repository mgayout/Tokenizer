import hre from "hardhat";

async function main() {
  const { ethers } = await hre.network.create();

  const tokenAddress =
    "0xaAf95692687f6390255f517330B528d477f95D77";

  const walletAddress =
    "0xC283b91B76391CCa938D12e11ff8d2432e836D6F";

  const [owner] = await ethers.getSigners();

  const token = await ethers.getContractAt(
    "Token42",
    tokenAddress
  );

  const wallet = await ethers.getContractAt(
    "MultiSigWallet",
    walletAddress
  );

  const amount = ethers.parseUnits("1000", 18);

  console.log("Sender :", owner.address);

  console.log(
    "Sender balance :",
    ethers.formatUnits(
      await token.balanceOf(owner.address),
      18
    )
  );

  console.log(
    "MultiSig balance before :",
    ethers.formatUnits(await wallet.getBalance(), 18)
  );

  // Transfer tokens to multisig
  const tx = await token.transfer(walletAddress, amount);

  await tx.wait();

  console.log("Transaction :", tx.hash);

  console.log(
    "MultiSig balance after :",
    ethers.formatUnits(await wallet.getBalance(), 18)
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});