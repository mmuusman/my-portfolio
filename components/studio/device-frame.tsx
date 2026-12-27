"use client";

import { Laptop, Monitor, Smartphone, Tablet } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** `shrink` is how far a device may be scaled down to fit the height of the window before it is shortened instead. */
export const devices = [
  { id: "desktop", name: "Desktop", width: 1440, height: 900, edge: 1, shrink: 1, icon: Monitor },
  { id: "laptop", name: "Laptop", width: 1280, height: 800, edge: 11, shrink: 1, icon: Laptop },
  { id: "tablet", name: "Tablet", width: 820, height: 1180, edge: 15, shrink: 0.74, icon: Tablet },
  { id: "mobile", name: "Mobile", width: 390, height: 844, edge: 11, shrink: 0.8, icon: Smartphone },
] as const;
export type Device = (typeof devices)[number];
export type DeviceId = Device["id"];

export type Room = { width: number; height: number };

/** The size a page sees on the device, and how much smaller it is drawn here. */
export function fit(device: Device, room: Room, flow: boolean) {
  const phone = room.width < 480;
  const edge = phone ? Math.min(6, device.edge) : device.edge;
  const space = Math.max(200, room.width - edge * 2);
  // On a phone, the "Mobile" device is the phone itself.
  const width = device.id === "mobile" ? Math.min(device.width, space) : device.width;
  const across = Math.min(1, space / width);
  if (flow) return { width, height: null, scale: across, edge };
  const tall = Math.max(440, room.height);
  const scale = Math.min(across, Math.max(phone && device.id === "mobile" ? 1 : device.shrink, tall / device.height));
  return { width, height: Math.round(Math.min(device.height, tall / scale)), scale, edge };
}

const SHELL: Record<DeviceId, string> = {
  desktop: "rounded-xl",
  laptop: "rounded-t-2xl rounded-b-md",
  tablet: "rounded-[1.75rem]",
  mobile: "rounded-[2.4rem]",
};

/**
 * A device around a demo. `flow` demos grow with their content and scroll with
 * the page. The others get a real viewport height and scroll inside.
 */
export function DeviceFrame({ device, room, flow, children }: { device: Device; room: Room; flow: boolean; children: ReactNode }) {
  const content = useRef<HTMLDivElement>(null);
  const [natural, setNatural] = useState({ height: 480, loaded: false });
  const { width, height, scale, edge } = fit(device, room, flow);

  useEffect(() => {
    const element = content.current!;
    const observer = new ResizeObserver(() => setNatural({ height: element.offsetHeight, loaded: !element.querySelector("[data-loading]") }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    // Until a demo has arrived and been measured it keeps a screen of space, so nothing below it jumps.
    <div className={`mx-auto w-fit max-w-full ${flow && !natural.loaded ? "min-h-svh" : ""}`}>
      <div className={`relative border-solid border-surface-2 shadow-(--lift) outline outline-1 outline-line-strong ${SHELL[device.id]}`} style={{ borderWidth: edge, width: width * scale + edge * 2 }}>
        <div className={device.id === "mobile" ? "overflow-hidden rounded-[1.7rem]" : device.id === "tablet" ? "overflow-hidden rounded-2xl" : "overflow-hidden rounded-[inherit]"} style={{ height: (height ?? natural.height) * scale }}>
          <div ref={content} data-device={device.id} style={{ width, height: height ?? undefined, transform: scale < 1 ? `scale(${scale})` : undefined, transformOrigin: "0 0" }}>
            {children}
          </div>
        </div>
      </div>
      {device.id === "laptop" ? <div aria-hidden="true" className="relative left-1/2 h-3 w-[calc(100%+2.5rem)] max-w-[calc(100vw-1rem)] -translate-x-1/2 rounded-b-2xl border border-line-strong bg-surface-2 max-sm:w-full" /> : null}
    </div>
  );
}
