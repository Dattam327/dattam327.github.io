// Contact details shown on the site. Leave a field null to hide it everywhere.
export const site = {
  name: "Datta Mullapudi",
  school: "Texas A&M University",
  major: "Mechatronics Engineering",
  degree: "B.S. Multidisciplinary Engineering, Mechatronics Track", // confirm exact title with Datta
  graduation: "December 2027",
  tagline: "I design mechanical systems and build the software and test equipment used to verify them.",
  seeking: "Seeking Summer 2027 engineering internships",
  location: "Texas · open to relocation",
  github: "https://github.com/Dattam327",
  linkedin: "https://www.linkedin.com/in/dattam327",
  email: "mullapudi.dattasastry@gmail.com" as string | null, // e.g. "name@example.com"
  resumePdf: (import.meta.env.VITE_PREVIEW ? null : "Datta_Mullapudi_Resume.pdf") as string | null, // the preview host cannot serve PDFs
  resumeImage: "img/resume.webp" as string | null, // page image of the same resume
  // The preview host cannot serve PDFs; the real build ships the PDFs.
  drawingPdf: import.meta.env.VITE_PREVIEW ? null : "img/VH-03_rear_end_cap.pdf",
};
