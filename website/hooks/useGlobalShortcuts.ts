"use client";

import { useEffect, useRef } from "react";

interface GlobalShortcutsOptions {
  onCommandPalette?: () => void;
  onQuickCapture?: () => void;
}

export function useGlobalShortcuts(options: GlobalShortcutsOptions = {}) {
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isEditable =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      // ⌘K / Ctrl+K — Open Command Palette
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        optionsRef.current.onCommandPalette?.();
        return;
      }

      // N — Quick Capture (only when no text input is focused)
      if (e.key === "n" && !e.metaKey && !e.ctrlKey && !e.altKey && !isEditable) {
        e.preventDefault();
        optionsRef.current.onQuickCapture?.();
        return;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
}
