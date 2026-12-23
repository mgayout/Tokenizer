import "dotenv/config";
import { getAddress } from "ethers";

function requiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

function requiredAddress(name: string): string {
  const value = requiredEnv(name);

  try {
    return getAddress(value);
  } catch {
    throw new Error(`Invalid Ethereum address: ${name}`);
  }
}

export const sepoliaConfig = {
  tokenAddress: requiredAddress("SEPOLIA_TOKEN_ADDRESS"),

  multisigAddress: requiredAddress("SEPOLIA_MULTISIG_ADDRESS"),

  owners: [
    requiredAddress("MULTISIG_OWNER_1"),
    requiredAddress("MULTISIG_OWNER_2"),
    requiredAddress("MULTISIG_OWNER_3"),
  ],

  receiverAddress: requiredAddress("MULTISIG_RECEIVER_ADDRESS"),

  requiredConfirmations: Number(
    requiredEnv("MULTISIG_REQUIRED_CONFIRMATIONS")
  ),
};

export const localConfig = {
  tokenAddress: requiredAddress("LOCAL_TOKEN_ADDRESS"),

  multisigAddress: requiredAddress("LOCAL_MULTISIG_ADDRESS"),
};