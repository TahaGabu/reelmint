import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "reelmint-credits-v2";

/** Saved credits do not expire. The cap only stops one device from storing an unbounded number. */
export const MAX_CREDITS = 50;

export type Wallet = { welcome: boolean; credits: number };
export type Spend = "welcome" | "credit";

const EMPTY: Wallet = { welcome: true, credits: 0 };

export async function readWallet(): Promise<Wallet> {
  try {
    const parsed = JSON.parse((await AsyncStorage.getItem(KEY)) || "") as Wallet;
    if (typeof parsed.welcome === "boolean" && Number.isFinite(parsed.credits)) {
      return { welcome: parsed.welcome, credits: Math.max(0, Math.min(MAX_CREDITS, parsed.credits)) };
    }
  } catch {
    /* a new install */
  }
  return { ...EMPTY };
}

async function writeWallet(wallet: Wallet): Promise<Wallet> {
  await AsyncStorage.setItem(KEY, JSON.stringify(wallet));
  return wallet;
}

export function canGenerate(wallet: Wallet): boolean {
  return wallet.welcome || wallet.credits > 0;
}

export function creditLabel(wallet: Wallet | null): string {
  if (!wallet) return "…";
  const count = (wallet.welcome ? 1 : 0) + wallet.credits;
  return `${count} free`;
}

/** Uses the free first clip before spending saved credits. Returns null when nothing is left. */
export async function spendCredit(): Promise<{ wallet: Wallet; spent: Spend } | null> {
  const wallet = await readWallet();
  if (wallet.welcome) {
    wallet.welcome = false;
    return { wallet: await writeWallet(wallet), spent: "welcome" };
  }
  if (wallet.credits <= 0) return null;
  wallet.credits -= 1;
  return { wallet: await writeWallet(wallet), spent: "credit" };
}

export async function refundCredit(spent: Spend): Promise<Wallet> {
  const wallet = await readWallet();
  if (spent === "welcome") wallet.welcome = true;
  else wallet.credits = Math.min(MAX_CREDITS, wallet.credits + 1);
  return writeWallet(wallet);
}

export async function grantCredit(): Promise<Wallet> {
  const wallet = await readWallet();
  if (wallet.credits >= MAX_CREDITS) return wallet;
  wallet.credits += 1;
  return writeWallet(wallet);
}
