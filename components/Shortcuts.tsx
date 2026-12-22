import { Globe, MoreVertical, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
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
        <DialogContent
          showCloseButton={false}
          className="rounded-[2rem] border-white/15 bg-neutral-950/45 p-7 text-white shadow-2xl backdrop-blur-2xl backdrop-saturate-150 sm:max-w-sm"
        >
          {editing !== null && <ShortcutForm shortcut={items[editing]} onSave={save} />}
        </DialogContent>
      </Dialog>
    </nav>
  );
}

function SiteIcon({ name, url }: Shortcut) {
  const [failed, setFailed] = useState(false);
  // Firefox has no saved icons for extensions, so it shows the first letter.
  if (failed) return <span className="font-medium uppercase">{[...name][0]}</span>;
  return <img src={iconFor(url)} alt="" className="size-1/2" onError={() => setFailed(true)} />;
}

/** The shortcut itself, larger, taking shape as the address is typed. */
function ShortcutForm({ shortcut, onSave }: { shortcut?: Shortcut; onSave: (shortcut: Shortcut) => void }) {
  const [address, setAddress] = useState(shortcut?.url ?? "");
  const [name, setName] = useState(shortcut?.name ?? "");
  const [invalid, setInvalid] = useState(false);
  const url = parseAddress(address);

  return (
    <form
      noValidate
      className="flex flex-col items-center"
      onSubmit={(e) => {
        e.preventDefault();
        if (url) onSave({ url: url.href, name: name.trim() || siteName(url) });
        else setInvalid(true);
      }}
    >
      <DialogTitle className="sr-only">{shortcut ? "Edit shortcut" : "Add shortcut"}</DialogTitle>
      <DialogDescription className="sr-only">A link to a website on your new tab page.</DialogDescription>

      <div
        className={cn(
          "grid size-20 place-items-center rounded-full text-3xl transition-colors duration-300",
          url ? "bg-white/90 text-neutral-900 shadow-lg" : "bg-white/10 text-white/60",
        )}
      >
        <div
          key={url?.hostname ?? ""}
          className="grid size-full animate-in place-items-center duration-300 fade-in zoom-in-75 motion-reduce:animate-none"
        >
          {url ? <SiteIcon name={name.trim() || siteName(url)} url={url.href} /> : <Globe className="size-8" strokeWidth={1.25} />}
        </div>
      </div>

      <Input
        aria-label="Name (optional)"
        maxLength={40}
        placeholder={url ? siteName(url) : "Name"}
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="mt-3 h-10 border-0 bg-transparent text-center font-serif text-2xl shadow-none placeholder:text-white/60 focus-visible:bg-white/10 focus-visible:ring-0 md:text-2xl dark:bg-transparent"
      />

      <div
        className={cn(
          "mt-4 flex w-full items-center rounded-full bg-white/10 p-1.5 ring-1 ring-white/15 transition-shadow has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-white/70",
          invalid && "ring-destructive has-[input:focus-visible]:ring-destructive",
        )}
      >
        <Input
          autoFocus
          aria-label="Website"
          inputMode="url"
          spellCheck={false}
          autoComplete="off"
          placeholder="Type a website"
          value={address}
          aria-invalid={invalid}
          aria-describedby={invalid ? "shortcut-error" : undefined}
          onChange={(e) => {
            setAddress(e.target.value);
            setInvalid(false);
          }}
          className="h-9 border-0 bg-transparent pl-4 text-base shadow-none placeholder:text-white/60 focus-visible:ring-0 aria-invalid:ring-0 md:text-base dark:bg-transparent"
        />
        <Button type="submit" className="rounded-full px-5">
          {shortcut ? "Save" : "Add"}
        </Button>
      </div>
      {invalid && (
        <p id="shortcut-error" role="alert" className="mt-3 text-sm text-destructive">
          Enter a web address, such as example.com
        </p>
      )}
    </form>
  );
}
