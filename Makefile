# Tokenizer - Hardhat 3
# Commands are run from the project root.

.PHONY: help install compile test clean node deploy-local transfer-local balance-sepolia deploy-sepolia verify-sepolia audit

CONTRACT_ADDRESS := 0xaAf95692687f6390255f517330B528d477f95D77

help:
	@echo "Tokenizer commands:"
	@echo "  make install          Install dependencies"
	@echo "  make compile          Compile contracts"
	@echo "  make test             Run tests"
	@echo "  make clean            Clear Hardhat build cache"
	@echo "  make node             Start local Hardhat node (keep running)"
	@echo "  make deploy-local     Deploy on local node"
	@echo "  make transfer-local   Transfer 100 tokens on local node"
	@echo "  make balance-sepolia  Check deployer balance on Sepolia"
	@echo "  make deploy-sepolia   Deploy on Sepolia (spends test ETH)"
	@echo "  make verify-sepolia   Verify deployed contract on Etherscan"
	@echo "  make audit            Inspect npm vulnerabilities"

install:
	npm ci

compile:
	npx hardhat compile

test:
	npx hardhat test

clean:
	npx hardhat clean

node:
	npx hardhat node

deploy-local:
	npx hardhat run deployment/deploy.ts --network localhost

transfer-local:
	npx hardhat run deployment/transfer.ts --network localhost

balance-sepolia:
	npx hardhat run deployment/check-balance.ts --network sepolia

deploy-sepolia:
	npx hardhat run deployment/deploy.ts --network sepolia

verify-sepolia:
	npx hardhat verify --network sepolia $(CONTRACT_ADDRESS)

audit:
	npm audit
