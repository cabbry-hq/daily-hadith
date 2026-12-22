import { useLayoutEffect, useRef } from "react";
import { fontFor, splitQuote, type Language } from "@/lib/hadith";
import { cn } from "@/lib/utils";

type Props = { text: string; language: Language; full: boolean };

/**
 * Picks the text size, whatever the language: large, but shrinking for long text so
 * that it keeps some space around it. Below a comfortable size, it only has to fit.
 */
export function HadithText({ text, language, full }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const { narration, quote } = splitQuote(text);

  useLayoutEffect(() => {
    const outer = box.current!;
    const inner = content.current!;
    function fit() {
      const comfortable = full ? 21 : 16;
      let size = full ? 38 : 23;
      do {
        inner.style.fontSize = `${size}px`;
      } while (inner.offsetHeight > outer.clientHeight * (size > comfortable ? 0.7 : 1) && --size >= 13);
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(outer);
    // Web fonts change the height when they arrive.
    document.fonts.addEventListener("loadingdone", fit);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", fit);
    };
  }, [text, language, full]);

  return (
    <div
      ref={box}
      className="flex h-full flex-col justify-center-safe overflow-y-auto"
    >
      <div
        ref={content}
        lang={language.tag}
        dir={language.dir}
        className={cn(
          "wrap-break-word whitespace-pre-line",
          fontFor(language),
          language.dir === "rtl" ? "leading-[1.8]" : language.tag === "bn" ? "leading-[1.55]" : "leading-[1.38]",
        )}
      >
        {narration && <p className="mb-[.7em] text-[.72em]">{narration}</p>}
        <p className={cn(language.dir === "ltr" && "text-pretty")}>{quote}</p>
      </div>
    </div>
  );
}
