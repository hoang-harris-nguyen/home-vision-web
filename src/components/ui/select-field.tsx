"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./select-field.module.css";

export function SelectField({ id, label, placeholder, value, options, invalid, onChange }: {
  id: string; label: string; placeholder: string; value: string;
  options: readonly (readonly [string, string])[]; invalid?: boolean; onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find(([code]) => code === value)?.[1];
  useEffect(() => {
    const close = (event: MouseEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close); return () => document.removeEventListener("mousedown", close);
  }, []);
  return <div className={styles.wrapper} ref={ref}>
    <label className={styles.label} htmlFor={id}>{label}</label>
    <button id={id} className={styles.trigger} type="button" aria-haspopup="listbox" aria-expanded={open} data-invalid={invalid || undefined} onClick={() => setOpen((current) => !current)}>
      <span className={selected ? undefined : styles.placeholder}>{selected ?? placeholder}</span><span className={styles.chevron} aria-hidden="true" />
    </button>
    {open ? <div className={styles.listbox} role="listbox" aria-labelledby={id}>
      <button className={styles.option} type="button" role="option" aria-selected={!value} onClick={() => { onChange(""); setOpen(false); }}>{placeholder}</button>
      {options.map(([code, name]) => <button className={styles.option} type="button" role="option" aria-selected={code === value} key={code} onClick={() => { onChange(code); setOpen(false); }}>{name}</button>)}
    </div> : null}
  </div>;
}
