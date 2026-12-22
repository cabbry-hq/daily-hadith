import { MoreVertical, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { iconFor, MAX_SHORTCUTS, parseAddress, siteName, useShortcuts, type Shortcut } from "@/lib/shortcuts";
import { cn } from "@/lib/utils";

const tile =
  "flex w-20 flex-col items-center gap-1.5 rounded-lg px-1 py-2 text-xs outline-none hover:bg-white/15 focus-visible:ring-[3px] focus-visible:ring-white/70";
const circle = "grid size-10 place-items-center rounded-full text-shadow-none";

/** The user's own website links, as on a normal browser home page. */
export function Shortcuts() {
  const [items, setItems] = useShortcuts();
  /** Position being edited; items.length means a new one. */
  const [editing, setEditing] = useState<number | null>(null);

  function save(shortcut: Shortcut) {
    const next = [...items];
    next[editing!] = shortcut;
    setItems(next);
    setEditing(null);
  }

  return (
    <nav aria-label="Shortcuts">
      <ul className="mx-auto flex max-w-[27rem] flex-wrap justify-center gap-1">
        {items.map((item, i) => (
          <li key={i} className="group relative">
            <a href={item.url} title={item.url} className={tile}>
              <span className={cn(circle, "bg-white/90 text-neutral-900")}>
                <SiteIcon key={item.url} {...item} />
              </span>
              <bdi className="w-full truncate text-center">{item.name}</bdi>
            </a>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Options for ${item.name}`}
                  className="absolute top-0 right-0 size-6 rounded-full text-white opacity-0 group-hover:opacity-100 hover:bg-white/20 hover:text-white focus-visible:opacity-100 data-[state=open]:opacity-100 dark:hover:bg-white/20"
                >
                  <MoreVertical className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start">
                <DropdownMenuItem onSelect={() => setEditing(i)}>Edit</DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onSelect={() => setItems(items.filter((_, n) => n !== i))}>
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        ))}
        {items.length < MAX_SHORTCUTS && (
          <li>
            <button type="button" aria-label="Add shortcut" className={tile} onClick={() => setEditing(items.length)}>
              <span className={cn(circle, "bg-white/20")}>
                <Plus className="size-5" />
              </span>
              Add
            </button>
          </li>
        )}
      </ul>
      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="sm:max-w-sm">
          {editing !== null && <ShortcutForm shortcut={items[editing]} onSave={save} />}
        </DialogContent>
      </Dialog>
    </nav>
  );
}

function SiteIcon({ name, url }: Shortcut) {
  const [failed, setFailed] = useState(false);
  // Firefox has no saved icons for extensions, so it shows the first letter.
  if (failed) return <span className="text-base font-medium uppercase">{[...name][0]}</span>;
  return <img src={iconFor(url)} alt="" className="size-5" onError={() => setFailed(true)} />;
}

function ShortcutForm({ shortcut, onSave }: { shortcut?: Shortcut; onSave: (shortcut: Shortcut) => void }) {
  const [address, setAddress] = useState(shortcut?.url ?? "");
  const [name, setName] = useState(shortcut?.name ?? "");
  const [invalid, setInvalid] = useState(false);

  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        const url = parseAddress(address);
        if (url) onSave({ url: url.href, name: name.trim() || siteName(url) });
        else setInvalid(true);
      }}
    >
      <DialogHeader>
        <DialogTitle>{shortcut ? "Edit shortcut" : "Add shortcut"}</DialogTitle>
        <DialogDescription className="sr-only">A link to a website on your new tab page.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-2">
        <Label htmlFor="shortcut-address">Website</Label>
        <Input
          id="shortcut-address"
          autoFocus
          inputMode="url"
          placeholder="example.com"
          value={address}
          aria-invalid={invalid}
          aria-describedby={invalid ? "shortcut-error" : undefined}
          onChange={(e) => {
            setAddress(e.target.value);
            setInvalid(false);
          }}
        />
        {invalid && (
          <p id="shortcut-error" role="alert" className="text-sm text-destructive">
            Enter a web address, such as example.com
          </p>
        )}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="shortcut-name">Name (optional)</Label>
        <Input id="shortcut-name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <Button type="submit">Save</Button>
      </DialogFooter>
    </form>
  );
}
