import type { SubjectId } from "./ras-data"
import type { DayPlanType } from "./ras-plan"

export type WorkspaceSectionId =
  | "overview"
  | "subject-hub"
  | "plan"
  | "syllabus"
  | "roi"
  | "formulas"

export const SUBJECT_COLOR_VARS: Record<SubjectId, string> = {
  "raj-polity": "var(--subj-raj-polity)",
  "indian-polity": "var(--subj-indian-polity)",
  "raj-geo": "var(--subj-raj-geo)",
  "world-india-geo": "var(--subj-world-geo)",
  "raj-economy": "var(--subj-raj-economy)",
  "indian-economy": "var(--subj-indian-economy)",
  "raj-history": "var(--subj-raj-history)",
  "indian-history": "var(--subj-indian-history)",
  "science-tech": "var(--subj-science-tech)",
  "reasoning-maths": "var(--subj-reasoning)",
  "current-affairs": "var(--subj-current-affairs)",
}

export const WORKSPACE_COLOR_VARS: Record<WorkspaceSectionId, string> = {
  overview: "var(--nav-overview)",
  "subject-hub": "var(--nav-subject-hub)",
  plan: "var(--nav-plan)",
  syllabus: "var(--nav-syllabus)",
  roi: "var(--nav-roi)",
  formulas: "var(--nav-formulas)",
}

export const DAY_TYPE_COLOR_VARS: Record<DayPlanType, string> = {
  study: "var(--nav-overview)",
  backlog: "var(--nav-plan)",
  mock: "var(--nav-formulas)",
  revision: "var(--nav-syllabus)",
}

export const FORMULA_AREA_COLOR_VARS: Record<string, string> = {
  Arithmetic: "var(--subj-reasoning)",
  Series: "var(--subj-current-affairs)",
  Reasoning: "var(--subj-raj-polity)",
  Counting: "var(--subj-indian-history)",
  Statistics: "var(--subj-indian-polity)",
  Mensuration: "var(--subj-world-geo)",
  Physics: "var(--subj-science-tech)",
  Chemistry: "var(--subj-raj-history)",
  Economy: "var(--subj-raj-economy)",
  Geography: "var(--subj-raj-geo)",
}

/**
 * Resolve SubjectId from a primarySubject or Study Order string
 */
export function resolveSubjectIdFromLabel(label: string): SubjectId {
  const lower = label.toLowerCase()
  if (lower.includes("rajasthan polity") || lower.includes("raj polity"))
    return "raj-polity"
  if (lower.includes("indian polity")) return "indian-polity"
  if (lower.includes("rajasthan geo") || lower.includes("raj geo"))
    return "raj-geo"
  if (lower.includes("world") || lower.includes("india/world"))
    return "world-india-geo"
  if (lower.includes("rajasthan economy") || lower.includes("raj eco"))
    return "raj-economy"
  if (lower.includes("indian economy")) return "indian-economy"
  if (lower.includes("rajasthan history") || lower.includes("raj history"))
    return "raj-history"
  if (lower.includes("indian history")) return "indian-history"
  if (lower.includes("science")) return "science-tech"
  if (lower.includes("reasoning") || lower.includes("maths"))
    return "reasoning-maths"
  if (lower.includes("current affairs") || lower.includes("12-month ca"))
    return "current-affairs"
  if (lower.includes("rajasthan")) return "raj-history"
  return "raj-polity"
}

export function getSoftPillStyle(colorVar: string): React.CSSProperties {
  return {
    backgroundColor: `color-mix(in oklch, ${colorVar} 14%, transparent)`,
    color: colorVar,
    borderColor: `color-mix(in oklch, ${colorVar} 34%, transparent)`,
  }
}

export function getSolidPillStyle(colorVar: string): React.CSSProperties {
  return {
    backgroundColor: colorVar,
    color: "var(--primary-foreground)",
    borderColor: colorVar,
  }
}

export function getLeftAccentStyle(colorVar: string): React.CSSProperties {
  return {
    borderLeftWidth: "4px",
    borderLeftColor: colorVar,
  }
}

export function getColorfulBlockStyle(colorVar: string): React.CSSProperties {
  return {
    backgroundColor: `color-mix(in oklch, ${colorVar} 12%, var(--card))`,
    borderColor: `color-mix(in oklch, ${colorVar} 42%, var(--border))`,
    borderLeftWidth: "4px",
    borderLeftColor: colorVar,
  }
}
