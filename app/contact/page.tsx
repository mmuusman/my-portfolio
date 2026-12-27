import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/contact-form";
import { ContactLinks } from "@/components/contact/contact-links";
import { PageHeader, pageShell } from "@/components/site/page-header";
import { profile } from "@/data/profile";
import { pageMetadata } from "@/lib/metadata";

const description = `Contact ${profile.name} about a project, an AI integration or a role.`;
export const metadata: Metadata = pageMetadata({ title: "Contact", description, path: "/contact" });

export default function ContactPage() {
  return (
    <main id="main" className={pageShell}>
      <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <PageHeader title="Contact">A project, an AI integration, or a role. Send a message and I will get back to you.</PageHeader>
          <div className="mt-10">
            <ContactLinks />
          </div>
        </div>
        <ContactForm />
      </div>
    </main>
  );
}
