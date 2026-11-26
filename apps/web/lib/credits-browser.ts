const KEY = "reelmint-credits-v2";

/** Saved credits do not expire. The cap only stops one browser from storing an unbounded number. */
export const MAX_CREDITS = 50;

export type Wallet = { welcome: boolean; credits: number };
export type Spend = "welcome" | "credit";

const EMPTY: Wallet = { welcome: true, credits: 0 };

export function readWallet(): Wallet {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "") as Wallet;
    if (typeof parsed.welcome === "boolean" && Number.isFinite(parsed.credits)) {
      return { welcome: parsed.welcome, credits: Math.max(0, Math.min(MAX_CREDITS, parsed.credits)) };
    }
  } catch {
    /* a new browser */
  }
  return { ...EMPTY };
}

function writeWallet(wallet: Wallet): Wallet {
  localStorage.setItem(KEY, JSON.stringify(wallet));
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

export function spendCredit(): { wallet: Wallet; spent: Spend } | null {
  const wallet = readWallet();
  if (wallet.welcome) {
    wallet.welcome = false;
    return { wallet: writeWallet(wallet), spent: "welcome" };
  }
  if (wallet.credits <= 0) return null;
  wallet.credits -= 1;
  return { wallet: writeWallet(wallet), spent: "credit" };
}

export function refundCredit(spent: Spend): Wallet {
  const wallet = readWallet();
  if (spent === "welcome") wallet.welcome = true;
  else wallet.credits = Math.min(MAX_CREDITS, wallet.credits + 1);
  return writeWallet(wallet);
}

export function grantCredit(): Wallet {
  const wallet = readWallet();
  if (wallet.credits >= MAX_CREDITS) return wallet;
  wallet.credits += 1;
  return writeWallet(wallet);
}
