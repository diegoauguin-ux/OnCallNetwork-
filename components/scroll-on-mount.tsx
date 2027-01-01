"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Brings a confirmation message into view: the page gets shorter when a long form is replaced by it. */
export default function ScrollOnMount({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "center" });
  }, []);
  return (
    <div ref={ref} role="status" className={className}>
      {children}
    </div>
  );
}
