import { exclusive, readJson, writeJson } from "@/lib/store";

export type JobStatus = "processing" | "succeeded" | "failed";

export type Job = {
  id: string;
  deviceId: string;
  status: JobStatus;
  error?: string;
  createdAt: string;
};

type JobFile = Record<string, Job>;

const LIMIT = 100;

export async function saveJob(job: Job): Promise<void> {
  await exclusive(async () => {
    const jobs = await readJson<JobFile>("jobs.json", {});
    jobs[job.id] = job;
    const entries = Object.values(jobs).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    const next: JobFile = {};
    for (const item of entries.slice(0, LIMIT)) next[item.id] = item;
    await writeJson("jobs.json", next);
  });
}

export async function getJob(id: string): Promise<Job | undefined> {
  const jobs = await readJson<JobFile>("jobs.json", {});
  return jobs[id];
}

export async function updateJob(id: string, patch: Partial<Job>): Promise<Job | undefined> {
  return exclusive(async () => {
    const jobs = await readJson<JobFile>("jobs.json", {});
    const current = jobs[id];
    if (!current) return undefined;
    const next = { ...current, ...patch, id: current.id, deviceId: current.deviceId };
    jobs[id] = next;
    await writeJson("jobs.json", jobs);
    return next;
  });
}
