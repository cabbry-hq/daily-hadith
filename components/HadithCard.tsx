import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Background } from "@/components/Background";
import { BackgroundPicker } from "@/components/BackgroundPicker";
import { HadithText } from "@/components/HadithText";
import { LanguagePicker } from "@/components/LanguagePicker";
import { Shortcuts } from "@/components/Shortcuts";
import { Button } from "@/components/ui/button";
import { useBackgroundSettings } from "@/lib/background";
import { dayNumber, hadithForDay, languageFor, sourceUrl, useHadiths, usualSources } from "@/lib/hadith";
import { useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

const control =
  "text-white hover:bg-white/15 hover:text-white dark:hover:bg-white/15 focus-visible:ring-white/70";

/** Today's day number, kept current if the page stays open past midnight. */
function useToday() {
  const [today, setToday] = useState(() => dayNumber(new Date()));
  useEffect(() => {
    const id = setInterval(() => setToday(dayNumber(new Date())), 30_000);
    return () => clearInterval(id);
  }, []);
  return today;
}

export function HadithCard({ full = false }: { full?: boolean }) {
  const today = useToday();
  const [offset, setOffset] = useState(0);
  const [background, setBackground] = useBackgroundSettings();
  const [code, setLanguage] = useLanguage();
  const loaded = useHadiths(code);

  const move = (step: number) => setOffset((o) => o + step);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // Inside an open picker, menu or form the arrow keys have their own job.
      if (e.target instanceof Element && e.target.closest("[role=dialog], [role=listbox], [role=menu]")) return;
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const day = today + offset;
  const language = loaded?.language ?? languageFor(code)!;
  const hadith = loaded && hadithForDay(loaded.hadiths, day);

  return (
    <main className="relative isolate flex h-full flex-col overflow-hidden text-white text-shadow-[0_1px_12px_rgb(0_0_0/.35)]">
      <div className="absolute inset-0 -z-10">
        <Background settings={background} day={day} />
      </div>

      <header className={cn("flex items-start justify-between gap-3 pt-3 pr-3 pl-6", full && "pt-5 pr-5 pl-8")}>
        <div className="flex min-w-0 items-start gap-2">
          {hadith && (
            <a
              href={sourceUrl(hadith, language)}
              target="_blank"
              rel="noreferrer"
              title={hadith.source}
              className="max-w-80 min-w-0 rounded-sm text-left text-sm leading-snug underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <bdi lang={language.tag} className={cn("block", language.dir === "rtl" && "font-arabic text-base leading-relaxed")}>
                {/* Reserves the widest usual source, so the arrows stay put from one hadith to the next. */}
                {usualSources(loaded.hadiths).map((source) => (
                  <span key={source} aria-hidden className="invisible block h-0 overflow-hidden whitespace-nowrap">
                    {source}
                  </span>
                ))}
                <span className="line-clamp-2 w-0 min-w-full">{hadith.source}</span>
              </bdi>
              <span className="block text-white/95">HadeethEnc.com</span>
            </a>
          )}
          <div className="flex shrink-0">
            <Button variant="ghost" size="icon" className={control} aria-label="Previous hadith" onClick={() => move(-1)}>
              <ChevronLeft />
            </Button>
            <Button variant="ghost" size="icon" className={control} aria-label="Next hadith" onClick={() => move(1)}>
              <ChevronRight />
            </Button>
          </div>
        </div>
        <div className="flex shrink-0">
          <LanguagePicker code={code} onChange={setLanguage} className={control} />
          <BackgroundPicker settings={background} update={setBackground} day={day} className={control} />
          {!full && (
            <Button asChild variant="ghost" size="icon" className={control}>
              <a href="/newtab.html" target="_blank" rel="noreferrer" aria-label="Open full page">
                <Maximize2 />
              </a>
            </Button>
          )}
        </div>
      </header>

      <section
        aria-live="polite"
        className={cn("min-h-0 flex-1 px-6 pt-2 pb-6", full && "mx-auto w-full max-w-3xl px-8 py-6")}
      >
        {hadith && <HadithText key={day} text={hadith.text} language={language} full={full} />}
      </section>

      {full && (
        <footer className="px-5 pb-5">
          <Shortcuts />
        </footer>
      )}
    </main>
  );
}
