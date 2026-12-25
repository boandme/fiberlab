"use client";
import { useEffect, useState } from "react";

/** A number box that lets you clear it and type a new value; it only reports positive numbers. */
export function NumberField({ id, value, onCommit, min, max, step, className = "field" }: { id: string; value: number; onCommit: (n: number) => void; min?: number; max?: number; step?: number; className?: string }) {
  const [text, setText] = useState(String(value));
  useEffect(() => { setText((t) => (Number(t) === value ? t : String(value))); }, [value]);
  return (
    <input
      id={id}
      type="number"
      inputMode="decimal"
      min={min}
      max={max}
      step={step}
      className={className}
      value={text}
      onChange={(e) => { setText(e.target.value); const n = Number(e.target.value); if (e.target.value !== "" && n > 0) onCommit(n); }}
      onBlur={() => { if (!(Number(text) > 0)) setText(String(value)); }}
    />
  );
}

