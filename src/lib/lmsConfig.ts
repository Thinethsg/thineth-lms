import { prisma } from "./prisma";

export interface CustomSection {
  id: string;
  title: string;
  body: string;
}

export interface LmsConfig {
  brandName: string;
  brandTagline: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  showFeaturesSection: boolean;
  showCoursesSection: boolean;
  showNoticesLink: boolean;
  enabledTools: {
    courses: boolean;
    classes: boolean;
    notices: boolean;
    payments: boolean;
    exams: boolean;
    tracking: boolean;
    aiTutor: boolean;
  };
  customSections: CustomSection[];
}

export const DEFAULT_LMS_CONFIG: LmsConfig = {
  brandName: "Thineth Gamage Academy",
  brandTagline: "Academy & Student LMS",
  heroBadge: "Official Learning Portal — Thineth Gamage Academy",
  heroTitle: "Master Technology & Design with Structured Mentorship",
  heroSubtitle:
    "Join live classes, access categorized HD recordings, submit timed exams, pay via Sri Lankan banks or card, and track your printed study packs delivered right to your doorstep.",
  showFeaturesSection: true,
  showCoursesSection: true,
  showNoticesLink: true,
  enabledTools: {
    courses: true,
    classes: true,
    notices: true,
    payments: true,
    exams: true,
    tracking: true,
    aiTutor: true,
  },
  customSections: [],
};

export async function getLmsConfig(): Promise<LmsConfig> {
  try {
    const row = await prisma.siteContent.findUnique({
      where: { key: "lms_config" },
    });
    if (!row?.body) return DEFAULT_LMS_CONFIG;
    const parsed = JSON.parse(row.body) as Partial<LmsConfig>;
    return {
      ...DEFAULT_LMS_CONFIG,
      ...parsed,
      enabledTools: {
        ...DEFAULT_LMS_CONFIG.enabledTools,
        ...(parsed.enabledTools || {}),
      },
      customSections: Array.isArray(parsed.customSections)
        ? parsed.customSections
        : [],
    };
  } catch {
    return DEFAULT_LMS_CONFIG;
  }
}
