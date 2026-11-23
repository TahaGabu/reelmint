import { dailyLimit, exclusive, readJson, utcDay, writeJson } from "@/lib/store";

type UsageFile = Record<string, { day: string; used: number }>;

async function usageFile(): Promise<UsageFile> {
  return readJson<UsageFile>("usage.json", {});
}

export async function creditsFor(deviceId: string): Promise<{ used: number; remaining: number; limit: number }> {
  const limit = dailyLimit();
  const usage = await usageFile();
  const row = usage[deviceId];
  const used = row?.day === utcDay() ? row.used : 0;
  return { used, remaining: Math.max(0, limit - used), limit };
}

export async function reserveClip(deviceId: string): Promise<{ ok: true; remaining: number } | { ok: false; remaining: 0 }> {
  return exclusive(async () => {
    const limit = dailyLimit();
    const usage = await usageFile();
    const today = utcDay();
    const row = usage[deviceId]?.day === today ? usage[deviceId] : { day: today, used: 0 };
    if (row.used >= limit) return { ok: false, remaining: 0 };
    row.used += 1;
    usage[deviceId] = row;
    await writeJson("usage.json", usage);
    return { ok: true, remaining: limit - row.used };
  });
}

export async function releaseClip(deviceId: string): Promise<void> {
  await exclusive(async () => {
    const usage = await usageFile();
    const row = usage[deviceId];
    if (!row || row.day !== utcDay() || row.used < 1) return;
    row.used -= 1;
    usage[deviceId] = row;
    await writeJson("usage.json", usage);
  });
}
