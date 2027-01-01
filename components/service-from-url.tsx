"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

/** Reads ?service=casual|permanent so the hire buttons preselect the right option. */
export default function ServiceFromUrl({ onService }: { onService: (service: "casual" | "permanent") => void }) {
  const service = useSearchParams()?.get("service");
  useEffect(() => {
    if (service === "casual" || service === "permanent") onService(service);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service]);
  return null;
}
