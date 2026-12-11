import { expect } from "chai";
import hre from "hardhat";

describe("MultiSigWallet", function () {

  async function deployFixture() {

    const { ethers } = await hre.network.create();

    const [alice, bob, charlie, receiver, outsider] =
      await ethers.getSigners();

    // Deploy ERC-20 token
    const token = await ethers.deployContract("Token42");
    await token.waitForDeployment();

    // Deploy multisig wallet with 3 owners and 2 confirmations
    const wallet = await ethers.deployContract(
      "MultiSigWallet",
      [
        await token.getAddress(),
        [alice.address, bob.address, charlie.address],
        2
      ]
    );

    await wallet.waitForDeployment();

    // Fund multisig wallet with 1000 tokens
    const amount = ethers.parseUnits("1000", 18);

    await (
      await token.transfer(await wallet.getAddress(), amount)
    ).wait();

    return {
      ethers,
      token,
      wallet,
      alice,
      bob,
      charlie,
      receiver,
      outsider
    };
  }

  // ============================================================
  // 1. OWNERS AND CONFIGURATION
  // ============================================================

  it("Doit avoir 3 propriétaires et exiger 2 confirmations", async function () {

    const { wallet } = await deployFixture();

    expect((await wallet.getOwners()).length).to.equal(3);
    expect(await wallet.requiredConfirmations()).to.equal(2n);

  });

  // ============================================================
  // 2. TOKEN DEPOSIT
  // ============================================================

  it("Doit recevoir 1000 tokens", async function () {

    const { wallet, ethers } = await deployFixture();

    expect(await wallet.getBalance()).to.equal(
      ethers.parseUnits("1000", 18)
    );

  });

  // ============================================================
  // 3. INSUFFICIENT CONFIRMATIONS
  // ============================================================

  it("Doit empêcher un transfert sans 2 confirmations", async function () {

    const { wallet, receiver, ethers } = await deployFixture();

    const amount = ethers.parseUnits("100", 18);

    await wallet.submitTransaction(receiver.address, amount);

    await wallet.confirmTransaction(0);

    await expect(
      wallet.executeTransaction(0)
    ).to.be.revertedWith("Not enough confirmations");

  });

  // ============================================================
  // 4. SUCCESSFUL TRANSFER
  // ============================================================

  it("Doit transférer 100 tokens après 2 confirmations", async function () {

    const { wallet, token, bob, receiver, ethers } =
      await deployFixture();

    const amount = ethers.parseUnits("100", 18);

    // Alice submits the transaction
    await wallet.submitTransaction(receiver.address, amount);

    // Alice confirms
    await wallet.confirmTransaction(0);

    // Bob confirms
    await wallet.connect(bob).confirmTransaction(0);

    // Execute transfer
    await wallet.executeTransaction(0);

    expect(await token.balanceOf(receiver.address))
      .to.equal(amount);

    expect(await wallet.getBalance())
      .to.equal(ethers.parseUnits("900", 18));

  });

  // ============================================================
  // 5. DOUBLE CONFIRMATION PROTECTION
  // ============================================================

  it("Doit empêcher une double confirmation", async function () {

    const { wallet, receiver, ethers } = await deployFixture();

    await wallet.submitTransaction(
      receiver.address,
      ethers.parseUnits("100", 18)
    );

    await wallet.confirmTransaction(0);

    await expect(
      wallet.confirmTransaction(0)
    ).to.be.revertedWith("Already confirmed");

  });

  // ============================================================
  // 6. UNAUTHORIZED USER PROTECTION
  // ============================================================

  it("Doit empêcher un utilisateur non autorisé", async function () {

    const { wallet, outsider, receiver, ethers } =
      await deployFixture();

    await expect(
      wallet.connect(outsider).submitTransaction(
        receiver.address,
        ethers.parseUnits("100", 18)
      )
    ).to.be.revertedWith("Not an owner");

  });

  // ============================================================
  // 7. DOUBLE EXECUTION PROTECTION
  // ============================================================

  it("Doit empêcher une deuxième exécution", async function () {

    const { wallet, bob, receiver, ethers } =
      await deployFixture();

    await wallet.submitTransaction(
      receiver.address,
      ethers.parseUnits("100", 18)
    );

    await wallet.confirmTransaction(0);
    await wallet.connect(bob).confirmTransaction(0);

    await wallet.executeTransaction(0);

    await expect(
      wallet.executeTransaction(0)
    ).to.be.revertedWith("Transaction already executed");

  });

  // ============================================================
  // 8. CONFIRMATION REVOCATION
  // ============================================================

  it("Doit permettre de révoquer une confirmation", async function () {

    const { wallet, bob, receiver, ethers } =
      await deployFixture();

    const amount = ethers.parseUnits("100", 18);

    await wallet.submitTransaction(receiver.address, amount);

    // Alice confirms
    await wallet.confirmTransaction(0);

    // Bob confirms
    await wallet.connect(bob).confirmTransaction(0);

    // Bob revokes his confirmation
    await wallet.connect(bob).revokeConfirmation(0);

    // Only one confirmation remains
    await expect(
      wallet.executeTransaction(0)
    ).to.be.revertedWith("Not enough confirmations");

    // Verify confirmation count
    const transaction = await wallet.transactions(0);

    expect(transaction.confirmations).to.equal(1n);

  });

  // ============================================================
  // 9. DUPLICATE OWNERS PROTECTION
  // ============================================================

  it("Doit refuser les propriétaires dupliqués", async function () {

    const { ethers } = await hre.network.create();

    const [alice] = await ethers.getSigners();

    const token = await ethers.deployContract("Token42");

    await token.waitForDeployment();

    await expect(
      ethers.deployContract("MultiSigWallet", [
        await token.getAddress(),
        [alice.address, alice.address],
        2
      ])
    ).to.be.revertedWith("Duplicate owner");

  });

  // ============================================================
  // 10. INSUFFICIENT TOKEN BALANCE
  // ============================================================

  it("Doit refuser un transfert si le solde est insuffisant", async function () {

    const { wallet, bob, receiver, ethers } =
      await deployFixture();

    // Wallet contains only 1000 tokens
    const amount = ethers.parseUnits("2000", 18);

    await wallet.submitTransaction(receiver.address, amount);

    await wallet.confirmTransaction(0);
    await wallet.connect(bob).confirmTransaction(0);

    // Transfer must fail
    await expect(
      wallet.executeTransaction(0)
    ).to.be.revert(ethers);

    // Transaction must remain unexecuted
    const transaction = await wallet.transactions(0);

    expect(transaction.executed).to.equal(false);

    // Confirmations must remain unchanged
    expect(transaction.confirmations).to.equal(2n);

  });

  // ============================================================
  // 11. REVOCATION AFTER EXECUTION
  // ============================================================

  it("Doit empêcher une révocation après exécution", async function () {

    const { wallet, bob, receiver, ethers } =
      await deployFixture();

    const amount = ethers.parseUnits("100", 18);

    await wallet.submitTransaction(receiver.address, amount);

    await wallet.confirmTransaction(0);
    await wallet.connect(bob).confirmTransaction(0);

    await wallet.executeTransaction(0);

    await expect(
      wallet.revokeConfirmation(0)
    ).to.be.revertedWith("Transaction already executed");

  });

});