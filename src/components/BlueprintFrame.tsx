"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * Dashed drafting frame with corner ticks, like a selected object in a design tool.
 * With a label it also shows the object's real size on screen.
 */
export function BlueprintFrame({
  label,
  children,
  className = "",
}: {
  label?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState("");

  useEffect(() => {
    const el = ref.current;
    if (!el || !label) return;
    const ro = new ResizeObserver(() => setSize(`${el.offsetWidth} × ${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, [label]);

  const tick = "pointer-events-none absolute h-2 w-2 border-[#bfe2ff]/85";
  const note = "pointer-events-none absolute font-mono-note text-[9px] whitespace-nowrap";
  return (
    <div
      ref={ref}
      className={`relative border border-dashed border-[#8ecaff]/35 p-2.5 ${className}`}
    >
      <span aria-hidden="true" className={`${tick} -top-[2px] -left-[2px] border-t border-l`} />
      <span aria-hidden="true" className={`${tick} -top-[2px] -right-[2px] border-t border-r`} />
      <span aria-hidden="true" className={`${tick} -bottom-[2px] -left-[2px] border-b border-l`} />
      <span aria-hidden="true" className={`${tick} -right-[2px] -bottom-[2px] border-r border-b`} />
      {label && (
        <>
          <span
            aria-hidden="true"
            className={`${note} -top-5 left-0 tracking-[0.12em] text-[#9ad4ff]/40 uppercase`}
          >
            {label}
          </span>
          <span aria-hidden="true" className={`${note} tabular right-0 -bottom-5 text-[#ebd4a2]/40`}>
            {size}
          </span>
        </>
      )}
      {children}
    </div>
  );
}
