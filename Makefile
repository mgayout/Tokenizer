# Tokenizer - commands for Hardhat 3
# Run from the repository root. Use `make help` to list stages.
# Public-network commands submit real Sepolia TESTNET transactions.

.DEFAULT_GOAL := help
.PHONY: help install compile test clean audit node local-token local-multisig local-transfer \
        sepolia-balance sepolia-token sepolia-multisig sepolia-fund \
        sepolia-propose sepolia-execute sepolia-verify-token sepolia-verify-multisig

# Optional public addresses for verifying a particular deployment.
# Example: make sepolia-verify-token TOKEN_ADDRESS=0x...
TOKEN_ADDRESS ?=
MULTISIG_ADDRESS ?=
CONSTRUCTOR_ARGS_PATH ?=

help:
	@echo "Tokenizer - available commands"
	@echo "  make install                  npm ci"
	@echo "  make compile                  Compile Solidity contracts"
	@echo "  make test                     Run all tests"
	@echo "  make clean                    Clear Hardhat cache/artifacts"
	@echo "  make audit                    Review dependency advisories"
	@echo "  make node                     Start persistent local chain (keep terminal open)"
	@echo "  make local-token              Deploy ERC-20 token on local chain"
	@echo "  make local-multisig           Deploy fresh token + multisig and fund it locally"
	@echo "  make local-transfer           Run local multisig transfer demo"
	@echo "  make sepolia-balance          Read deployer test ETH balance"
	@echo "  make sepolia-token            Deploy NEW ERC-20 token to Sepolia"
	@echo "  make sepolia-multisig         Deploy NEW multisig to Sepolia"
	@echo "  make sepolia-fund             Fund multisig with test tokens"
	@echo "  make sepolia-propose          Propose and first-confirm a transfer"
	@echo "  [MANUAL] Second owner confirms using their own wallet"
	@echo "  make sepolia-execute          Execute sufficiently confirmed proposal"
	@echo "  make sepolia-verify-token TOKEN_ADDRESS=0x..."
	@echo "  make sepolia-verify-multisig MULTISIG_ADDRESS=0x... CONSTRUCTOR_ARGS_PATH=path"
	@echo "  CAUTION: review scripts for fixed addresses, amounts and proposal IDs."

install:
	npm ci

compile:
	npx hardhat compile

test:
	npx hardhat test

clean:
	npx hardhat clean

audit:
	npm audit

node:
	npx hardhat node

local-token:
	npx hardhat run deployment/deploy.ts --network localhost

local-multisig:
	npx hardhat run deployment/deploy-multisig.ts --network localhost

local-transfer:
	npx hardhat run deployment/transfer-multisig.ts --network localhost

sepolia-balance:
	npx hardhat run deployment/check-balance.ts --network sepolia

sepolia-token:
	@echo "WARNING: Deploys a NEW token on Sepolia; consumes test ETH."
	npx hardhat run deployment/deploy.ts --network sepolia

sepolia-multisig:
	@echo "WARNING: Deploys a NEW multisig; ensure token and owners belong to this run."
	npx hardhat run deployment/deploy-multisig-sepolia.ts --network sepolia

sepolia-fund:
	@echo "WARNING: Transfers test tokens. Check address and amount before proceeding."
	npx hardhat run deployment/fund-multisig-sepolia.ts --network sepolia

sepolia-propose:
	@echo "WARNING: Creates a NEW proposal and first confirmation on Sepolia."
	npx hardhat run deployment/propose-multisig-sepolia.ts --network sepolia

sepolia-execute:
	@echo "WARNING: Executes a proposal on Sepolia; verify ID and confirmations first."
	npx hardhat run deployment/execute-multisig-sepolia.ts --network sepolia

sepolia-verify-token:
	@test -n "$(TOKEN_ADDRESS)" || (echo "Set TOKEN_ADDRESS=0x..."; exit 1)
	npx hardhat verify --network sepolia "$(TOKEN_ADDRESS)"

sepolia-verify-multisig:
	@test -n "$(MULTISIG_ADDRESS)" || (echo "Set MULTISIG_ADDRESS=0x..."; exit 1)
	@test -n "$(CONSTRUCTOR_ARGS_PATH)" || (echo "Set CONSTRUCTOR_ARGS_PATH=path/to/args.ts"; exit 1)
	npx hardhat verify --network sepolia --constructor-args-path "$(CONSTRUCTOR_ARGS_PATH)" "$(MULTISIG_ADDRESS)"