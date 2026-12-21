"use client";
import { forwardRef, useRef } from "react";
import { SIZES } from "@/lib/shop";

/** Accessible size picker (radiogroup, roving tabindex, arrow-key navigation). Controlled. */
const Sizes = forwardRef<
  HTMLDivElement,
  {
    value: string;
    onChange: (size: string) => void;
    error?: string;
    unavailable?: string[];
  }
>(function Sizes({ value, onChange, error, unavailable = [] }, ref) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = SIZES.filter((s) => !unavailable.includes(s.value));
  const tabbable = value && enabled.some((s) => s.value === value) ? value : enabled[0]?.value;

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const dir =
      e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    for (let step = 1; step <= SIZES.length; step++) {
      const next = (index + dir * step + SIZES.length * step) % SIZES.length;
      if (!unavailable.includes(SIZES[next].value)) {
        refs.current[next]?.focus();
        onChange(SIZES[next].value);
        return;
      }
    }
  };

  return (
    <div ref={ref} tabIndex={-1} className="outline-none">
      <div
        role="radiogroup"
        aria-labelledby="size-label"
        aria-describedby={error ? "size-error" : undefined}
        aria-invalid={error ? true : undefined}
        className="mt-3 flex flex-wrap gap-2.5"
      >
        {SIZES.map((s, i) => {
          const checked = value === s.value;
          const off = unavailable.includes(s.value);
          return (
            <button
              key={s.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={`Size ${s.label}${off ? " (unavailable)" : ""}`}
              disabled={off}
              tabIndex={s.value === tabbable ? 0 : -1}
              onClick={() => onChange(s.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`inline-flex h-11 min-w-[2.75rem] items-center justify-center rounded-full border px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-300 disabled:line-through ${
                checked
                  ? "border-gray-900 bg-gray-900 text-white"
                  : error
                    ? "border-red-400 text-gray-800 hover:border-gray-900"
                    : "border-gray-300 text-gray-800 hover:border-gray-900"
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>
      {error && (
        <p id="size-error" role="alert" className="mt-2 text-sm font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
});

export default Sizes;
