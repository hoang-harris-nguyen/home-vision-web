"use client";

import { useEffect, useRef } from "react";

export function useSurfaceFocus(key: string) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [key]);
  return headingRef;
}
