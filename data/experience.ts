export type Role = {
  company: string;
  title: string;
  period: string;
  location?: string;
  points: string[];
};

/** Most recent first. Dates are shown exactly as supplied. */
export const roles: Role[] = [
  {
    company: "Ezitech Software House (Pvt.) Ltd.",
    title: "Full Stack Development Intern",
    period: "September 2026 – November 2026",
    points: [
      "Built and deployed responsive full-stack web applications.",
      "Developed frontend interfaces using React, Vite, and JavaScript.",
      "Designed relational database schemas and implemented authentication.",
      "Integrated backend APIs with frontend applications.",
      "Used Git and GitHub for version control and collaboration.",
    ],
  },
  {
    company: "APEXTEK Islamabad",
    title: "Web Development Intern",
    period: "July 2026 – September 2026",
    points: [
      "Developed responsive web interfaces using HTML, CSS, and JavaScript.",
      "Used Figma and Stitch for UI design.",
      "Used Git and GitHub for version control.",
      "Deployed web projects with Vercel.",
      "Explored AI-assisted development workflows.",
    ],
  },
  {
    company: "Upwork",
    title: "Freelance Data Entry & Technical Support",
    period: "December 2022 – February 2023",
    location: "Remote",
    points: [
      "Provided freelance data entry and basic technical support services.",
      "Worked remotely, focusing on accuracy and timely completion of tasks.",
    ],
  },
];

export const education = [
  {
    school: "Iqra University",
    credential: "Bachelor of Science in Computer Science (BSCS)",
    period: "2024 – 2028",
    status: "In progress",
  },
  {
    school: "Construction Technology and Training Institute",
    credential: "Diploma of Associate Engineering (DAE), Information and Communication Technology",
    period: "2020 – 2023",
    status: null,
  },
] as const;

/** No credential IDs or links are shown because none have been verified. */
export const certifications = [
  {
    name: "Information Technology Specialist — HTML5 Application Development",
    issuer: "Certiport",
    date: "July 2025",
  },
  {
    name: "Web Development",
    issuer: "Upskillist",
    date: "August 2022",
  },
] as const;
