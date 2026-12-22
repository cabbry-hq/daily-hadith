import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { loadHadiths } from "@/lib/hadith";
import { savedLanguage } from "@/lib/language";

/** Waits for the text (a small local file) so the page appears whole, not in pieces. */
export async function start(page: ReactNode) {
  await loadHadiths(savedLanguage());
  createRoot(document.getElementById("root")!).render(<StrictMode>{page}</StrictMode>);
}
