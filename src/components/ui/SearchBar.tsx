import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BODIES } from "../../data/planets";
import { useSolarSystem } from "../../store/useSolarSystem";

/** Search across body names and facts; selecting a result focuses it */
export function SearchBar() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const setFocus = useSolarSystem((s) => s.setFocus);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return BODIES.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.facts.some((f) => f.toLowerCase().includes(q)) ||
        b.description.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query]);

  const select = (id: string) => {
    setFocus(id);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  };

  return (
    <div className="pointer-events-auto relative w-44 sm:w-64">
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        placeholder="Search planets, facts…"
        className="glass w-full !rounded-full px-4 py-2 text-sm text-cyan-100 placeholder-slate-500 outline-none focus:border-cyan-300/60"
        aria-label="Search solar system"
      />
      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="glass absolute left-0 right-0 top-12 z-30 overflow-hidden p-1"
          >
            {results.map((b) => (
              <li key={b.id}>
                <button
                  onMouseDown={() => select(b.id)}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-200 transition-colors hover:bg-cyan-400/10"
                >
                  <span className="font-display text-cyan-200">{b.name}</span>
                  <span className="ml-2 text-xs text-slate-400">
                    {b.description.slice(0, 48)}…
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
