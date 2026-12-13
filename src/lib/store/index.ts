import "server-only";
import { storageMode } from "../env";
import { localStore } from "./local";
import { supabaseStore } from "./supabase";
import { StoreUnavailableError, type DataStore } from "./types";

export function getStore(): DataStore {
  const mode = storageMode();
  if (mode === "supabase") return supabaseStore;
  if (mode === "local") return localStore;
  throw new StoreUnavailableError();
}

export function tryGetStore(): DataStore | null {
  try {
    return getStore();
  } catch {
    return null;
  }
}

export { StoreUnavailableError };
export type { DataStore };
