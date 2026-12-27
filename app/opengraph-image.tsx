import { profile } from "@/data/profile";
import { ogImage, ogSize } from "@/lib/og";

export const alt = `${profile.name}, ${profile.positioning}, with a portrait inside a ringed frame`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ title: profile.name, subtitle: profile.positioning, image: "profile.jpg", round: true });
}
