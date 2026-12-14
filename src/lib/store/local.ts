import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Enquiry } from "../enquiry-schema";
import { applyFilter, type DataStore } from "./types";

/**
 * File-based store for local development and single-server deployments.
 * Data lives in /data (git-ignored). NOT suitable for serverless hosts such as
 * Vercel, whose filesystem is read-only — use Supabase there.
 */
const dir = path.join(process.cwd(), "data");
const enquiriesFile = path.join(dir, "enquiries.json");
const contentFile = path.join(dir, "content.json");

let queue: Promise<unknown> = Promise.resolve();
const serial = <T,>(fn: () => Promise<T>) => {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
};

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}
async function writeJson(file: string, data: unknown) {
  await fs.mkdir(dir, { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, file);
}

export const localStore: DataStore = {
  mode: "local",
  createEnquiry: (e) =>
    serial(async () => {
      const list = await readJson<Enquiry[]>(enquiriesFile, []);
      list.unshift(e);
      await writeJson(enquiriesFile, list);
    }),
  async listEnquiries(f) {
    const list = await readJson<Enquiry[]>(enquiriesFile, []);
    return applyFilter(list, f).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async getEnquiry(id) {
    const list = await readJson<Enquiry[]>(enquiriesFile, []);
    return list.find((e) => e.id === id) ?? null;
  },
  async findByClientToken(token) {
    const list = await readJson<Enquiry[]>(enquiriesFile, []);
    return list.find((e) => e.clientToken === token) ?? null;
  },
  updateEnquiry: (id, patch) =>
    serial(async () => {
      const list = await readJson<Enquiry[]>(enquiriesFile, []);
      const e = list.find((x) => x.id === id);
      if (!e) return null;
      const now = new Date().toISOString();
      if (patch.status) e.status = patch.status;
      if (patch.note?.text) e.notes = [...(e.notes || []), { at: now, by: patch.note.by, text: patch.note.text }];
      e.updatedAt = now;
      await writeJson(enquiriesFile, list);
      return e;
    }),
  async getContent<T>(key: string) {
    const all = await readJson<Record<string, unknown>>(contentFile, {});
    return (all[key] as T) ?? null;
  },
  setContent: (key, value) =>
    serial(async () => {
      const all = await readJson<Record<string, unknown>>(contentFile, {});
      all[key] = value;
      await writeJson(contentFile, all);
    }),
};
