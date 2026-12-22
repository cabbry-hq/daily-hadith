import { ChevronLeft, ChevronRight, Check, Copy, Maximize2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Background } from "@/components/Background";
import { BackgroundPicker } from "@/components/BackgroundPicker";
import { HadithText } from "@/components/HadithText";
import { LanguagePicker } from "@/components/LanguagePicker";
import { Button } from "@/components/ui/button";
import { useBackgroundSettings } from "@/lib/background";
import { ARABIC, arabicTexts, dayLabels, dayNumber, fontFor, indexForDay, sourceUrl, useHadiths } from "@/lib/hadith";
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
  const [flipped, setFlipped] = useState(false);
  const [copied, setCopied] = useState(false);
  const [background, setBackground] = useBackgroundSettings();
  const [code, setLanguage] = useLanguage();
  const loaded = useHadiths(code);

  function move(step: number) {
    setOffset((o) => o + step);
    setFlipped(false);
    setCopied(false);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // Arrow keys inside an open picker move between its options.
      if (e.target instanceof Element && e.target.closest("[role=dialog], [role=listbox]")) return;
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const day = today + offset;
  const main = loaded?.language ?? ARABIC;
  const index = indexForDay(day);
  const translation = loaded?.hadiths[index];
  const arabic = arabicTexts[index]!;
  // With Arabic as the main language there is nothing to flip to.
  const showArabic = flipped && main !== ARABIC;
  const shown = showArabic ? ARABIC : main;
  const hadith = showArabic ? arabic : translation;
  const labels = dayLabels(day, main);

  async function copy() {
    if (!hadith) return;
    await navigator.clipboard.writeText(
      `${hadith.text}\n\n${hadith.source}\n${sourceUrl(hadith, shown)}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <main className="relative isolate flex h-full flex-col overflow-hidden text-white text-shadow-[0_1px_12px_rgb(0_0_0/.35)]">
      <div className="absolute inset-0 -z-10">
        <Background settings={background} day={day} />
      </div>

      <header lang={main.tag} className={cn("flex h-13 items-center justify-between px-5 pt-2", full && "h-16 px-8")}>
        <h1 className={cn("text-lg", fontFor(main))}>{labels.date}</h1>
        {offset !== 0 && (
          <Button variant="ghost" size="sm" className={cn(control, "-mr-3")} onClick={() => move(-offset)}>
            <span className="first-letter:uppercase">{labels.today}</span>
          </Button>
        )}
      </header>

      <section
        aria-live="polite"
        className={cn("min-h-0 flex-1 px-6 py-2 perspective-[1200px]", full && "mx-auto w-full max-w-3xl px-8 py-6")}
      >
        {translation && (
          <div
            key={day}
            className={cn(
              "grid h-full grid-rows-[minmax(0,1fr)] transition-transform duration-500 ease-[cubic-bezier(.65,0,.35,1)] transform-3d motion-reduce:transition-none",
              showArabic && "rotate-y-180",
            )}
          >
            <HadithText text={translation.text} language={main} hidden={showArabic} full={full} />
            {main !== ARABIC && (
              <HadithText text={arabic.text} language={ARABIC} hidden={!showArabic} back full={full} />
            )}
          </div>
        )}
      </section>

      <footer className={cn("px-3 pb-3", full && "mx-auto w-full max-w-3xl px-5 pb-6")}>
        <div className="flex min-h-9 items-end justify-between gap-3 px-2 pb-2">
          {hadith && (
            <a
              href={sourceUrl(hadith, shown)}
              target="_blank"
              rel="noreferrer"
              className="min-w-0 rounded-sm text-sm leading-snug underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <bdi lang={shown.tag} className={cn("line-clamp-2", shown.dir === "rtl" && "font-arabic text-base leading-relaxed")}>{hadith.source}</bdi>
              <span className="block text-white/95">HadeethEnc.com</span>
            </a>
          )}
          {main !== ARABIC && (
            <Button
              variant="ghost"
              lang={showArabic ? main.tag : ARABIC.tag}
              className={cn(
                "bg-white/15 text-white hover:bg-white/25 hover:text-white focus-visible:ring-white/70 dark:hover:bg-white/25",
                (showArabic ? main : ARABIC).dir === "rtl" && "font-arabic text-base",
              )}
              onClick={() => setFlipped((f) => !f)}
            >
              {showArabic ? main.name : ARABIC.name}
            </Button>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex">
            <Button variant="ghost" size="icon" className={control} aria-label="Previous hadith" onClick={() => move(-1)}>
              <ChevronLeft />
            </Button>
            <Button variant="ghost" size="icon" className={control} aria-label="Next hadith" onClick={() => move(1)}>
              <ChevronRight />
            </Button>
          </div>
          <div className="flex">
            <LanguagePicker
              code={code}
              onChange={setLanguage}
              className={cn(control, "max-w-44 border-0 bg-transparent shadow-none dark:bg-transparent [&_svg:not([class*='text-'])]:text-white")}
            />
            <BackgroundPicker settings={background} update={setBackground} day={day} className={control} />
            <Button variant="ghost" size="icon" className={control} aria-label={copied ? "Copied" : "Copy hadith"} onClick={copy}>
              {copied ? <Check /> : <Copy />}
            </Button>
            {!full && (
              <Button asChild variant="ghost" size="icon" className={control}>
                <a href="/newtab.html" target="_blank" rel="noreferrer" aria-label="Open full page">
                  <Maximize2 />
                </a>
              </Button>
            )}
          </div>
        </div>
      </footer>
    </main>
  );
}
