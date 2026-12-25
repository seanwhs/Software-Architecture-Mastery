import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const BASE_URL = import.meta.env.BASE_URL;

/** Resolve a path under the deployed base (works on / and /<repo>/ sub-paths). */
export function withBase(p: string): string {
  return BASE_URL.replace(/\/$/, "") + "/" + p.replace(/^\//, "");
}
