import { GradientBackground } from "@/components/GradientBackground";
import { colorFor, sceneFor, seedFor, type BackgroundSettings } from "@/lib/background";

export function Background({ settings, day }: { settings: BackgroundSettings; day: number }) {
  if (settings.kind === "solid") {
    return <div aria-hidden className="absolute inset-0" style={{ background: colorFor(settings, day) }} />;
  }
  if (settings.kind === "gradient") {
    return (
      <div aria-hidden className="absolute inset-0 overflow-hidden bg-neutral-900">
        <GradientBackground seed={seedFor(settings, day)} />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-black/45 to-transparent" />
      </div>
    );
  }
  const scene = sceneFor(settings, day);
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-neutral-900">
      <img
        key={scene.id}
        src={`/scenes/${scene.id}.webp`}
        alt=""
        className="size-full object-cover transition-opacity duration-500 motion-reduce:transition-none starting:opacity-0"
      />
      {/* Each photo is darkened only as much as white text on it needs. */}
      <div className="absolute inset-0 bg-black" style={{ opacity: scene.dim }} />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-black/55 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/40 to-transparent" />
    </div>
  );
}
