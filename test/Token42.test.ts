import { expect } from "chai";
import hre from "hardhat";

describe("Token42", function () {

  async function deployToken() {

    const { ethers } = await hre.network.create();

    const [owner, user] = await ethers.getSigners();

    const token = await ethers.deployContract("Token42");

    await token.waitForDeployment();

    return { token, owner, user, ethers };
  }

  it("Doit avoir le bon nom et symbole", async function () {

    const { token } = await deployToken();

    expect(await token.name()).to.equal("42Token");
    expect(await token.symbol()).to.equal("42TK");

  });

  it("Doit créer 1 million de tokens", async function () {

    const { token, owner, ethers } = await deployToken();

    const balance = await token.balanceOf(owner.address);

    expect(balance).to.equal(
      ethers.parseUnits("1000000", 18)
    );

  });

  it("Doit transférer 100 tokens", async function () {

    const { token, user, ethers } = await deployToken();

    const amount = ethers.parseUnits("100", 18);

    const tx = await token.transfer(user.address, amount);
    await tx.wait();

    const balance = await token.balanceOf(user.address);

    expect(balance).to.equal(amount);

  });

});