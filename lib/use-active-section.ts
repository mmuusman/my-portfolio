"use client";

import { useSyncExternalStore } from "react";
import { navLinks } from "@/data/profile";

/** Page order of the homepage, used by the navigation bar and the section rail. */
export const homeSections = [
  { id: "top", label: "Neural Engine" },
  { id: "about", label: "About" },
  { id: "architecture", label: "Architecture" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "lab", label: "Lab" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const satisfies readonly { id: string; label: string }[];

export type NavId = (typeof navLinks)[number]["id"];

function subscribe(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  window.addEventListener("resize", notify);
  return () => {
    window.removeEventListener("scroll", notify);
    window.removeEventListener("resize", notify);
  };
}

/** The last section whose top has passed the upper part of the viewport. */
function read() {
  const line = window.innerHeight * 0.42;
  let current = "";
  for (const { id } of homeSections) {
    const element = document.getElementById(id);
    if (element && element.getBoundingClientRect().top <= line) current = id;
  }
  return current;
}

export const useActiveSection = () => useSyncExternalStore(subscribe, read, () => "");
