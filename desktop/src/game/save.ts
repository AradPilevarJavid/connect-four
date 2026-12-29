import { invoke } from "@tauri-apps/api/core";
import type { SavedGame } from "./types";

const BROWSER_KEY = "connect-four:savegame";

export function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export async function hasSavedGame(): Promise<boolean> {
  if (isTauriRuntime()) {
    try {
      return await invoke<boolean>("has_save");
    } catch {
      return false;
    }
  }
  try {
    return window.localStorage.getItem(BROWSER_KEY) !== null;
  } catch {
    return false;
  }
}

export async function readSavedGame(): Promise<string | null> {
  if (isTauriRuntime()) {
    try {
      return await invoke<string | null>("load_save");
    } catch {
      return null;
    }
  }
  try {
    return window.localStorage.getItem(BROWSER_KEY);
  } catch {
    return null;
  }
}

export async function writeSavedGame(data: SavedGame): Promise<string | null> {
  const serialized = JSON.stringify(data, null, 2);
  if (isTauriRuntime()) {
    return await invoke<string>("save_game", { data: serialized });
  }
  window.localStorage.setItem(BROWSER_KEY, serialized);
  return null;
}
