import { Palette, Shuffle } from "lucide-react";
import { useId, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { gradientSeeds, sceneFor, scenes, seedFor, type BackgroundSettings } from "@/lib/background";

type Props = {
  settings: BackgroundSettings;
  update: (patch: Partial<BackgroundSettings>) => void;
  day: number;
  className?: string;
};

export function BackgroundPicker({ settings, update, day, className }: Props) {
  const scene = sceneFor(settings, day);
  const seed = seedFor(settings, day);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className={className} aria-label="Change background">
          <Palette />
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" align="end" collisionPadding={12} aria-label="Background" className="w-[356px] p-3">
        <Tabs value={settings.kind} onValueChange={(kind) => update({ kind: kind as BackgroundSettings["kind"] })}>
          <TabsList className="w-full">
            <TabsTrigger value="gradient">Gradient</TabsTrigger>
            <TabsTrigger value="nature">Nature</TabsTrigger>
          </TabsList>

          {/* Turning "every day" off keeps whatever is on screen now. */}
          <Panel
            kind="gradient"
            daily={settings.seed === null}
            setDaily={(on) => update({ seed: on ? null : seed })}
            options={gradientSeeds.map((s, i) => ({ id: `${s}`, name: `Gradient ${i + 1}`, image: `/gradients/${s}.webp` }))}
            shown={`${seed}`}
            pick={(id) => update({ seed: Number(id) })}
          >
            <Button variant="ghost" size="sm" onClick={() => update({ seed: Math.floor(Math.random() * 2 ** 31) })}>
              <Shuffle /> Make a new one
            </Button>
          </Panel>
          <Panel
            kind="nature"
            daily={settings.scene === null}
            setDaily={(on) => update({ scene: on ? null : scene.id })}
            options={scenes.map((s) => ({ id: s.id, name: s.name, image: `/scenes/${s.id}-thumb.webp` }))}
            shown={scene.id}
            pick={(id) => update({ scene: id })}
          >
            <Button asChild variant="link" size="sm" className="min-w-0 text-xs font-normal text-muted-foreground">
              <a href={scene.url} target="_blank" rel="noreferrer">
                <span className="truncate">
                  {scene.name}, photo by {scene.by} on Unsplash
                </span>
              </a>
            </Button>
          </Panel>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}

type PanelProps = {
  kind: BackgroundSettings["kind"];
  daily: boolean;
  setDaily: (on: boolean) => void;
  options: { id: string; name: string; image: string }[];
  shown: string;
  pick: (id: string) => void;
  /** One small button. */
  children: ReactNode;
};

/** Both tabs share this layout, so switching between them never changes the size. */
function Panel({ kind, daily, setDaily, options, shown, pick, children }: PanelProps) {
  const id = useId();
  return (
    <TabsContent value={kind} className="grid grid-cols-1 gap-2">
      <div className="flex items-center justify-between px-1 py-1.5">
        <Label htmlFor={id}>New {kind === "nature" ? "photo" : "gradient"} every day</Label>
        <Switch id={id} checked={daily} onCheckedChange={setDaily} />
      </div>
      <ToggleGroup
        type="single"
        aria-label={kind === "nature" ? "Photo" : "Gradient"}
        spacing={1.5}
        className="grid w-full grid-cols-4"
        value={shown}
        // Clicking the one already shown sends "", which here means keep it.
        onValueChange={(next) => pick(next || shown)}
      >
        {options.map((o) => (
          <ToggleGroupItem
            key={o.id}
            value={o.id}
            aria-label={o.name}
            className="aspect-3/2 h-auto w-full overflow-hidden p-0 ring-offset-2 ring-offset-popover hover:opacity-85 data-[state=on]:ring-2 data-[state=on]:ring-foreground"
          >
            <img src={o.image} alt="" className="size-full object-cover" />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {children}
    </TabsContent>
  );
}
