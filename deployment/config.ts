import "dotenv/config";
import { getAddress } from "ethers";

// ============================================================
// ENVIRONMENT VARIABLES
// ============================================================

export function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `Missing environment variable: ${name}`
    );
  }

  return value;
}

// ============================================================
// ETHEREUM ADDRESSES
// ============================================================

export function requiredAddress(name: string): string {
  const value = requiredEnv(name);

  try {
    return getAddress(value);
  } catch {
    throw new Error(
      `Invalid Ethereum address in ${name}`
    );
  }
}

// ============================================================
// NUMERIC CONFIGURATION
// ============================================================

export function requiredPositiveInteger(name: string): number {
  const value = requiredEnv(name);

  if (!/^[0-9]+$/.test(value)) {
    throw new Error(
      `${name} must be a positive integer`
    );
  }

  const number = Number(value);

  if (!Number.isSafeInteger(number) || number <= 0) {
    throw new Error(
      `${name} must be a positive integer`
    );
  }

  return number;
}

// ============================================================
// MULTISIG OWNERS
// ============================================================

export function getMultisigOwners(): string[] {
  const owners = [
    requiredAddress("MULTISIG_OWNER_1"),
    requiredAddress("MULTISIG_OWNER_2"),
    requiredAddress("MULTISIG_OWNER_3"),
  ];

  const uniqueOwners = new Set(
    owners.map((address) => address.toLowerCase())
  );

  if (uniqueOwners.size !== owners.length) {
    throw new Error(
      "Multisig owners must have different addresses"
    );
  }

  return owners;
}

export function getRequiredConfirmations(): number {
  const confirmations = requiredPositiveInteger(
    "MULTISIG_REQUIRED_CONFIRMATIONS"
  );

  const owners = getMultisigOwners();

  if (confirmations > owners.length) {
    throw new Error(
      "Required confirmations exceed owner count"
    );
  }

  return confirmations;
}