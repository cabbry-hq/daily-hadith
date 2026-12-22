import { Languages } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LANGUAGES } from "@/lib/hadith";

type Props = { code: string; onChange: (code: string) => void; className?: string };

export function LanguagePicker({ code, onChange, className }: Props) {
  return (
    <Select value={code} onValueChange={onChange}>
      <SelectTrigger aria-label="Language" className={className}>
        <Languages />
        <SelectValue />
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
