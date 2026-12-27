/**
 * Single source of truth for personal details used across the site.
 * Edit values here instead of searching through components.
 */
export const profile = {
  name: "Mian Muhammad Usman",
  initials: "MU",
  title: "Full Stack Developer | AI Integrator",
  /** The one-line positioning used in the hero, metadata and GitHub profile. */
  positioning: "Software Engineering × AI Integration",
  location: "Islamabad, Pakistan",
  email: "mianusman.dev@gmail.com",
  siteUrl: "https://mian-usman-portfolio.vercel.app",
  github: "https://github.com/mmuusman",
  linkedin: "https://www.linkedin.com/in/mianmusman/",
  /** Shown in the hero. Keep it to one or two sentences. */
  intro:
    "I build modern web and mobile applications, develop backend systems, and integrate AI capabilities into practical software products.",
  /** Contact form endpoint (Formspree). Public by design — it is not a secret. */
  formEndpoint: "https://formspree.io/f/mppajddp",
} as const;

/** Primary navigation. Each id is a section on the home page; `page` is its standalone route. */
export const navLinks = [
  { label: "About", href: "/#about", id: "about", page: "/about" },
  { label: "Skills", href: "/#skills", id: "skills", page: "/#skills" },
  { label: "Projects", href: "/#projects", id: "projects", page: "/projects" },
  { label: "Lab", href: "/#lab", id: "lab", page: "/lab" },
  { label: "Experience", href: "/#experience", id: "experience", page: "/experience" },
  { label: "Contact", href: "/#contact", id: "contact", page: "/contact" },
] as const;
