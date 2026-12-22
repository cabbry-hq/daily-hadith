import { useCallback, useEffect, useState } from "react";

function load<T extends object>(key: string, defaults: T): T {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(key) ?? "{}") };
  } catch {
    return defaults;
  }
}

/**
 * Settings kept in localStorage, which the popup and new tab share without any
 * permission. `defaults` must be a constant.
 */
export function useSettings<T extends object>(key: string, defaults: T) {
  const [settings, setSettings] = useState(() => load(key, defaults));

  useEffect(() => {
    // Fires in the other open pages of the extension, not in this one.
    const sync = (e: StorageEvent) => {
      if (e.key === key) setSettings(load(key, defaults));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key, defaults]);

  const update = useCallback(
    (patch: Partial<T>) => {
      const next = { ...load(key, defaults), ...patch };
      localStorage.setItem(key, JSON.stringify(next));
      setSettings(next);
    },
    [key, defaults],
  );

  return [settings, update] as const;
}
