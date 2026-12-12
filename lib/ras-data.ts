export type SubjectId =
  | "raj-history"
  | "indian-history"
  | "world-india-geo"
  | "raj-geo"
  | "indian-polity"
  | "raj-polity"
  | "indian-economy"
  | "raj-economy"
  | "science-tech"
  | "reasoning-maths"
  | "current-affairs"

export type StudyStatus = "Not started" | "In progress" | "Done"

export interface SubjectData {
  id: SubjectId
  name: string
  shortName: string
  isRajasthanUnit: boolean
  yearlyQuestions: {
    2013: number
    2016: number
    2018: number
    2021: number
    2023: number
    2024: number
    2026: number
  }
  defaultStudyHours: number
  defaultEase: number // 1-5
  defaultAccuracy: number // 0-1
  howToAttack: string
  studyOrderRank: number // 1-11 from Visual Playbook p.9
}

export interface ComputedSubjectMetrics extends SubjectData {
  avg2021_26: number
  avgAll7: number
  share2021_26: number // fraction e.g. 0.102
  marks2021_26: number // out of 200
  delta2026: number
  weightageRank: number
  studyHours: number
  ease: number
  expectedAccuracy: number
  expectedNetMarks: number
  netMarksPer10h: number
  priorityRank: number
  verdict: "Quick win" | "Core builder" | "Slow burn"
}

export interface ConceptCard {
  key: string
  subjectId: SubjectId
  subject: string
  topic: string
  timesAsked: number | null
  papersSeen: string
  q2026: string
  seenIn2026: boolean
  conceptInBrief: string
  memoryHook: string
  countBasis: string
}

export interface FormulaItem {
  id: string
  area: string
  concept: string
  formula: string
}

export interface SyllabusSection {
  title?: string
  bullets: string[]
}

export interface SyllabusUnit {
  id: string
  subjectId: SubjectId
  unitTitle: string
  sections: SyllabusSection[]
}

export interface StudyOrderBlock {
  order: string // "0", "Daily", "1".."6", "7".."9"
  block: string
  why: string
  targetDates: string
  startDate: string
  endDate: string
  isPostCorePhase?: boolean
}

export interface TopicOrderItem {
  id: string
  block: number // 1..6
  subject: string
  subjectId: SubjectId
  step: number
  topic: string
}

export interface StudyRule {
  number: number
  rule: string
  meaning: string
}

export interface TopRecurringTopic {
  topic: string
  subject: string
  count: number
  in2026: boolean
}

export const PAPER_META = {
  title: "Rajasthan State & Subordinate Services Combined Competitive (Preliminary) Examination",
  authority: "Rajasthan Public Service Commission (RPSC), Ajmer",
  syllabusDate: "09-01-2026",
  paperSubject: "General Knowledge and General Science",
  level: "Bachelor's Degree Level",
  totalQuestions: 150,
  maxMarks: 200,
  durationHours: 3,
  marksPerCorrect: 4 / 3,
  negativePerWrong: 4 / 9,
  negativeFractionLabel: "1/3",
  rajasthanUnitsAvgQ: 53,
  reasoningFixedQ: 20,
  quickWin58Note:
    "Reasoning + Raj Polity + Raj Geography + Raj Economy average about 58 of 150 questions and give the best marks per study hour.",
  optionERule:
    "Every question needs a circle: A–D or E (5th circle). Leaving more than 10% of questions with no circle leads to disqualification. Always verify the latest RPSC notification.",
  recurringStats: {
    seenAgainIn2026: "30 of 43",
    notSeenIn2026Q100: 13,
    historyBlockTypes2026: "21 of 25",
    taggedSampleSize: "264 of 600 questions (2018–2024)",
  },
} as const

export const PAPER_YEARS = [2013, 2016, 2018, 2021, 2023, 2024, 2026] as const

export const SUBJECTS_DATA: SubjectData[] = [
  {
    id: "raj-history",
    name: "Rajasthan History, Art & Culture",
    shortName: "Raj History & Culture",
    isRajasthanUnit: true,
    yearlyQuestions: { 2013: 14, 2016: 15, 2018: 15, 2021: 16, 2023: 16, 2024: 15, 2026: 14 },
    defaultStudyHours: 120,
    defaultEase: 3,
    defaultAccuracy: 0.7,
    howToAttack: "Static and repetitive, but long. Tables + revision.",
    studyOrderRank: 6,
  },
  {
    id: "indian-history",
    name: "Indian History",
    shortName: "Indian History",
    isRajasthanUnit: false,
    yearlyQuestions: { 2013: 10, 2016: 10, 2018: 12, 2021: 10, 2023: 11, 2024: 10, 2026: 11 },
    defaultStudyHours: 130,
    defaultEase: 2,
    defaultAccuracy: 0.6,
    howToAttack: "Very wide. Stick to the repeating themes.",
    studyOrderRank: 11,
  },
  {
    id: "world-india-geo",
    name: "India & World Geography",
    shortName: "India/World Geography",
    isRajasthanUnit: false,
    yearlyQuestions: { 2013: 10, 2016: 10, 2018: 7, 2021: 8, 2023: 7, 2024: 8, 2026: 10 },
    defaultStudyHours: 70,
    defaultEase: 3,
    defaultAccuracy: 0.6,
    howToAttack: "Maps first, facts second.",
    studyOrderRank: 9,
  },
  {
    id: "raj-geo",
    name: "Geography of Rajasthan",
    shortName: "Raj Geography",
    isRajasthanUnit: true,
    yearlyQuestions: { 2013: 11, 2016: 15, 2018: 13, 2021: 15, 2023: 11, 2024: 13, 2026: 10 },
    defaultStudyHours: 60,
    defaultEase: 4,
    defaultAccuracy: 0.8,
    howToAttack: "Mostly direct recall. Learn lists and districts.",
    studyOrderRank: 3,
  },
  {
    id: "indian-polity",
    name: "Indian Constitution & Polity",
    shortName: "Indian Polity",
    isRajasthanUnit: false,
    yearlyQuestions: { 2013: 14, 2016: 10, 2018: 15, 2021: 10, 2023: 10, 2024: 11, 2026: 9 },
    defaultStudyHours: 70,
    defaultEase: 4,
    defaultAccuracy: 0.8,
    howToAttack: "Fixed Constitution. Articles + bodies.",
    studyOrderRank: 5,
  },
  {
    id: "raj-polity",
    name: "Rajasthan Polity & Administration",
    shortName: "Raj Polity",
    isRajasthanUnit: true,
    yearlyQuestions: { 2013: 11, 2016: 13, 2018: 9, 2021: 13, 2023: 13, 2024: 11, 2026: 16 },
    defaultStudyHours: 45,
    defaultEase: 4,
    defaultAccuracy: 0.8,
    howToAttack: "Small closed list of offices and commissions.",
    studyOrderRank: 1,
  },
  {
    id: "indian-economy",
    name: "Economic Concepts & Indian Economy",
    shortName: "Indian Economy",
    isRajasthanUnit: false,
    yearlyQuestions: { 2013: 6, 2016: 9, 2018: 7, 2021: 6, 2023: 7, 2024: 8, 2026: 9 },
    defaultStudyHours: 60,
    defaultEase: 3,
    defaultAccuracy: 0.6,
    howToAttack: "Concepts + budget + schemes.",
    studyOrderRank: 8,
  },
  {
    id: "raj-economy",
    name: "Economy of Rajasthan",
    shortName: "Raj Economy",
    isRajasthanUnit: true,
    yearlyQuestions: { 2013: 6, 2016: 13, 2018: 12, 2021: 11, 2023: 14, 2024: 13, 2026: 11 },
    defaultStudyHours: 50,
    defaultEase: 3,
    defaultAccuracy: 0.7,
    howToAttack: "State Budget + Economic Review.",
    studyOrderRank: 4,
  },
  {
    id: "science-tech",
    name: "Science & Technology",
    shortName: "Science & Tech",
    isRajasthanUnit: false,
    yearlyQuestions: { 2013: 23, 2016: 18, 2018: 20, 2021: 18, 2023: 18, 2024: 19, 2026: 20 },
    defaultStudyHours: 130,
    defaultEase: 2,
    defaultAccuracy: 0.5,
    howToAttack: "Huge and unpredictable. Be selective.",
    studyOrderRank: 10,
  },
  {
    id: "reasoning-maths",
    name: "Reasoning & Mental Ability",
    shortName: "Reasoning & Maths",
    isRajasthanUnit: false,
    yearlyQuestions: { 2013: 25, 2016: 21, 2018: 20, 2021: 20, 2023: 20, 2024: 20, 2026: 20 },
    defaultStudyHours: 80,
    defaultEase: 4,
    defaultAccuracy: 0.8,
    howToAttack: "Daily practice. Easier if maths is comfortable.",
    studyOrderRank: 2,
  },
  {
    id: "current-affairs",
    name: "Current Affairs",
    shortName: "Current Affairs",
    isRajasthanUnit: false,
    yearlyQuestions: { 2013: 20, 2016: 16, 2018: 20, 2021: 23, 2023: 23, 2024: 22, 2026: 20 },
    defaultStudyHours: 120,
    defaultEase: 3,
    defaultAccuracy: 0.5,
    howToAttack: "Changes every cycle. 20 minutes daily.",
    studyOrderRank: 7,
  },
]

export interface SubjectOverride {
  studyHours: number
  ease: number
  expectedAccuracy: number
}

export function computeAllSubjects(
  overrides: Partial<Record<SubjectId, SubjectOverride>> = {}
): ComputedSubjectMetrics[] {
  const preliminary = SUBJECTS_DATA.map((s) => {
    const ov = overrides[s.id]
    const studyHours = ov?.studyHours ?? s.defaultStudyHours
    const ease = ov?.ease ?? s.defaultEase
    const expectedAccuracy = ov?.expectedAccuracy ?? s.defaultAccuracy

    const q = s.yearlyQuestions
    const avg2021_26 = (q[2021] + q[2023] + q[2024] + q[2026]) / 4
    const avgAll7 = (q[2013] + q[2016] + q[2018] + q[2021] + q[2023] + q[2024] + q[2026]) / 7
    const share2021_26 = avg2021_26 / 150
    const marks2021_26 = (avg2021_26 * 200) / 150
    const delta2026 = q[2026] - avg2021_26
    const expectedNetMarks =
      avg2021_26 * (expectedAccuracy * (4 / 3) - (1 - expectedAccuracy) * (4 / 9))
    const netMarksPer10h = studyHours > 0 ? (expectedNetMarks / studyHours) * 10 : 0
    const verdict: ComputedSubjectMetrics["verdict"] =
      netMarksPer10h >= 1.8
        ? "Quick win"
        : netMarksPer10h >= 1.0
          ? "Core builder"
          : "Slow burn"

    return {
      ...s,
      avg2021_26,
      avgAll7,
      share2021_26,
      marks2021_26,
      delta2026,
      weightageRank: 0,
      studyHours,
      ease,
      expectedAccuracy,
      expectedNetMarks,
      netMarksPer10h,
      priorityRank: 0,
      verdict,
    }
  })

  // Compute Excel-equivalent RANK() for avg2021_26 and netMarksPer10h
  for (const item of preliminary) {
    const higherWeightage = preliminary.filter(
      (other) => other.avg2021_26 > item.avg2021_26
    ).length
    item.weightageRank = higherWeightage + 1

    const higherPriority = preliminary.filter(
      (other) => other.netMarksPer10h > item.netMarksPer10h
    ).length
    item.priorityRank = higherPriority + 1
  }

  return preliminary
}

export const TOP_20_RECURRING_TOPICS: TopRecurringTopic[] = [
  { topic: "Budgeting", subject: "Indian Economy", count: 11, in2026: false },
  { topic: "Painting & handicrafts", subject: "Raj History & Culture", count: 9, in2026: true },
  { topic: "Rise of modern Rajasthan", subject: "Raj History & Culture", count: 9, in2026: true },
  { topic: "Ancient language & literature", subject: "Indian History", count: 9, in2026: false },
  { topic: "Biodiversity & conservation", subject: "Raj Geography", count: 9, in2026: true },
  { topic: "Freedom struggle", subject: "Indian History", count: 8, in2026: true },
  { topic: "Irrigation & water conservation", subject: "Raj Geography", count: 8, in2026: true },
  { topic: "District administration & Panchayati Raj", subject: "Raj Polity", count: 8, in2026: true },
  { topic: "Constituent Assembly", subject: "Indian Polity", count: 7, in2026: true },
  { topic: "Constitutional amendments", subject: "Indian Polity", count: 7, in2026: false },
  { topic: "Major landforms (world)", subject: "India/World Geography", count: 6, in2026: true },
  { topic: "Climate", subject: "Raj Geography", count: 6, in2026: true },
  { topic: "President", subject: "Indian Polity", count: 6, in2026: true },
  { topic: "Parliament", subject: "Indian Polity", count: 6, in2026: false },
  { topic: "Major dynasties", subject: "Indian History", count: 5, in2026: true },
  { topic: "World rivers, lakes, straits", subject: "India/World Geography", count: 5, in2026: true },
  { topic: "Minerals & energy", subject: "Raj Geography", count: 5, in2026: true },
  { topic: "Vidhan Sabha", subject: "Raj Polity", count: 5, in2026: true },
  { topic: "Vijayanagar", subject: "Indian History", count: 4, in2026: false },
  { topic: "Evolution of modern India", subject: "Indian History", count: 4, in2026: true },
]

// All 71 rows from Concepts sheet (rows 2 to 72)
export const CONCEPTS_DATA: ConceptCard[] = [
  // Rajasthan History, Art & Culture (8)
  {
    key: "Rajasthan History, Art & Culture|1",
    subjectId: "raj-history",
    subject: "Rajasthan History, Art & Culture",
    topic: "Painting & handicrafts",
    timesAsked: 9,
    papersSeen: "2018, 21, 23",
    q2026: "6",
    seenIn2026: true,
    conceptInBrief: "Four school groups: Mewar, Marwar, Dhundhar, Hadoti",
    memoryHook: "Kishangarh=Bani Thani; Bundi/Kota=nature, hunting; Bikaner=Usta & Matheran",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan History, Art & Culture|2",
    subjectId: "raj-history",
    subject: "Rajasthan History, Art & Culture",
    topic: "Rise of modern Rajasthan",
    timesAsked: 9,
    papersSeen: "2018, 21, 23",
    q2026: "3, 4, 19",
    seenIn2026: true,
    conceptInBrief: "1818 treaties > 1857 > peasant & tribal movements > Praja Mandals > integration",
    memoryHook: "Bijolia=peasant; Govind Guru=Samp Sabha; integration 1948-1956 in 7 stages",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan History, Art & Culture|3",
    subjectId: "raj-history",
    subject: "Rajasthan History, Art & Culture",
    topic: "Performing arts",
    timesAsked: 3,
    papersSeen: "2018, 23",
    q2026: "8",
    seenIn2026: true,
    conceptInBrief: "Folk dance, music, instruments, theatre",
    memoryHook: "Dagar gharana=Dhrupad; Kalbelia=UNESCO 2010; Ghoomar=state dance",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan History, Art & Culture|4",
    subjectId: "raj-history",
    subject: "Rajasthan History, Art & Culture",
    topic: "Rajput dynasties",
    timesAsked: 3,
    papersSeen: "2018, 23",
    q2026: "2, 20",
    seenIn2026: true,
    conceptInBrief: "Who ruled where, and in what order",
    memoryHook: "Guhil=Mewar; Rathore=Marwar/Bikaner; Chauhan=Ajmer; Kachhwaha=Amber",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan History, Art & Culture|5",
    subjectId: "raj-history",
    subject: "Rajasthan History, Art & Culture",
    topic: "Prehistoric sites",
    timesAsked: 3,
    papersSeen: "2021, 23",
    q2026: "18",
    seenIn2026: true,
    conceptInBrief: "Site > period > key find",
    memoryHook: "Bagor=Mesolithic; Kalibangan=ploughed field; Ahar=copper",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan History, Art & Culture|6",
    subjectId: "raj-history",
    subject: "Rajasthan History, Art & Culture",
    topic: "Religious life: saints, folk deities",
    timesAsked: 3,
    papersSeen: "2018, 21, 23",
    q2026: "23",
    seenIn2026: true,
    conceptInBrief: "Saint/deity > sect > region",
    memoryHook: "Jambhoji=Bishnoi (29 rules); Dadu=Dadu Panth; Rajjab=groom attire",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan History, Art & Culture|7",
    subjectId: "raj-history",
    subject: "Rajasthan History, Art & Culture",
    topic: "Social life, fairs, dress",
    timesAsked: 3,
    papersSeen: "2021, 23",
    q2026: "14, 44",
    seenIn2026: true,
    conceptInBrief: "Fairs, festivals, attire, ornaments",
    memoryHook: "Beneshwar=tribal fair; Badshah Mela=Beawar; Madeel=turban",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan History, Art & Culture|8",
    subjectId: "raj-history",
    subject: "Rajasthan History, Art & Culture",
    topic: "Forts, language & literature",
    timesAsked: null,
    papersSeen: "-",
    q2026: "5, 15, 16",
    seenIn2026: true,
    conceptInBrief: "Hill forts, inscriptions, dialects",
    memoryHook: "6 UNESCO hill forts; Dingal=west, Pingal=east",
    countBasis: "Syllabus / 2026 paper",
  },

  // Indian History (9)
  {
    key: "Indian History|1",
    subjectId: "indian-history",
    subject: "Indian History",
    topic: "Ancient language & literature",
    timesAsked: 9,
    papersSeen: "All 4",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Text > author > language > period",
    memoryHook: "Make an author-book match table",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian History|2",
    subjectId: "indian-history",
    subject: "Indian History",
    topic: "Freedom struggle",
    timesAsked: 8,
    papersSeen: "All 4",
    q2026: "21",
    seenIn2026: true,
    conceptInBrief: "Phases of the national movement",
    memoryHook: "1885 > 1905 > 1920 > 1930 > 1942; Nehru Report chair=Motilal",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian History|3",
    subjectId: "indian-history",
    subject: "Indian History",
    topic: "Major dynasties",
    timesAsked: 5,
    papersSeen: "All 4",
    q2026: "11",
    seenIn2026: true,
    conceptInBrief: "Maurya, Gupta, Satavahana, Chola",
    memoryHook: "Ruler > achievement > inscription",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian History|4",
    subjectId: "indian-history",
    subject: "Indian History",
    topic: "Vijayanagar",
    timesAsked: 4,
    papersSeen: "All 4",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Founded 1336; Krishnadevaraya; Nayaka system",
    memoryHook: "Harihara & Bukka; foreign travellers",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian History|5",
    subjectId: "indian-history",
    subject: "Indian History",
    topic: "Evolution of modern India",
    timesAsked: 4,
    papersSeen: "All 4",
    q2026: "13",
    seenIn2026: true,
    conceptInBrief: "British expansion and treaties",
    memoryHook: "Plassey 1757, Buxar 1764, Salbai 1782",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian History|6",
    subjectId: "indian-history",
    subject: "Indian History",
    topic: "Post-independence",
    timesAsked: 4,
    papersSeen: "2018, 21, 23",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Integration, reorganisation, plans",
    memoryHook: "States Reorganisation 1956",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian History|7",
    subjectId: "indian-history",
    subject: "Indian History",
    topic: "Buddhism, Jainism, Ajivikas",
    timesAsked: 3,
    papersSeen: "2018, 21, 24",
    q2026: "10",
    seenIn2026: true,
    conceptInBrief: "6th century BCE reform schools",
    memoryHook: "Ajivika=Makkhali Gosala",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian History|8",
    subjectId: "indian-history",
    subject: "Indian History",
    topic: "Art & architecture (ancient)",
    timesAsked: 3,
    papersSeen: "2018, 23, 24",
    q2026: "7, 12",
    seenIn2026: true,
    conceptInBrief: "Temple and monument styles",
    memoryHook: "Pallava: Mahendra > Mamalla > Rajasimha > Nandivarman",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian History|9",
    subjectId: "indian-history",
    subject: "Indian History",
    topic: "Bhakti & Sufi",
    timesAsked: 3,
    papersSeen: "2018, 23, 24",
    q2026: "22",
    seenIn2026: true,
    conceptInBrief: "Saint > order > teaching",
    memoryHook: "Chishtis avoided state service; Suhrawardis accepted it",
    countBasis: "Tagged PYQs 2018-24",
  },

  // India & World Geography (6)
  {
    key: "India & World Geography|1",
    subjectId: "world-india-geo",
    subject: "India & World Geography",
    topic: "Major landforms (world)",
    timesAsked: 6,
    papersSeen: "All 4",
    q2026: "39",
    seenIn2026: true,
    conceptInBrief: "Plateaus, mountains, grasslands on the map",
    memoryHook: "N. America: Columbia, Yukon, Colorado",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "India & World Geography|2",
    subjectId: "world-india-geo",
    subject: "India & World Geography",
    topic: "World rivers, lakes, straits",
    timesAsked: 5,
    papersSeen: "All 4",
    q2026: "40",
    seenIn2026: true,
    conceptInBrief: "Locate on a blank map",
    memoryHook: "Bab-el-Mandeb: Red Sea to Indian Ocean",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "India & World Geography|3",
    subjectId: "world-india-geo",
    subject: "India & World Geography",
    topic: "Environmental issues",
    timesAsked: 4,
    papersSeen: "3 of 4",
    q2026: "38, 86",
    seenIn2026: true,
    conceptInBrief: "Climate treaties, emissions, missions",
    memoryHook: "Montreal=ozone; Kyoto=greenhouse gases",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "India & World Geography|4",
    subjectId: "world-india-geo",
    subject: "India & World Geography",
    topic: "Power resources (India)",
    timesAsked: 4,
    papersSeen: "3 of 4",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Plants and source type",
    memoryHook: "Map plants by state",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "India & World Geography|5",
    subjectId: "world-india-geo",
    subject: "India & World Geography",
    topic: "National highways & transport",
    timesAsked: 3,
    papersSeen: "3 of 4",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Corridors and routes",
    memoryHook: "Learn longest routes and end points",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "India & World Geography|6",
    subjectId: "world-india-geo",
    subject: "India & World Geography",
    topic: "Climate, minerals, industry",
    timesAsked: null,
    papersSeen: "-",
    q2026: "27, 33, 34, 36, 37",
    seenIn2026: true,
    conceptInBrief: "Monsoon, drainage, steel, minerals",
    memoryHook: "Coromandel rain=NE monsoon",
    countBasis: "Syllabus / 2026 paper",
  },

  // Geography of Rajasthan (8)
  {
    key: "Geography of Rajasthan|1",
    subjectId: "raj-geo",
    subject: "Geography of Rajasthan",
    topic: "Biodiversity & conservation",
    timesAsked: 9,
    papersSeen: "3 of 4",
    q2026: "30",
    seenIn2026: true,
    conceptInBrief: "Sanctuaries, reserves, Ramsar sites",
    memoryHook: "Learn the conservation reserve > district list",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Geography of Rajasthan|2",
    subjectId: "raj-geo",
    subject: "Geography of Rajasthan",
    topic: "Irrigation & water conservation",
    timesAsked: 8,
    papersSeen: "3 of 4",
    q2026: "41",
    seenIn2026: true,
    conceptInBrief: "Project > river > benefiting district",
    memoryHook: "Khadin=Jaisalmer",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Geography of Rajasthan|3",
    subjectId: "raj-geo",
    subject: "Geography of Rajasthan",
    topic: "Climate",
    timesAsked: 6,
    papersSeen: "All 4",
    q2026: "35",
    seenIn2026: true,
    conceptInBrief: "Rainfall falls south-east to north-west",
    memoryHook: "Mawat=western disturbances",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Geography of Rajasthan|4",
    subjectId: "raj-geo",
    subject: "Geography of Rajasthan",
    topic: "Minerals & energy",
    timesAsked: 5,
    papersSeen: "All 4",
    q2026: "26",
    seenIn2026: true,
    conceptInBrief: "Mineral > mine > district",
    memoryHook: "Barmer basin=oil; Rajasthan: lead-zinc, wollastonite",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Geography of Rajasthan|5",
    subjectId: "raj-geo",
    subject: "Geography of Rajasthan",
    topic: "Physiography, area, Aravalli",
    timesAsked: 5,
    papersSeen: "2021-24",
    q2026: "45",
    seenIn2026: true,
    conceptInBrief: "Four regions; Aravalli runs SW to NE",
    memoryHook: "Area 342,239 sq km = 10.4% of India",
    countBasis: "Raj Geography PYQs 2021-24",
  },
  {
    key: "Geography of Rajasthan|6",
    subjectId: "raj-geo",
    subject: "Geography of Rajasthan",
    topic: "Population & tribes (Census 2011)",
    timesAsked: 5,
    papersSeen: "2021-24",
    q2026: "42",
    seenIn2026: true,
    conceptInBrief: "Fixed data set",
    memoryHook: "Sex ratio 928; literacy 66.1%; density 200",
    countBasis: "Raj Geography PYQs 2021-24",
  },
  {
    key: "Geography of Rajasthan|7",
    subjectId: "raj-geo",
    subject: "Geography of Rajasthan",
    topic: "Agriculture & livestock",
    timesAsked: 4,
    papersSeen: "2021-24",
    q2026: "31, 43",
    seenIn2026: true,
    conceptInBrief: "Crop ranks, livestock census, research centres",
    memoryHook: "Bajra: Rajasthan ranks first",
    countBasis: "Raj Geography PYQs 2021-24",
  },
  {
    key: "Geography of Rajasthan|8",
    subjectId: "raj-geo",
    subject: "Geography of Rajasthan",
    topic: "Rivers & lakes",
    timesAsked: null,
    papersSeen: "-",
    q2026: "29",
    seenIn2026: true,
    conceptInBrief: "Drainage: Arabian Sea, Bay of Bengal, inland",
    memoryHook: "Luni=west; Banas=longest wholly inside state",
    countBasis: "Syllabus / 2026 paper",
  },

  // Indian Constitution & Polity (9)
  {
    key: "Indian Constitution & Polity|1",
    subjectId: "indian-polity",
    subject: "Indian Constitution & Polity",
    topic: "Constituent Assembly",
    timesAsked: 7,
    papersSeen: "All 4",
    q2026: "64",
    seenIn2026: true,
    conceptInBrief: "Making of the Constitution",
    memoryHook: "9 Dec 1946 first sitting; adopted 26 Nov 1949",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian Constitution & Polity|2",
    subjectId: "indian-polity",
    subject: "Indian Constitution & Polity",
    topic: "Constitutional amendments",
    timesAsked: 7,
    papersSeen: "All 4",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Art. 368",
    memoryHook: "42nd (1976), 44th (1978), 73rd/74th (1992), 101st (GST)",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian Constitution & Polity|3",
    subjectId: "indian-polity",
    subject: "Indian Constitution & Polity",
    topic: "President",
    timesAsked: 6,
    papersSeen: "2018, 21, 24",
    q2026: "46",
    seenIn2026: true,
    conceptInBrief: "Powers: pardon, ordinance, veto",
    memoryHook: "Art. 72 pardon; Art. 123 ordinance",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian Constitution & Polity|4",
    subjectId: "indian-polity",
    subject: "Indian Constitution & Polity",
    topic: "Parliament",
    timesAsked: 6,
    papersSeen: "2018, 23, 24",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Houses, bills, sittings",
    memoryHook: "Money Bill Art. 110; joint sitting Art. 108",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian Constitution & Polity|5",
    subjectId: "indian-polity",
    subject: "Indian Constitution & Polity",
    topic: "Constitutional & statutory bodies",
    timesAsked: 6,
    papersSeen: "All 4",
    q2026: "48, 56, 67",
    seenIn2026: true,
    conceptInBrief: "CAG, EC, CVC, CIC, NHRC",
    memoryHook: "CAG Art. 148; EC Art. 324",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian Constitution & Polity|6",
    subjectId: "indian-polity",
    subject: "Indian Constitution & Polity",
    topic: "Supreme Court",
    timesAsked: 4,
    papersSeen: "2018, 21",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Jurisdiction and writs",
    memoryHook: "Art. 32 writs; 131 original; 143 advisory",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian Constitution & Polity|7",
    subjectId: "indian-polity",
    subject: "Indian Constitution & Polity",
    topic: "Duties & Directive Principles",
    timesAsked: 4,
    papersSeen: "2018, 21, 23, 24",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Part IV and IV-A",
    memoryHook: "Art. 51A: 11 duties",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian Constitution & Polity|8",
    subjectId: "indian-polity",
    subject: "Indian Constitution & Polity",
    topic: "Fundamental Rights",
    timesAsked: 3,
    papersSeen: "2018, 23, 24",
    q2026: "51",
    seenIn2026: true,
    conceptInBrief: "Art. 12-35",
    memoryHook: "19(4): sovereignty, public order, morality",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Indian Constitution & Polity|9",
    subjectId: "indian-polity",
    subject: "Indian Constitution & Polity",
    topic: "Federalism & finance",
    timesAsked: 2,
    papersSeen: "2023, 24",
    q2026: "65",
    seenIn2026: true,
    conceptInBrief: "Union-State relations",
    memoryHook: "Art. 266, 267, 275, 279A",
    countBasis: "Tagged PYQs 2018-24",
  },

  // Rajasthan Polity & Administration (10)
  {
    key: "Rajasthan Polity & Administration|1",
    subjectId: "raj-polity",
    subject: "Rajasthan Polity & Administration",
    topic: "District administration & Panchayati Raj",
    timesAsked: 8,
    papersSeen: "All 4",
    q2026: "52",
    seenIn2026: true,
    conceptInBrief: "3 tiers; Rajasthan PR Act 1994",
    memoryHook: "Launched at Nagaur, 2 Oct 1959; Art. 243",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan Polity & Administration|2",
    subjectId: "raj-polity",
    subject: "Rajasthan Polity & Administration",
    topic: "Vidhan Sabha",
    timesAsked: 5,
    papersSeen: "All 4",
    q2026: "66",
    seenIn2026: true,
    conceptInBrief: "Composition and procedure",
    memoryHook: "200 seats; single house",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan Polity & Administration|3",
    subjectId: "raj-polity",
    subject: "Rajasthan Polity & Administration",
    topic: "High Court & legal rights",
    timesAsked: 5,
    papersSeen: "2021, 23, 24",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Courts and citizen entitlements",
    memoryHook: "Principal seat Jodhpur, bench Jaipur",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan Polity & Administration|4",
    subjectId: "raj-polity",
    subject: "Rajasthan Polity & Administration",
    topic: "State Human Rights Commission",
    timesAsked: 4,
    papersSeen: "All 4",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Statutory body",
    memoryHook: "Protection of Human Rights Act, 1993",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan Polity & Administration|5",
    subjectId: "raj-polity",
    subject: "Rajasthan Polity & Administration",
    topic: "Lokayukta",
    timesAsked: 4,
    papersSeen: "All 4",
    q2026: "57",
    seenIn2026: true,
    conceptInBrief: "State ombudsman",
    memoryHook: "Act of 1973; Chief Minister is outside its scope",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan Polity & Administration|6",
    subjectId: "raj-polity",
    subject: "Rajasthan Polity & Administration",
    topic: "Governor",
    timesAsked: 3,
    papersSeen: "2023, 24",
    q2026: "62",
    seenIn2026: true,
    conceptInBrief: "Appointment and powers",
    memoryHook: "Art. 153-162",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan Polity & Administration|7",
    subjectId: "raj-polity",
    subject: "Rajasthan Polity & Administration",
    topic: "Chief Minister & Council",
    timesAsked: 3,
    papersSeen: "2023, 24",
    q2026: "47",
    seenIn2026: true,
    conceptInBrief: "Executive head and cabinet",
    memoryHook: "Art. 163-164; ministers max 15%",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan Polity & Administration|8",
    subjectId: "raj-polity",
    subject: "Rajasthan Polity & Administration",
    topic: "RPSC",
    timesAsked: 3,
    papersSeen: "2021, 23, 24",
    q2026: "54",
    seenIn2026: true,
    conceptInBrief: "Service commission",
    memoryHook: "Art. 315-323; 6 years or age 62",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan Polity & Administration|9",
    subjectId: "raj-polity",
    subject: "Rajasthan Polity & Administration",
    topic: "State Election & Information Commissions",
    timesAsked: 3,
    papersSeen: "2021, 23, 24",
    q2026: "49, 63",
    seenIn2026: true,
    conceptInBrief: "Local polls; RTI",
    memoryHook: "Art. 243K; RTI Act s.15",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Rajasthan Polity & Administration|10",
    subjectId: "raj-polity",
    subject: "Rajasthan Polity & Administration",
    topic: "Key officials & local bodies",
    timesAsked: null,
    papersSeen: "-",
    q2026: "53, 60, 61, 68, 69",
    seenIn2026: true,
    conceptInBrief: "Chief Secretary, Advocate General, Board of Revenue, municipalities",
    memoryHook: "Advocate General: Art. 165",
    countBasis: "Syllabus / 2026 paper",
  },

  // Economic Concepts & Indian Economy (5)
  {
    key: "Economic Concepts & Indian Economy|1",
    subjectId: "indian-economy",
    subject: "Economic Concepts & Indian Economy",
    topic: "Budgeting",
    timesAsked: 11,
    papersSeen: "2018, 21, 23",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Deficits and budget terms",
    memoryHook: "Fiscal deficit = total spend - (revenue + non-debt capital receipts)",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Economic Concepts & Indian Economy|2",
    subjectId: "indian-economy",
    subject: "Economic Concepts & Indian Economy",
    topic: "Major economic problems",
    timesAsked: 4,
    papersSeen: "2018, 21, 23",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Poverty, unemployment, inequality",
    memoryHook: "Know the measuring index for each",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Economic Concepts & Indian Economy|3",
    subjectId: "indian-economy",
    subject: "Economic Concepts & Indian Economy",
    topic: "Inflation",
    timesAsked: 3,
    papersSeen: "2018, 23",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "CPI, WPI, causes, control",
    memoryHook: "Inflation % = (new index - old) / old x 100",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Economic Concepts & Indian Economy|4",
    subjectId: "indian-economy",
    subject: "Economic Concepts & Indian Economy",
    topic: "Fiscal & monetary policy",
    timesAsked: 1,
    papersSeen: "2023",
    q2026: "82",
    seenIn2026: true,
    conceptInBrief: "Finance Commission, RBI tools",
    memoryHook: "Repo up = money supply down; Art. 280",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Economic Concepts & Indian Economy|5",
    subjectId: "indian-economy",
    subject: "Economic Concepts & Indian Economy",
    topic: "Schemes, indices, sectors",
    timesAsked: null,
    papersSeen: "-",
    q2026: "72, 74, 75, 78, 79, 89",
    seenIn2026: true,
    conceptInBrief: "Flagship schemes, HDI, FDI, farm output",
    memoryHook: "PHDI introduced in HDR 2020",
    countBasis: "Syllabus / 2026 paper",
  },

  // Economy of Rajasthan (3)
  {
    key: "Economy of Rajasthan|1",
    subjectId: "raj-economy",
    subject: "Economy of Rajasthan",
    topic: "State policies",
    timesAsked: null,
    papersSeen: "-",
    q2026: "73, 83, 84, 88",
    seenIn2026: true,
    conceptInBrief: "New policies and their targets",
    memoryHook: "Policy > year > target > deadline",
    countBasis: "Syllabus / 2026 paper",
  },
  {
    key: "Economy of Rajasthan|2",
    subjectId: "raj-economy",
    subject: "Economy of Rajasthan",
    topic: "State schemes & budget",
    timesAsked: null,
    papersSeen: "-",
    q2026: "71, 76, 77, 81, 87, 90",
    seenIn2026: true,
    conceptInBrief: "Flagship schemes and announcements",
    memoryHook: "Read the latest State Budget",
    countBasis: "Syllabus / 2026 paper",
  },
  {
    key: "Economy of Rajasthan|3",
    subjectId: "raj-economy",
    subject: "Economy of Rajasthan",
    topic: "Vision & macro indicators",
    timesAsked: null,
    papersSeen: "-",
    q2026: "85",
    seenIn2026: true,
    conceptInBrief: "Viksit Rajasthan 2047, Economic Review",
    memoryHook: "Per capita income, sector shares",
    countBasis: "Syllabus / 2026 paper",
  },

  // Science & Technology (4)
  {
    key: "Science & Technology|1",
    subjectId: "science-tech",
    subject: "Science & Technology",
    topic: "Agriculture & horticulture science",
    timesAsked: 4,
    papersSeen: "2018, 23",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Crop science and techniques",
    memoryHook: "Match variety to crop",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Science & Technology|2",
    subjectId: "science-tech",
    subject: "Science & Technology",
    topic: "Everyday science",
    timesAsked: 3,
    papersSeen: "2018, 21",
    q2026: "93, 97",
    seenIn2026: true,
    conceptInBrief: "Electricity, body, light, chemistry",
    memoryHook: "P = V x I; fuse just above current",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Science & Technology|3",
    subjectId: "science-tech",
    subject: "Science & Technology",
    topic: "Space, defence, research",
    timesAsked: 2,
    papersSeen: "2018, 21",
    q2026: "91, 99",
    seenIn2026: true,
    conceptInBrief: "ISRO, missions, research bodies",
    memoryHook: "Mission > vehicle > purpose",
    countBasis: "Tagged PYQs 2018-24",
  },
  {
    key: "Science & Technology|4",
    subjectId: "science-tech",
    subject: "Science & Technology",
    topic: "Health, biotech, ICT, environment",
    timesAsked: 1,
    papersSeen: "2023",
    q2026: "94, 95, 96, 98, 100",
    seenIn2026: true,
    conceptInBrief: "Gene tools, cyber threats, conventions, hydrogen",
    memoryHook: "RNAi=gene silencing; green H2=renewable electrolysis",
    countBasis: "Tagged PYQs 2018-24",
  },

  // Reasoning & Mental Ability (6)
  {
    key: "Reasoning & Mental Ability|1",
    subjectId: "reasoning-maths",
    subject: "Reasoning & Mental Ability",
    topic: "Number & letter series, coding",
    timesAsked: null,
    papersSeen: "-",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Find the rule: +, x, squares, alternate",
    memoryHook: "AP: a+(n-1)d ; GP: a x r^(n-1)",
    countBasis: "Syllabus / 2026 paper",
  },
  {
    key: "Reasoning & Mental Ability|2",
    subjectId: "reasoning-maths",
    subject: "Reasoning & Mental Ability",
    topic: "Relations, direction, ranking",
    timesAsked: null,
    papersSeen: "-",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Draw it",
    memoryHook: "Total = left rank + right rank - 1",
    countBasis: "Syllabus / 2026 paper",
  },
  {
    key: "Reasoning & Mental Ability|3",
    subjectId: "reasoning-maths",
    subject: "Reasoning & Mental Ability",
    topic: "Statements, assumptions, conclusions",
    timesAsked: null,
    papersSeen: "-",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Use only what is given",
    memoryHook: "Venn diagram for syllogisms",
    countBasis: "Syllabus / 2026 paper",
  },
  {
    key: "Reasoning & Mental Ability|4",
    subjectId: "reasoning-maths",
    subject: "Reasoning & Mental Ability",
    topic: "Percentage, ratio, interest",
    timesAsked: null,
    papersSeen: "-",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Core arithmetic",
    memoryHook: "See Formulas sheet",
    countBasis: "Syllabus / 2026 paper",
  },
  {
    key: "Reasoning & Mental Ability|5",
    subjectId: "reasoning-maths",
    subject: "Reasoning & Mental Ability",
    topic: "Data interpretation & statistics",
    timesAsked: null,
    papersSeen: "-",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Tables, charts, averages",
    memoryHook: "Mode = 3 Median - 2 Mean (approx.)",
    countBasis: "Syllabus / 2026 paper",
  },
  {
    key: "Reasoning & Mental Ability|6",
    subjectId: "reasoning-maths",
    subject: "Reasoning & Mental Ability",
    topic: "P&C, probability, mensuration",
    timesAsked: null,
    papersSeen: "-",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Count the cases; apply shape formula",
    memoryHook: "P(E) = favourable / total",
    countBasis: "Syllabus / 2026 paper",
  },

  // Current Affairs (3)
  {
    key: "Current Affairs|1",
    subjectId: "current-affairs",
    subject: "Current Affairs",
    topic: "Rajasthan schemes & budget",
    timesAsked: null,
    papersSeen: "-",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "State news with a scheme or number",
    memoryHook: "Monthly 1-page list",
    countBasis: "Syllabus / 2026 paper",
  },
  {
    key: "Current Affairs|2",
    subjectId: "current-affairs",
    subject: "Current Affairs",
    topic: "National & international events",
    timesAsked: null,
    papersSeen: "-",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Summits, reports, indices",
    memoryHook: "Report > publisher > India rank",
    countBasis: "Syllabus / 2026 paper",
  },
  {
    key: "Current Affairs|3",
    subjectId: "current-affairs",
    subject: "Current Affairs",
    topic: "Awards, sports, appointments",
    timesAsked: null,
    papersSeen: "-",
    q2026: "-",
    seenIn2026: false,
    conceptInBrief: "Who, what, where",
    memoryHook: "Last 12 months only",
    countBasis: "Syllabus / 2026 paper",
  },
]

// All 35 Formulas from Formulas sheet & PDF p.8
export const FORMULAS_DATA: FormulaItem[] = [
  { id: "f-1", area: "Arithmetic", concept: "Percentage change", formula: "(New - Old) / Old x 100" },
  { id: "f-2", area: "Arithmetic", concept: "Successive change a% then b%", formula: "a + b + ab/100" },
  { id: "f-3", area: "Arithmetic", concept: "Profit %", formula: "(SP - CP) / CP x 100" },
  { id: "f-4", area: "Arithmetic", concept: "Simple interest", formula: "P x R x T / 100" },
  { id: "f-5", area: "Arithmetic", concept: "Compound amount", formula: "P x (1 + R/100)^T" },
  { id: "f-6", area: "Arithmetic", concept: "CI - SI for 2 years", formula: "P x (R/100)^2" },
  { id: "f-7", area: "Arithmetic", concept: "Average", formula: "Sum / Count" },
  { id: "f-8", area: "Arithmetic", concept: "Speed", formula: "Distance / Time ; km/h x 5/18 = m/s" },
  { id: "f-9", area: "Arithmetic", concept: "Average speed, equal distances", formula: "2ab / (a + b)" },
  { id: "f-10", area: "Arithmetic", concept: "Work together (a days, b days)", formula: "ab / (a + b)" },
  { id: "f-11", area: "Arithmetic", concept: "Boat speed in still water", formula: "(Downstream + Upstream) / 2" },
  { id: "f-12", area: "Series", concept: "AP nth term / sum", formula: "a+(n-1)d  /  n/2 x [2a+(n-1)d]" },
  { id: "f-13", area: "Series", concept: "GP nth term", formula: "a x r^(n-1)" },
  { id: "f-14", area: "Reasoning", concept: "Clock angle", formula: "| 30H - 5.5M | degrees" },
  { id: "f-15", area: "Reasoning", concept: "Position in a row", formula: "Total = Left + Right - 1" },
  { id: "f-16", area: "Counting", concept: "Permutation / combination", formula: "n!/(n-r)!  /  n!/[r!(n-r)!]" },
  { id: "f-17", area: "Counting", concept: "Probability", formula: "Favourable / Total" },
  { id: "f-18", area: "Statistics", concept: "Median position (odd n)", formula: "(n + 1) / 2" },
  { id: "f-19", area: "Statistics", concept: "Mode (empirical)", formula: "3 Median - 2 Mean" },
  { id: "f-20", area: "Mensuration", concept: "Circle: area / circumference", formula: "pi r^2  /  2 pi r" },
  { id: "f-21", area: "Mensuration", concept: "Cylinder volume / cone volume", formula: "pi r^2 h  /  (1/3) pi r^2 h" },
  { id: "f-22", area: "Mensuration", concept: "Sphere: volume / surface", formula: "(4/3) pi r^3  /  4 pi r^2" },
  { id: "f-23", area: "Physics", concept: "Electric power", formula: "P = V x I = I^2 x R" },
  { id: "f-24", area: "Physics", concept: "Ohm's law", formula: "V = I x R" },
  { id: "f-25", area: "Physics", concept: "Energy in units", formula: "kW x hours = kWh" },
  { id: "f-26", area: "Physics", concept: "Motion", formula: "v = u+at ; s = ut + at^2/2 ; v^2 = u^2+2as" },
  { id: "f-27", area: "Physics", concept: "Force / work", formula: "F = ma ; W = F x s" },
  { id: "f-28", area: "Physics", concept: "Wave", formula: "v = frequency x wavelength" },
  { id: "f-29", area: "Physics", concept: "Lens power", formula: "P (dioptre) = 1 / f (metre)" },
  { id: "f-30", area: "Chemistry", concept: "pH", formula: "pH = -log[H+]" },
  { id: "f-31", area: "Economy", concept: "Real GDP", formula: "Nominal GDP / Deflator x 100" },
  { id: "f-32", area: "Economy", concept: "Fiscal deficit", formula: "Total spend - (Revenue + non-debt capital receipts)" },
  { id: "f-33", area: "Economy", concept: "Primary deficit", formula: "Fiscal deficit - Interest payments" },
  { id: "f-34", area: "Geography", concept: "Sex ratio", formula: "Females per 1,000 males" },
  { id: "f-35", area: "Geography", concept: "Population density", formula: "Population / Area (sq km)" },
]

export const FORMULA_WORKED_EXAMPLE = {
  questionRef: "From the 2026 paper (Q97)",
  problem: "2000 W geyser on 220 V",
  solution: "I = P/V = 9.1 A, so choose a 10 A fuse.",
}

// Complete Official RPSC RAS Prelims Syllabus Dated 09-01-2026 (all 11 units, every bullet)
export const OFFICIAL_SYLLABUS: SyllabusUnit[] = [
  {
    id: "syl-raj-history",
    subjectId: "raj-history",
    unitTitle: "History, Art, Culture, Literature, Tradition & Heritage of Rajasthan",
    sections: [
      {
        bullets: [
          "Pre-historical sites of Rajasthan - from Palaeolithic to Chalcolithic and Bronze Age, Society and Culture of ancient Rajasthan.",
          "Sources of Rajasthan History: Archaeological, Archival, Literary and Numismatic.",
          "Political and Cultural achievements of prominent rulers of major dynasties - Cooperation and Resistance with central power, Administrative and Revenue System in Medieval Rajasthan.",
          "Political and Social condition in 18th-19th Century, Peasant and Tribal movements in 20th century, Praja Mandal movements and Mass awakening, Integration of Rajasthan.",
          "Architectural Tradition of Rajasthan - temples, forts, palaces, Monuments, man-made waterbodies, Various schools of paintings and handicrafts; Performing Art: Folk Dances & Drama, Music (Classical and Folk) & Instruments.",
          "Language & Literature: Dialects of Rajasthani Language, Literature of Rajasthani language and Folk literature; Religious Life: Religious Communities, Saints and Sects in Rajasthan, Folk Deities of Rajasthan, Religious practices.",
          "Social Life in Rajasthan: Fairs and festivals; Social customs and traditions; attires and ornaments.",
          "Leading Personalities of Rajasthan.",
        ],
      },
    ],
  },
  {
    id: "syl-indian-history",
    subjectId: "indian-history",
    unitTitle: "Indian History",
    sections: [
      {
        title: "Ancient & Medieval Period",
        bullets: [
          "Cultural Foundations of India - Indus and Vedic Age; Religious ideas of 6th Century BC - Ajivakas, Buddhism and Jainism.",
          "Achievements of prominent rulers of major dynasties: Maurya, Kushan, Satavahan, Gupta, Chalukya, Pallava and Chola.",
          "Art and Architecture & scientific development in Ancient India.",
          "Indian Knowledge and Value System: Varna Ashram, Purushartha, Sanskara, Philosophy and Education System.",
          "Sultanate Period: Achievements of prominent dynasties, Political & Cultural achievements of Vijaynagar empire.",
          "Mughal Period: Administration and various policies; Marathas.",
          "Development of Art & Architecture, literature, Paintings and Music during medieval period.",
          "Religious movements and contribution of Bhakti & Sufi movement.",
        ],
      },
      {
        title: "Modern Period (from early 19th century to 2000)",
        bullets: [
          "British Imperialism and Resistance - Maratha, Mysore, Sikh. Revolt of 1857. British Political, Economic and Administrative policies. Emergence of Nationalism, Socio-religious movements.",
          "The Freedom Struggle & Indian National Movement - Evolution, stages and major events. Revolutionary and various regional movements towards freedom and partition.",
          "Post Independent Nation Building (up to 2000), Reorganization of state, Institutional building during Nehruvian age, Planning & Economic reforms, development of Science and Technology.",
        ],
      },
    ],
  },
  {
    id: "syl-world-india-geo",
    subjectId: "world-india-geo",
    unitTitle: "Geography of World and India",
    sections: [
      {
        title: "World Geography",
        bullets: [
          "Physical Aspects: Mountains, Plateaus, Plains & Deserts.",
          "Major Rivers & Lakes.",
          "Natural Vegetation.",
          "Agriculture: Type, Distribution & important crops.",
          "Major Industrial Regions and Industries.",
          "Transport Network.",
          "Environmental Issues - Desertification, Deforestation, Climate Change & Global Warming, Ozone Layer Depletion.",
        ],
      },
      {
        title: "Geography of India",
        bullets: [
          "Physiographic division.",
          "Climate.",
          "Major Rivers and Lakes.",
          "Irrigation.",
          "Agriculture: Important Crops.",
          "Minerals - Metallic and Non-Metallic.",
          "Major Industrial Regions and Important industries.",
        ],
      },
    ],
  },
  {
    id: "syl-raj-geo",
    subjectId: "raj-geo",
    unitTitle: "Geography of Rajasthan",
    sections: [
      {
        bullets: [
          "Rajasthan: Location, Extent and Physiography.",
          "Rivers and Lakes.",
          "Climatic characteristics.",
          "Natural Vegetation, Biodiversity & Conservation.",
          "Soil.",
          "Agriculture.",
          "Livestock.",
          "Irrigation.",
          "Population - Growth, Density, Literacy, Sex-ratio.",
          "Urbanization.",
          "Tribes.",
          "Minerals - Metallic & Non-Metallic.",
          "Tourism.",
        ],
      },
    ],
  },
  {
    id: "syl-indian-polity",
    subjectId: "indian-polity",
    unitTitle: "Indian Constitution, Political System & Governance",
    sections: [
      {
        bullets: [
          "Framing of the Constitution, Preamble, Citizenship, Fundamental Rights, Directive Principles of State Policy and Fundamental Duties.",
          "Union Government - Executive, Legislature and Judiciary.",
          "Union State Relations, Emergency provisions.",
          "Urban and Rural local Government.",
          "Election Commission, Union Public Service Commission, National Human Rights Commission, National Commission for Women, National Commission for Protection of Child Rights and Niti Aayog.",
          "Public Policy, Citizen Charter, Social Audit and Grievance Redressal system.",
          "Lokpal, Central Vigilance Commission, Central Information Commission.",
        ],
      },
    ],
  },
  {
    id: "syl-raj-polity",
    subjectId: "raj-polity",
    unitTitle: "Political and Administrative System of Rajasthan",
    sections: [
      {
        bullets: [
          "Governor, Chief Minister and Council of Ministers, Rajasthan Legislative Assembly, the Rajasthan High Court, Subordinate Courts and other judicial bodies, Advocate General.",
          "Chief Secretary, State Secretariate, Directorates of Various departments, Divisional Commissioner, District Collector/District Magistrate, Superintendent of Police, Sub-divisional Officer, Tehsildar.",
          "Rajasthan Public Service Commission, Rajasthan State Election Commission, Rajasthan Information Commission, Rajasthan State Women Commission, Board of Revenue, Lokayukt.",
          "Administration of Panchayati Raj and Municipalities in Rajasthan.",
        ],
      },
    ],
  },
  {
    id: "syl-indian-economy",
    subjectId: "indian-economy",
    unitTitle: "Economic Concepts and Indian Economy",
    sections: [
      {
        bullets: [
          "Economic Growth and Development. Environmental Degradation and Sustainable Development.",
          "Measurement of Development - Conventional Method, Human Development Index and Related Indices.",
          "Role of Monetary and Fiscal Policy in Economic Development. Recent Budget of Government of India and Resource Mobilization.",
          "Fiscal Federalism - Centre-State Financial Relations and Finance Commission.",
          "Agricultural Development - Institutional and Technological Aspects. Reforms in Indian Agriculture. Challenges and Government Initiatives.",
          "Industrial Growth, Pattern and Policy and Industrial Reforms. Economic Reforms - Liberalization, Privatization and Globalization.",
          "Role of Service Sector in Economic Growth - Challenges and Opportunities. Energy, Transportation and Communication.",
          "Skill Development and Employment Generation - Programmes and Policies. Social Justice and Empowerment.",
        ],
      },
    ],
  },
  {
    id: "syl-raj-economy",
    subjectId: "raj-economy",
    unitTitle: "Economy of Rajasthan",
    sections: [
      {
        bullets: [
          "Macro Overview of Economy and State budget.",
          "Current Status, Issues and Government Initiatives of Agriculture, Industry and Service Sector.",
          "Infrastructure Development: Energy, Transportation and Communication.",
          "Rural Development, Panchayati Raj and State Finance Commission.",
          "Basic Social Services - Education and Health.",
          "Major Welfare Schemes of Government of Rajasthan.",
        ],
      },
    ],
  },
  {
    id: "syl-science-tech",
    subjectId: "science-tech",
    unitTitle: "Science & Technology",
    sections: [
      {
        bullets: [
          "Basics of Everyday Science.",
          "Computers, Information and Communication Technology.",
          "Defence and Space Technology with special reference to India.",
          "Inheritance and variation; Genetic Engineering, Biotechnology and Nanotechnology.",
          "Human Health Care; Food and Nutrition; Diseases and Public Health Programs.",
          "Environmental & Ecological Changes and their Impact assessment.",
          "Biodiversity; Conservation of Natural Resources and Sustainable Development.",
          "Agriculture, Horticulture, Forestry and Animal Husbandry with special reference to Rajasthan.",
          "Key Government Programs & Policies related to Science & Technology in Rajasthan and India.",
          "Recent Scientific & Technological advancements; Contribution of Indians in Science & Technology; Indigenization of Science & Technology.",
        ],
      },
    ],
  },
  {
    id: "syl-reasoning",
    subjectId: "reasoning-maths",
    unitTitle: "Reasoning & Mental Ability",
    sections: [
      {
        title: "Reasoning (Deductive, Inductive, Abductive)",
        bullets: [
          "Statement and Assumptions",
          "Statement and Argument",
          "Statements and Conclusion",
          "Statement and Courses of Action",
          "Analytical Reasoning / Critical Reasoning",
        ],
      },
      {
        title: "Mental Ability",
        bullets: [
          "Number / Letter sequences",
          "Coding / Decoding",
          "Problems related to Relations",
          "Direction sense test",
          "Logical Venn diagram",
          "Ranking and Sitting Arrangement",
          "Shapes and their sub sections",
        ],
      },
      {
        title: "Basic Numeracy",
        bullets: [
          "Ratio, Proportion and Partnership, Profit and Loss",
          "Percentage",
          "Simple and Compound Interest",
          "Perimeter and Area of Plane figures",
          "Data Analysis (Tables, Bar diagram, Line graph, Pie-chart)",
          "Mean (Arithmetic, Geometric and Harmonic), Median and Mode",
          "Permutation and Combination",
          "Probability (Simple Problems)",
        ],
      },
    ],
  },
  {
    id: "syl-current-affairs",
    subjectId: "current-affairs",
    unitTitle: "Current Affairs & Issues (with special reference to Rajasthan)",
    sections: [
      {
        bullets: [
          "Important personalities, places, and contemporary issues of relevance.",
          "Newly launched schemes, programs, and initiatives pertaining to welfare and development.",
          "Major economic and political developments.",
          "Significant events and achievements related to sports and games.",
          "Major awards, publications and distinguished authors.",
          "Rajasthan Public Examination (Measures for Prevention of Unfair Means in Recruitment) Act, 2022.",
        ],
      },
    ],
  },
]

// Study_Order sheet (ras-study-order.xlsx) + Revision Phases through Aug 31, 2027
export const STUDY_ORDER_BLOCKS: StudyOrderBlock[] = [
  {
    order: "0",
    block: "Last 4 papers + syllabus",
    why: "See what the exam actually asks before reading anything.",
    targetDates: "14 - 20 Dec",
    startDate: "2026-12-14",
    endDate: "2026-12-20",
  },
  {
    order: "Daily",
    block: "Reasoning & Maths, then Current Affairs",
    why: "Skills grow with daily practice; current affairs can't be crammed.",
    targetDates: "Every day, 14 Dec - 31 Aug",
    startDate: "2026-12-14",
    endDate: "2027-08-31",
  },
  {
    order: "1",
    block: "Polity: Indian Polity, then Rajasthan Polity",
    why: "The Constitution is a fixed base. Rajasthan Polity is the state version of the same ideas.",
    targetDates: "21 Dec - 17 Jan",
    startDate: "2026-12-21",
    endDate: "2027-01-17",
  },
  {
    order: "2",
    block: "Geography: India/World basics, then Rajasthan Geography",
    why: "A short map-based base, then the high-scoring Rajasthan unit.",
    targetDates: "18 Jan - 14 Feb",
    startDate: "2027-01-18",
    endDate: "2027-02-14",
  },
  {
    order: "3",
    block: "Economy: Indian Economy, then Rajasthan Economy",
    why: "Budget and deficit concepts first, then the state budget and policies, which change often.",
    targetDates: "15 Feb - 14 Mar",
    startDate: "2027-02-15",
    endDate: "2027-03-14",
  },
  {
    order: "4",
    block: "Rajasthan History, Art & Culture",
    why: "Biggest static block (about 15 questions). Do it before wider Indian history.",
    targetDates: "15 Mar - 11 Apr",
    startDate: "2027-03-15",
    endDate: "2027-04-11",
  },
  {
    order: "5",
    block: "Indian History",
    why: "Wide and slow, but easier once Rajasthan history gives you the Rajput and freedom-struggle context.",
    targetDates: "12 Apr - 16 May",
    startDate: "2027-04-12",
    endDate: "2027-05-16",
  },
  {
    order: "6",
    block: "Science & Tech + Environment",
    why: "Least predictable, so it goes last. Keep it selective.",
    targetDates: "17 May - 13 Jun",
    startDate: "2027-05-17",
    endDate: "2027-06-13",
  },
  {
    order: "7",
    block: "Revision Pass 1: High-ROI Core + Mock Tests 1–4",
    why: "Lock in the 58-Q quick-win engine (Reasoning, Raj Polity, Raj Geo, Raj Eco, Indian Polity) and build 3-round OMR speed.",
    targetDates: "14 Jun - 11 Jul",
    startDate: "2027-06-14",
    endDate: "2027-07-11",
    isPostCorePhase: true,
  },
  {
    order: "8",
    block: "Revision Pass 2: History, Selective S&T, 13 Unseen Topics + Mocks 5–8",
    why: "Drill the 13 recurring topics missed in 2026 Q1–100 and statement/match/order history MCQs (21 of 25 in 2026).",
    targetDates: "12 Jul - 8 Aug",
    startDate: "2027-07-12",
    endDate: "2027-08-08",
    isPostCorePhase: true,
  },
  {
    order: "9",
    block: "Final Sprint: 12-Month CA, State Budget, Formula Sheet + Mocks 9–12",
    why: "Consolidate latest State Budget, Economic Review, 12-month CA, and nightly Formula Sheet recall.",
    targetDates: "9 Aug - 31 Aug",
    startDate: "2027-08-09",
    endDate: "2027-08-31",
    isPostCorePhase: true,
  },
]

// All 34 ordered steps from Topic_Order sheet (ras-study-order.xlsx)
export const TOPIC_ORDER_ITEMS: TopicOrderItem[] = [
  // Block 1 (11 steps)
  { id: "to-1-ip-1", block: 1, subject: "Indian Polity", subjectId: "indian-polity", step: 1, topic: "Constituent Assembly" },
  { id: "to-1-ip-2", block: 1, subject: "Indian Polity", subjectId: "indian-polity", step: 2, topic: "Preamble, Fundamental Rights, Directive Principles, Duties" },
  { id: "to-1-ip-3", block: 1, subject: "Indian Polity", subjectId: "indian-polity", step: 3, topic: "President and Parliament" },
  { id: "to-1-ip-4", block: 1, subject: "Indian Polity", subjectId: "indian-polity", step: 4, topic: "Judiciary" },
  { id: "to-1-ip-5", block: 1, subject: "Indian Polity", subjectId: "indian-polity", step: 5, topic: "Constitutional bodies" },
  { id: "to-1-ip-6", block: 1, subject: "Indian Polity", subjectId: "indian-polity", step: 6, topic: "Amendments and federalism" },
  { id: "to-1-rp-1", block: 1, subject: "Rajasthan Polity", subjectId: "raj-polity", step: 1, topic: "Panchayati Raj" },
  { id: "to-1-rp-2", block: 1, subject: "Rajasthan Polity", subjectId: "raj-polity", step: 2, topic: "Vidhan Sabha" },
  { id: "to-1-rp-3", block: 1, subject: "Rajasthan Polity", subjectId: "raj-polity", step: 3, topic: "Governor and Chief Minister" },
  { id: "to-1-rp-4", block: 1, subject: "Rajasthan Polity", subjectId: "raj-polity", step: 4, topic: "RPSC, SHRC, Lokayukta, Information and Election Commissions" },
  { id: "to-1-rp-5", block: 1, subject: "Rajasthan Polity", subjectId: "raj-polity", step: 5, topic: "High Court and officials" },

  // Block 2 (4 steps)
  { id: "to-2-ig-1", block: 2, subject: "India/World Geography (basics)", subjectId: "world-india-geo", step: 1, topic: "Climate, rivers and landforms on the map" },
  { id: "to-2-rg-1", block: 2, subject: "Rajasthan Geography", subjectId: "raj-geo", step: 1, topic: "Physiography, climate and rivers" },
  { id: "to-2-rg-2", block: 2, subject: "Rajasthan Geography", subjectId: "raj-geo", step: 2, topic: "Biodiversity, irrigation and minerals" },
  { id: "to-2-rg-3", block: 2, subject: "Rajasthan Geography", subjectId: "raj-geo", step: 3, topic: "Population, agriculture and livestock" },

  // Block 3 (4 steps)
  { id: "to-3-ie-1", block: 3, subject: "Indian Economy", subjectId: "indian-economy", step: 1, topic: "Budget and deficits" },
  { id: "to-3-ie-2", block: 3, subject: "Indian Economy", subjectId: "indian-economy", step: 2, topic: "Inflation and policy" },
  { id: "to-3-ie-3", block: 3, subject: "Indian Economy", subjectId: "indian-economy", step: 3, topic: "Schemes and indices" },
  { id: "to-3-re-1", block: 3, subject: "Rajasthan Economy", subjectId: "raj-economy", step: 1, topic: "Rajasthan budget and policies" },

  // Block 4 (6 steps)
  { id: "to-4-rh-1", block: 4, subject: "Rajasthan History & Culture", subjectId: "raj-history", step: 1, topic: "1757-1947 Indian history timeline (2-3 days)" },
  { id: "to-4-rh-2", block: 4, subject: "Rajasthan History & Culture", subjectId: "raj-history", step: 2, topic: "Dynasty timeline" },
  { id: "to-4-rh-3", block: 4, subject: "Rajasthan History & Culture", subjectId: "raj-history", step: 3, topic: "Modern Rajasthan and integration" },
  { id: "to-4-rh-4", block: 4, subject: "Rajasthan History & Culture", subjectId: "raj-history", step: 4, topic: "Painting and performing arts" },
  { id: "to-4-rh-5", block: 4, subject: "Rajasthan History & Culture", subjectId: "raj-history", step: 5, topic: "Religion, fairs and social life" },
  { id: "to-4-rh-6", block: 4, subject: "Rajasthan History & Culture", subjectId: "raj-history", step: 6, topic: "Prehistoric sites, forts and literature" },

  // Block 5 (5 steps)
  { id: "to-5-ih-1", block: 5, subject: "Indian History", subjectId: "indian-history", step: 1, topic: "Ancient literature and religions" },
  { id: "to-5-ih-2", block: 5, subject: "Indian History", subjectId: "indian-history", step: 2, topic: "Major dynasties and Vijayanagar" },
  { id: "to-5-ih-3", block: 5, subject: "Indian History", subjectId: "indian-history", step: 3, topic: "Art, Bhakti and Sufi" },
  { id: "to-5-ih-4", block: 5, subject: "Indian History", subjectId: "indian-history", step: 4, topic: "Freedom struggle" },
  { id: "to-5-ih-5", block: 5, subject: "Indian History", subjectId: "indian-history", step: 5, topic: "Post-independence" },

  // Block 6 (4 steps)
  { id: "to-6-st-1", block: 6, subject: "Science & Tech + Environment", subjectId: "science-tech", step: 1, topic: "Everyday science (electricity, body, light)" },
  { id: "to-6-st-2", block: 6, subject: "Science & Tech + Environment", subjectId: "science-tech", step: 2, topic: "Environment and conventions" },
  { id: "to-6-st-3", block: 6, subject: "Science & Tech + Environment", subjectId: "science-tech", step: 3, topic: "Biotech and health" },
  { id: "to-6-st-4", block: 6, subject: "Science & Tech + Environment", subjectId: "science-tech", step: 4, topic: "Space, defence and ICT" },
]

// All 8 rules from Rules sheet (ras-study-order.xlsx)
export const STUDY_RULES: StudyRule[] = [
  { number: 1, rule: "Quick wins first", meaning: "Marks banked early keep you going." },
  { number: 2, rule: "General before specific", meaning: "Learn the Indian concept, then the Rajasthan version of it." },
  { number: 3, rule: "Static before dynamic", meaning: "Fixed material comes before budgets and current affairs that change every year." },
  { number: 4, rule: "Hardest and least predictable last", meaning: "Science & Tech comes last and stays selective." },
  { number: 5, rule: "Never drop daily practice", meaning: "Reasoning and Current Affairs run beside every block." },
  { number: 6, rule: "Order inside a subject", meaning: "Take the most-repeated topics first (see the Concepts sheet in the main dashboard), then the rest." },
  { number: 7, rule: "Adjustment", meaning: "Before Rajasthan History, spend 2-3 days on a one-page 1757-1947 timeline." },
  { number: 8, rule: "Flexibility", meaning: "If you are far stronger in history than polity, swap those blocks. Keep reasoning daily and Rajasthan units ahead of their national counterparts." },
]

export const ATTEMPT_ROUNDS = [
  {
    round: "R1",
    title: "Sure answers",
    description: "Polity, Rajasthan units, easy maths & direct recall.",
    action: "Mark A–D confidently with zero guesswork.",
  },
  {
    round: "R2",
    title: "Two options eliminated",
    description: "50/50 educated probability on remaining choices.",
    action: "Take the calculated risk (+1.33 vs -0.44 favours 50%+ odds).",
  },
  {
    round: "R3",
    title: "No clue",
    description: "Zero elimination or pure blind guess.",
    action: "Darken option E (5th circle). Leaving >10% blank leads to disqualification.",
  },
] as const

export const SCORE_MATH_BENCHMARKS = [
  { attempts: 120, accuracy: 60, marks: 75 },
  { attempts: 120, accuracy: 70, marks: 96 },
  { attempts: 120, accuracy: 80, marks: 117 },
  { attempts: 120, accuracy: 90, marks: 139 },
] as const

export const SOURCES_DATA = [
  {
    usedFor: "Weightage 2018-2024",
    source: "Physics Wallah, RAS Prelims 2026 analysis (past-year table)",
    url: "https://www.pw.live/state-psc/exams/rpsc-ras-prelims-exam-analysis-2026",
  },
  {
    usedFor: "Weightage 2013, 2016",
    source: "Shiksha Nagari, RAS Prelims 2013-2024 analysis",
    url: "https://shikshanagari.com/rpsc-ras-prelims-exam-analysis/",
  },
  {
    usedFor: "2026 counts and Q numbers",
    source: "RISE Civils solved paper (code 29); counted from paper order",
    url: "https://risecivils.com/ras-pre-2026-solutions",
  },
  {
    usedFor: "Topic recurrence 2018-24",
    source: "CivilsHubias RAS PYQ Master (264 tagged questions)",
    url: "https://rasprelimspyq.civilshubias.in/analytics",
  },
  {
    usedFor: "Raj Geography themes",
    source: "BharatNotes PYQ page (official papers and keys)",
    url: "https://bharatnotes.com/ras/geography-rajasthan/pyq-geography-of-rajasthan/",
  },
  {
    usedFor: "Cross-check",
    source: "Drishti IAS 2026 trend table (different subject split)",
    url: "https://www.drishtiias.com/state-pcs/ras-prelims-2026-paper-analysis",
  },
] as const

export const DATA_LIMITS = [
  "Papers before 2013 are NOT tagged: the exam had a different pattern and no reliable topic data was found.",
  "Topic counts come from a partial tagged set (264 of 600 questions, 2018-2024). Read them as 'at least'.",
  "2026 counts are provisional: counted from the paper order. Other sites split 2026 differently (one shows Science & Tech as 8, not 20).",
  "Study hours, ease and accuracy are planning estimates, not measured data. Edit them in the ROI & Score Lab to match your background.",
] as const
