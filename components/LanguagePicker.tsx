import { Languages } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { LANGUAGES } from "@/lib/hadith";
import { cn } from "@/lib/utils";

type Props = { code: string; onChange: (code: string) => void; className?: string };

export function LanguagePicker({ code, onChange, className }: Props) {
  return (
    <Select value={code} onValueChange={onChange}>
      {/* Only the icon, like the buttons beside it: the select's own arrow is hidden. */}
      <SelectTrigger
        aria-label="Language"
        className={cn(
          "size-9 justify-center border-0 bg-transparent p-0 shadow-none dark:bg-transparent [&>svg:last-child]:hidden",
          className,
        )}
      >
        <Languages className="text-current" />
      </SelectTrigger>
      <SelectContent position="popper" side="top" align="end" className="max-h-80">
        {LANGUAGES.map((l) => (
          <SelectItem key={l.code} value={l.code} lang={l.tag}>
            {l.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
