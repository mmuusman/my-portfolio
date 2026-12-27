import type { Metadata } from "next";
import { ProfileUniverse } from "@/components/profile/profile-universe";
import { profile } from "@/data/profile";
import { pageMetadata } from "@/lib/metadata";

const description = `Explore ${profile.name} in 3D: software engineering, AI integration, projects, experience and ways to get in touch.`;
export const metadata: Metadata = pageMetadata({ title: "3D profile", shareTitle: `The human behind the code | ${profile.name}`, description, path: "/profile", type: "profile" });

export default function ProfilePage() {
  return (
    <main id="main">
      <ProfileUniverse
        header={
          <header>
            <h1 className="display text-[clamp(2.4rem,9vw,3.4rem)] leading-[0.98] xl:text-[3.9rem]">The human behind the code</h1>
            <p className="title mt-5 text-xl">{profile.name}</p>
            <p className="mt-1 text-lg text-accent">{profile.positioning}</p>
          </header>
        }
      />
    </main>
  );
}
