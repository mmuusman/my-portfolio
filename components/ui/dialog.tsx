"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { useScrollControl } from "@/components/providers/smooth-scroll";
import { coverWorld } from "@/components/world/runtime";

/**
 * A modal on the native dialog element: the browser provides the focus trap,
 * Escape and the inert background, and returns focus to whatever opened it.
 * The 3D world rests behind it, unless the dialog itself shows the world.
 */
export function Dialog({ open, onClose, label, title, children, className = "", bare = false, showsWorld = false }: { open: boolean; onClose: () => void; label: string; title?: ReactNode; children: ReactNode; className?: string; bare?: boolean; showsWorld?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { stop, start } = useScrollControl();

  useEffect(() => {
    const dialog = ref.current!;
    if (!open) return;
    dialog.showModal();
    stop();
    const uncover = showsWorld ? null : coverWorld();
    const root = document.documentElement;
    const gap = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    root.style.paddingRight = gap ? `${gap}px` : "";
    return () => {
      dialog.close();
      uncover?.();
      root.style.overflow = "";
      root.style.paddingRight = "";
      start();
    };
  }, [open, stop, start, showsWorld]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => event.target === ref.current && onClose()}
      data-lenis-prevent
      className={`m-auto max-h-none max-w-none bg-transparent p-0 text-foreground ${className}`}
    >
      {open ? (
        bare ? (
          children
        ) : (
          <div className="sheet flex max-h-[min(92dvh,60rem)] flex-col overflow-hidden rounded-2xl border border-line bg-background shadow-(--lift)">
            <div className="flex items-center gap-4 border-b border-line py-2.5 pl-5 pr-2.5 sm:pl-7">
              <div className="title min-w-0 flex-1 text-lg">{title}</div>
              <button type="button" className="btn btn-line btn-small btn-icon" onClick={onClose} aria-label="Close">
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain p-5 sm:p-7">{children}</div>
          </div>
        )
      ) : null}
    </dialog>
  );
}
