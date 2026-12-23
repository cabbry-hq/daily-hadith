import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect } from "react";
import { Background } from "@/components/Background";
import { BackgroundPicker } from "@/components/BackgroundPicker";
import { HadithText } from "@/components/HadithText";
import { LanguagePicker } from "@/components/LanguagePicker";
import { Shortcuts } from "@/components/Shortcuts";
import { Button } from "@/components/ui/button";
import { useBackgroundSettings } from "@/lib/background";
import { sourceUrl, useHadiths, usualSources } from "@/lib/hadith";
import { useLanguage } from "@/lib/language";
import { useReading } from "@/lib/reading";
import { cn } from "@/lib/utils";

const control =
  "text-white hover:bg-white/15 hover:text-white dark:hover:bg-white/15 focus-visible:ring-white/70";

export function HadithCard() {
  const [background, setBackground] = useBackgroundSettings();
  const [code, setLanguage] = useLanguage();
  // The page only starts once the text is loaded.
  const { hadiths, language } = useHadiths(code)!;
  const { today, offset, hadith, back, next } = useReading(hadiths);
  const day = today + offset;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // Inside an open picker, menu or form the arrow keys have their own job.
      if (e.target instanceof Element && e.target.closest("[role=dialog], [role=listbox], [role=menu]")) return;
      if (e.key === "ArrowLeft") back?.();
      if (e.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <main className="relative isolate flex h-full flex-col overflow-hidden text-white text-shadow-[0_1px_12px_rgb(0_0_0/.35)]">
      <div className="absolute inset-0 -z-10">
        <Background settings={background} day={day} />
      </div>

      <header className="flex items-start justify-between gap-3 pt-5 pr-5 pl-8">
        <div className="flex min-w-0 items-start gap-2">
          <a
            href={sourceUrl(hadith, language)}
            target="_blank"
            rel="noreferrer"
            title={hadith.source}
            className="max-w-80 min-w-0 rounded-sm text-left text-sm leading-snug underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <bdi lang={language.tag} className={cn("block", language.dir === "rtl" && "font-arabic text-base leading-relaxed")}>
              {/* Reserves the widest usual source, so the arrows stay put from one hadith to the next. */}
              {usualSources(hadiths).map((source) => (
                <span key={source} aria-hidden className="invisible block h-0 overflow-hidden whitespace-nowrap">
                  {source}
                </span>
              ))}
              <span className="line-clamp-2 w-0 min-w-full">{hadith.source}</span>
            </bdi>
            <span className="block text-white/95">HadeethEnc.com</span>
          </a>
          <div className="flex shrink-0">
            <Button variant="ghost" size="icon" className={control} aria-label="Previous hadith" disabled={!back} onClick={back}>
              <ChevronLeft />
            </Button>
            <Button variant="ghost" size="icon" className={control} aria-label="Next hadith" onClick={next}>
              <ChevronRight />
            </Button>
          </div>
        </div>
        <div className="flex shrink-0">
          <LanguagePicker code={code} onChange={setLanguage} className={control} />
          <BackgroundPicker settings={background} update={setBackground} day={day} className={control} />
        </div>
      </header>

      <section
        aria-live="polite"
        className="mx-auto min-h-0 w-full max-w-3xl flex-1 px-8 py-6"
      >
        <HadithText key={hadith.id} text={hadith.text} language={language} />
      </section>

      <footer className="px-5 pb-5">
        <Shortcuts />
      </footer>
    </main>
  );
}
