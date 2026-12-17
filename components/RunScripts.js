"use client";
import { useEffect } from "react";

// Runs each section's inline script once after the page mounts.
let ran = false;

export default function RunScripts({ scripts }) {
  useEffect(() => {
    if (ran) return;
    ran = true;
    scripts.forEach((code) => {
      const el = document.createElement("script");
      el.textContent = code;
      document.body.appendChild(el);
    });
  }, [scripts]);
  return null;
}
