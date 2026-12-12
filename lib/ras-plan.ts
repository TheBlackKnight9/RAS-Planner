import { TOPIC_ORDER_ITEMS } from "./ras-data"

export type DayPlanType = "study" | "backlog" | "mock" | "revision"
export type DayCompletionStatus = "pending" | "done" | "deferred"

export interface DailyPlanItem {
  id: string // YYYY-MM-DD
  dayNumber: number // 1..261
  dateLabel: string // e.g., "Mon, 14 Dec 2026"
  shortDate: string // e.g., "14 Dec"
  weekday: string // "Mon".."Sun"
  weekNumber: number // 1..38
  monthKey: string // "2026-12".."2027-08"
  monthLabel: string // "December 2026".."August 2027"
  blockOrder: string // "0".."9"
  blockTitle: string
  dayType: DayPlanType
  primarySubject: string
  topicOrderStepId: string | null
  primaryTitle: string
  primaryDetails: string
  memoryHook: string
  dailyReasoningTask: string
  dailyCurrentAffairsTask: string
  targetHours: number
}

export interface WeeklyTarget {
  weekNumber: number // 1..38
  startDate: string
  endDate: string
  dateRangeLabel: string
  monthKey: string
  blockOrders: string[]
  title: string
  weeklyGoal: string
  topicsCovered: string[]
  hasBacklogBuffer: boolean
  backlogBufferDays: string[]
  hasMockTest: boolean
  totalHours: number
}

export interface MonthlyTarget {
  monthKey: string
  monthLabel: string
  weeksCovered: string
  activeBlocks: string[]
  headline: string
  keyMilestones: string[]
  backlogWindows: string[]
  mockTarget: string
  totalDays: number
  totalHours: number
}

const REASONING_ROTATION = [
  "Number & Letter Sequences + Coding/Decoding (25 Qs, 30 min)",
  "Relations, Direction Sense & Ranking/Sitting Arrangement (20 Qs, 30 min)",
  "Deductive/Inductive Reasoning: Statement, Assumptions & Arguments (20 Qs)",
  "Syllogisms (Logical Venn Diagram) & Statements/Conclusions (20 Qs)",
  "Ratio, Proportion, Partnership & Profit/Loss (20 Qs + Formula drill)",
  "Percentage, Successive Change & Simple/Compound Interest (20 Qs)",
  "Data Analysis: Tables, Bar, Line & Pie-chart + Mean/Median/Mode (20 Qs)",
  "Permutation, Combination, Probability & Plane Mensuration (20 Qs)",
  "Critical Reasoning, Courses of Action & Shapes/Sub-sections (20 Qs)",
  "Timed 20-Q Mixed RAS Prelims Reasoning Set (25 min exam pace)",
]

const CURRENT_AFFAIRS_ROTATION = [
  "Rajasthan Welfare Schemes & Budget Announcements (1-page note, 20 min)",
  "Rajasthan Economic & Political Developments + Act 2022 review (20 min)",
  "National/Intl Events: Summits, Reports & India Ranks (20 min)",
  "Important Personalities, Places & Contemporary Issues (20 min)",
  "Awards, Sports, Games & Key Appointments (12-month log, 20 min)",
  "Science & Tech Indigenization, ISRO Missions & Defence Updates (20 min)",
  "Weekly CA Consolidation + Rajasthan Flagship Numbers Flashcards (25 min)",
]

// Backlog buffer weekends every 2-3 weeks (Saturday & Sunday dates)
const BACKLOG_BUFFER_DATES = new Set<string>([
  "2027-01-02", "2027-01-03", // End of Week 3 (2 weeks into Polity)
  "2027-01-16", "2027-01-17", // End of Week 5 (Block 1 complete)
  "2027-01-30", "2027-01-31", // End of Week 7 (2 weeks into Geography)
  "2027-02-13", "2027-02-14", // End of Week 9 (Block 2 complete)
  "2027-02-27", "2027-02-28", // End of Week 11 (2 weeks into Economy)
  "2027-03-13", "2027-03-14", // End of Week 13 (Block 3 complete)
  "2027-03-27", "2027-03-28", // End of Week 15 (2 weeks into Raj History)
  "2027-04-10", "2027-04-11", // End of Week 17 (Block 4 complete)
  "2027-04-24", "2027-04-25", // End of Week 19 (2 weeks into Indian History)
  "2027-05-15", "2027-05-16", // End of Week 22 (Block 5 complete, 3-week span)
  "2027-05-29", "2027-05-30", // End of Week 24 (2 weeks into S&T)
  "2027-06-12", "2027-06-13", // End of Week 26 (Block 6 complete — all 6 core blocks done!)
  "2027-07-03", "2027-07-04", // End of Week 29 (3 weeks into Revision Pass 1)
  "2027-07-24", "2027-07-25", // End of Week 32 (3 weeks into Revision Pass 2)
  "2027-08-14", "2027-08-15", // End of Week 35 (3 weeks later)
  "2027-08-27", "2027-08-28", // End of Week 37 (Final Backlog Sweep before last 3-day polish)
])

// Mock test Sundays in Revision & Final Sprint Phases (Weeks 27-38)
const MOCK_TEST_DATES: Record<string, { title: string; focus: string }> = {
  "2027-06-20": { title: "Full Mock #1 (150 Q / 3 Hrs) + R1/R2/R3 Analysis", focus: "Baseline speed, Option-E discipline (<10% blank), Polity + Geo check" },
  "2027-06-27": { title: "Full Mock #2 (150 Q / 3 Hrs) + Error Log", focus: "58-Q Quick-Win Core accuracy audit (Reasoning + Raj Polity/Geo/Eco)" },
  "2027-07-11": { title: "Full Mock #3 & #4 Review — Revision Pass 1 Capstone", focus: "Target >= 80% accuracy on Quick-Win subjects" },
  "2027-07-18": { title: "Full Mock #5 (150 Q / 3 Hrs) + Statement/Match Drill", focus: "History statement/match/order accuracy + Indian Geography maps" },
  "2027-08-01": { title: "Full Mock #6 & #7 Error Audit", focus: "Verify 13 unseen recurring topics + selective Science & Tech picks" },
  "2027-08-08": { title: "Full Mock #8 (150 Q / 3 Hrs) — Revision Pass 2 Capstone", focus: "Simulate exact OMR 3-round attempt strategy (target 115+ marks)" },
  "2027-08-17": { title: "Full Mock #9 (150 Q / 3 Hrs) + CA Verification", focus: "12-month Current Affairs & Rajasthan Budget numbers" },
  "2027-08-21": { title: "Full Mock #10 (150 Q / 3 Hrs) + Weak-Topic Patch", focus: "Eliminate silly errors in Arithmetic, Formulas & Articles" },
  "2027-08-24": { title: "Full Mock #11 (150 Q / 3 Hrs) + OMR Speed Check", focus: "R1 under 55 min, R2 eliminated-2 risks, R3 Option E bubbles" },
  "2027-08-26": { title: "Full Mock #12 (Final Dress Rehearsal)", focus: "Target 120 attempts at 80–85% accuracy (117–128 marks)" },
}

interface DaySegment {
  startDate: string
  endDate: string
  blockOrder: string
  blockTitle: string
  primarySubject: string
  topicOrderStepId: string | null
  primaryTitle: string
  primaryDetails: string
  memoryHook: string
  targetHours: number
}

// Deterministic, complete schedule covering 14 Dec 2026 - 31 Aug 2027
const SCHEDULE_SEGMENTS: DaySegment[] = [
  // Block 0: 14 Dec - 20 Dec 2026 (Week 1)
  {
    startDate: "2026-12-14",
    endDate: "2026-12-15",
    blockOrder: "0",
    blockTitle: "Block 0: Last 4 papers + syllabus",
    primarySubject: "Exam Blueprint & Syllabus",
    topicOrderStepId: null,
    primaryTitle: "Read Official 09-01-2026 Syllabus + 2026 Provisional Paper",
    primaryDetails: "Map all 150 Qs from the 6 Dec 2026 paper against the 11 official RPSC units. Note 53 Rajasthan Qs + 20 Reasoning Qs.",
    memoryHook: "Reasoning + Raj Polity + Raj Geo + Raj Eco = ~58 Qs (best marks/hr).",
    targetHours: 5.0,
  },
  {
    startDate: "2026-12-16",
    endDate: "2026-12-18",
    blockOrder: "0",
    blockTitle: "Block 0: Last 4 papers + syllabus",
    primarySubject: "PYQ Pattern Analysis (2021, 2023, 2024)",
    topicOrderStepId: null,
    primaryTitle: "Solve/Scan 2021, 2023 & 2024 Prelims Papers",
    primaryDetails: "Tag recurring themes in Polity, Geography, Economy, History. Notice 21/25 History Qs in 2026 were statement/match/order.",
    memoryHook: "30 of 43 recurring topics (3+ times) repeated in 2026; 13 unseen must still be revised.",
    targetHours: 5.5,
  },
  {
    startDate: "2026-12-19",
    endDate: "2026-12-20",
    blockOrder: "0",
    blockTitle: "Block 0: Last 4 papers + syllabus",
    primarySubject: "Study Setup & Baseline Mock",
    topicOrderStepId: null,
    primaryTitle: "Baseline Formula Audit + Ease/Accuracy Calibration",
    primaryDetails: "Review the 35-item Formula Sheet, customize Ease/Hours estimates in the ROI Lab, and organize notes by Study Order.",
    memoryHook: "Rule #1: Quick wins first. Rule #5: Never drop daily Reasoning & CA.",
    targetHours: 4.5,
  },

  // Block 1: Polity (21 Dec 2026 - 17 Jan 2027, Weeks 2-5, 11 Topic_Order steps)
  {
    startDate: "2026-12-21",
    endDate: "2026-12-22",
    blockOrder: "1",
    blockTitle: "Block 1: Indian Polity, then Rajasthan Polity",
    primarySubject: "Indian Polity",
    topicOrderStepId: "to-1-ip-1",
    primaryTitle: "Step 1: Constituent Assembly & Framing of Constitution",
    primaryDetails: "Committees, key dates, sources of Constitution, Salient Features (Asked 7x, Q64 in 2026).",
    memoryHook: "9 Dec 1946 first sitting; adopted 26 Nov 1949.",
    targetHours: 5.5,
  },
  {
    startDate: "2026-12-23",
    endDate: "2026-12-25",
    blockOrder: "1",
    blockTitle: "Block 1: Indian Polity, then Rajasthan Polity",
    primarySubject: "Indian Polity",
    topicOrderStepId: "to-1-ip-2",
    primaryTitle: "Step 2: Preamble, Citizenship, Fundamental Rights, DPSP & Duties",
    primaryDetails: "Art. 12–51A, writs, exceptions & reasonable restrictions (FR Q51 in 2026; DPSP/Duties asked 4x).",
    memoryHook: "19(4): sovereignty, public order, morality; Art. 51A: 11 duties.",
    targetHours: 5.5,
  },
  {
    startDate: "2026-12-26",
    endDate: "2026-12-28",
    blockOrder: "1",
    blockTitle: "Block 1: Indian Polity, then Rajasthan Polity",
    primarySubject: "Indian Polity",
    topicOrderStepId: "to-1-ip-3",
    primaryTitle: "Step 3: Union Executive & Legislature (President & Parliament)",
    primaryDetails: "President powers (pardon, ordinance, veto; Q46), PM & CoM, Lok Sabha/Rajya Sabha, Money Bill, Joint Sitting.",
    memoryHook: "Art. 72 pardon; Art. 123 ordinance; Money Bill Art. 110; Joint sitting Art. 108.",
    targetHours: 5.5,
  },
  {
    startDate: "2026-12-29",
    endDate: "2026-12-30",
    blockOrder: "1",
    blockTitle: "Block 1: Indian Polity, then Rajasthan Polity",
    primarySubject: "Indian Polity",
    topicOrderStepId: "to-1-ip-4",
    primaryTitle: "Step 4: Union Judiciary & Supreme Court",
    primaryDetails: "SC jurisdiction (original, appellate, advisory), judicial review, PIL, collegium & independence.",
    memoryHook: "Art. 32 writs; Art. 131 original; Art. 143 advisory.",
    targetHours: 5.5,
  },
  {
    startDate: "2026-12-31",
    endDate: "2027-01-01",
    blockOrder: "1",
    blockTitle: "Block 1: Indian Polity, then Rajasthan Polity",
    primarySubject: "Indian Polity",
    topicOrderStepId: "to-1-ip-5",
    primaryTitle: "Step 5: Constitutional & Statutory Bodies + Governance",
    primaryDetails: "EC, CAG, UPSC, NHRC, NCW, NCPCR, NITI Aayog, Lokpal, CVC, CIC, Citizen Charter & Social Audit (Q48, 56, 67).",
    memoryHook: "CAG Art. 148; EC Art. 324; asked in all 4 tagged PYQ papers.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-01-04",
    endDate: "2027-01-05",
    blockOrder: "1",
    blockTitle: "Block 1: Indian Polity, then Rajasthan Polity",
    primarySubject: "Indian Polity",
    topicOrderStepId: "to-1-ip-6",
    primaryTitle: "Step 6: Constitutional Amendments, Union-State Relations & Emergency",
    primaryDetails: "Art. 368 procedure, landmark amendments (asked 7x), GST Council, Finance Relations, Art. 352/356/360 (Q65).",
    memoryHook: "42nd (1976), 44th (1978), 73rd/74th (1992), 101st (GST); Art. 266, 267, 275, 279A.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-01-06",
    endDate: "2027-01-08",
    blockOrder: "1",
    blockTitle: "Block 1: Indian Polity, then Rajasthan Polity",
    primarySubject: "Rajasthan Polity",
    topicOrderStepId: "to-1-rp-1",
    primaryTitle: "Step 1 (Raj): District Admin, Panchayati Raj & Municipalities",
    primaryDetails: "3-tier Panchayati Raj, Raj PR Act 1994, Municipalities, Collector/SP/Divisional Commissioner/SDO/Tehsildar (Asked 8x, Q52).",
    memoryHook: "Launched at Nagaur, 2 Oct 1959; Art. 243 (73rd/74th Amendments).",
    targetHours: 5.5,
  },
  {
    startDate: "2027-01-09",
    endDate: "2027-01-10",
    blockOrder: "1",
    blockTitle: "Block 1: Indian Polity, then Rajasthan Polity",
    primarySubject: "Rajasthan Polity",
    topicOrderStepId: "to-1-rp-2",
    primaryTitle: "Step 2 (Raj): Rajasthan Vidhan Sabha",
    primaryDetails: "Composition, Speaker/Pro-tem Speaker, legislative procedure, committees & past Assembly stats (Asked 5x, Q66).",
    memoryHook: "200 seats; single house (unicameral).",
    targetHours: 5.5,
  },
  {
    startDate: "2027-01-11",
    endDate: "2027-01-12",
    blockOrder: "1",
    blockTitle: "Block 1: Indian Polity, then Rajasthan Polity",
    primarySubject: "Rajasthan Polity",
    topicOrderStepId: "to-1-rp-3",
    primaryTitle: "Step 3 (Raj): Governor, Chief Minister & Council of Ministers",
    primaryDetails: "Art. 153–164, discretionary powers, Rajasthan Governors & CMs chronology, 15% cabinet cap (Q47, Q62).",
    memoryHook: "Art. 153–162 Governor; Art. 163–164 CM & CoM (ministers max 15%).",
    targetHours: 5.5,
  },
  {
    startDate: "2027-01-13",
    endDate: "2027-01-14",
    blockOrder: "1",
    blockTitle: "Block 1: Indian Polity, then Rajasthan Polity",
    primarySubject: "Rajasthan Polity",
    topicOrderStepId: "to-1-rp-4",
    primaryTitle: "Step 4 (Raj): RPSC, SHRC, Lokayukta, SEC, SIC & Women Commission",
    primaryDetails: "Composition, tenure, removal, jurisdiction of all Rajasthan statutory & constitutional commissions (Q49, 54, 57, 63).",
    memoryHook: "Lokayukta Act 1973 (CM outside scope); RPSC Art. 315–323 (6 yrs/62 age); SEC Art. 243K.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-01-15",
    endDate: "2027-01-15",
    blockOrder: "1",
    blockTitle: "Block 1: Indian Polity, then Rajasthan Polity",
    primarySubject: "Rajasthan Polity",
    topicOrderStepId: "to-1-rp-5",
    primaryTitle: "Step 5 (Raj): High Court, Key Officials & Local Bodies",
    primaryDetails: "Rajasthan HC seats, subordinate courts, Chief Secretary, Secretariat, Directorates, Advocate General, Board of Revenue (Q53, 60, 61, 68, 69).",
    memoryHook: "HC principal seat Jodhpur, bench Jaipur; Advocate General Art. 165.",
    targetHours: 5.5,
  },

  // Block 2: Geography (18 Jan - 14 Feb 2027, Weeks 6-9, 4 Topic_Order steps)
  {
    startDate: "2027-01-18",
    endDate: "2027-01-24",
    blockOrder: "2",
    blockTitle: "Block 2: India/World Basics, then Rajasthan Geography",
    primarySubject: "India & World Geography",
    topicOrderStepId: "to-2-ig-1",
    primaryTitle: "Step 1 (India/World): Map-First Physical, Rivers, Climate, Minerals & Highways",
    primaryDetails: "World landforms (Q39), rivers/straits (Q40), environmental treaties (Q38, 86), India physiography, monsoon, power plants, highways & industry (Q27, 33, 34, 36, 37).",
    memoryHook: "Bab-el-Mandeb: Red Sea to Indian Ocean; Coromandel rain = NE monsoon; Montreal = ozone.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-01-25",
    endDate: "2027-02-01",
    blockOrder: "2",
    blockTitle: "Block 2: India/World Basics, then Rajasthan Geography",
    primarySubject: "Rajasthan Geography",
    topicOrderStepId: "to-2-rg-1",
    primaryTitle: "Step 1 (Raj): Physiography, Location, Climate, Soils & Rivers/Lakes",
    primaryDetails: "4 physiographic regions, Aravalli peaks/passes (Q45), Köppen/rainfall gradient & Mawat (Q35), Arabian Sea/Bay of Bengal/inland drainage (Q29).",
    memoryHook: "Area 342,239 sq km = 10.4% of India; Aravalli SW to NE; Banas longest wholly inside state.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-02-02",
    endDate: "2027-02-07",
    blockOrder: "2",
    blockTitle: "Block 2: India/World Basics, then Rajasthan Geography",
    primarySubject: "Rajasthan Geography",
    topicOrderStepId: "to-2-rg-2",
    primaryTitle: "Step 2 (Raj): Biodiversity, Irrigation, Water Conservation & Minerals/Energy",
    primaryDetails: "National parks, sanctuaries, conservation reserves, Ramsar sites (Asked 9x, Q30), IGNP/projects/khadin (Q41), metallic/non-metallic minerals, oil/solar (Q26).",
    memoryHook: "Khadin=Jaisalmer; Barmer basin=oil; Rajasthan dominates lead-zinc & wollastonite.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-02-08",
    endDate: "2027-02-12",
    blockOrder: "2",
    blockTitle: "Block 2: India/World Basics, then Rajasthan Geography",
    primarySubject: "Rajasthan Geography",
    topicOrderStepId: "to-2-rg-3",
    primaryTitle: "Step 3 (Raj): Census 2011 Population, Urbanization, Tribes, Agriculture, Livestock & Tourism",
    primaryDetails: "District-wise literacy, sex ratio, density (Q42), major tribes, crop rankings & research centres (Q31, 43), livestock census & tourism circuits.",
    memoryHook: "Sex ratio 928; literacy 66.1%; density 200; Bajra: Rajasthan ranks 1st.",
    targetHours: 5.5,
  },

  // Block 3: Economy (15 Feb - 14 Mar 2027, Weeks 10-13, 4 Topic_Order steps)
  {
    startDate: "2027-02-15",
    endDate: "2027-02-19",
    blockOrder: "3",
    blockTitle: "Block 3: Indian Economy, then Rajasthan Economy",
    primarySubject: "Indian Economy",
    topicOrderStepId: "to-3-ie-1",
    primaryTitle: "Step 1 (India): Budgeting, Deficits, Fiscal Federalism & Union Budget",
    primaryDetails: "Revenue/capital receipts, fiscal/revenue/primary deficit (Top recurring topic: 11x!), Finance Commission (Art. 280), latest Union Budget.",
    memoryHook: "Fiscal deficit = total spend - (revenue + non-debt capital receipts).",
    targetHours: 5.5,
  },
  {
    startDate: "2027-02-20",
    endDate: "2027-02-24",
    blockOrder: "3",
    blockTitle: "Block 3: Indian Economy, then Rajasthan Economy",
    primarySubject: "Indian Economy",
    topicOrderStepId: "to-3-ie-2",
    primaryTitle: "Step 2 (India): Inflation, Monetary Policy & Major Economic Problems",
    primaryDetails: "CPI vs WPI, RBI tools (Repo/CRR/SLR; Q82), poverty/unemployment/inequality measuring indices, LPG reforms 1991.",
    memoryHook: "Inflation % = (new - old)/old x 100; Repo up = money supply down.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-02-25",
    endDate: "2027-03-03",
    blockOrder: "3",
    blockTitle: "Block 3: Indian Economy, then Rajasthan Economy",
    primarySubject: "Indian Economy",
    topicOrderStepId: "to-3-ie-3",
    primaryTitle: "Step 3 (India): Growth/HDI Indices, Sectors (Agri/Industry/Services) & Schemes",
    primaryDetails: "HDI, PHDI, MPI, FDI, agri/industrial reforms, skill & employment schemes, sustainable development (Q72, 74, 75, 78, 79, 89).",
    memoryHook: "PHDI introduced in HDR 2020; Real GDP = Nominal / Deflator x 100.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-03-04",
    endDate: "2027-03-12",
    blockOrder: "3",
    blockTitle: "Block 3: Indian Economy, then Rajasthan Economy",
    primarySubject: "Rajasthan Economy",
    topicOrderStepId: "to-3-re-1",
    primaryTitle: "Step 1 (Raj): Economic Review, State Budget, State Policies & Flagship Schemes",
    primaryDetails: "GSDP, per capita income, sector shares, Viksit Rajasthan 2047 (Q85), new State Policies & deadlines (Q73, 83, 84, 88), Budget schemes & infra/rural/social welfare (Q71, 76, 77, 81, 87, 90).",
    memoryHook: "Policy > year > target > deadline. Always pair State Budget + Economic Review.",
    targetHours: 5.5,
  },

  // Block 4: Rajasthan History, Art & Culture (15 Mar - 11 Apr 2027, Weeks 14-17, 6 Topic_Order steps)
  {
    startDate: "2027-03-15",
    endDate: "2027-03-17",
    blockOrder: "4",
    blockTitle: "Block 4: Rajasthan History, Art & Culture",
    primarySubject: "Rajasthan History & Culture",
    topicOrderStepId: "to-4-rh-1",
    primaryTitle: "Step 1 (Rule #7): 1757–1947 Indian History One-Page Timeline (3 Days)",
    primaryDetails: "Build a crisp 1-page anchor timeline from Plassey (1757) to 1857, INC phases, and 1947 so Rajasthan's 1818 treaties, peasant revolts & Praja Mandals click into national context.",
    memoryHook: "1757 > 1764 > 1818 treaties > 1857 > 1885 > 1920 > 1942 > 1947.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-03-18",
    endDate: "2027-03-22",
    blockOrder: "4",
    blockTitle: "Block 4: Rajasthan History, Art & Culture",
    primarySubject: "Rajasthan History & Culture",
    topicOrderStepId: "to-4-rh-2",
    primaryTitle: "Step 2: Rajput Dynasties, Cooperation/Resistance & Medieval Admin/Revenue",
    primaryDetails: "Guhil/Sisodia (Mewar), Rathore (Marwar/Bikaner), Chauhan (Ajmer), Kachhwaha (Amber), sources & inscriptions (Q2, Q20).",
    memoryHook: "Who ruled where, and in what order; statement & chronological order focus.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-03-23",
    endDate: "2027-03-26",
    blockOrder: "4",
    blockTitle: "Block 4: Rajasthan History, Art & Culture",
    primarySubject: "Rajasthan History & Culture",
    topicOrderStepId: "to-4-rh-3",
    primaryTitle: "Step 3: Modern Rajasthan — 1857, Peasant/Tribal Movements, Praja Mandals & Integration",
    primaryDetails: "1818 treaties, 1857 centres, Bijolia/Begun/Bhil/Meena movements, Praja Mandals, 7-stage Integration 1948–1956, Leading Personalities (Asked 9x, Q3, 4, 19).",
    memoryHook: "Bijolia=peasant; Govind Guru=Samp Sabha; Integration in 7 stages (1948–56).",
    targetHours: 5.5,
  },
  {
    startDate: "2027-03-29",
    endDate: "2027-04-02",
    blockOrder: "4",
    blockTitle: "Block 4: Rajasthan History, Art & Culture",
    primarySubject: "Rajasthan History & Culture",
    topicOrderStepId: "to-4-rh-4",
    primaryTitle: "Step 4: Paintings, Handicrafts & Performing Arts (Dance, Music, Drama)",
    primaryDetails: "4 school groups (Mewar, Marwar, Dhundhar, Hadoti; Asked 9x, Q6), handicrafts, folk dances/music/instruments/theatre (Q8).",
    memoryHook: "Kishangarh=Bani Thani; Bikaner=Usta/Matheran; Kalbelia=UNESCO 2010; Dagar=Dhrupad.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-04-03",
    endDate: "2027-04-06",
    blockOrder: "4",
    blockTitle: "Block 4: Rajasthan History, Art & Culture",
    primarySubject: "Rajasthan History & Culture",
    topicOrderStepId: "to-4-rh-5",
    primaryTitle: "Step 5: Saints, Sects, Folk Deities, Fairs, Festivals, Attire & Ornaments",
    primaryDetails: "Bishnoi, Jasnathi, Dadu Panth, Ramsnehi, Pabuji/Gogaji/Ramdevji/Tejaji (Q23), fairs/customs/turbans/ornaments (Q14, 44).",
    memoryHook: "Jambhoji=29 rules; Rajjab=groom attire; Beneshwar=tribal fair; Madeel=turban.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-04-07",
    endDate: "2027-04-09",
    blockOrder: "4",
    blockTitle: "Block 4: Rajasthan History, Art & Culture",
    primarySubject: "Rajasthan History & Culture",
    topicOrderStepId: "to-4-rh-6",
    primaryTitle: "Step 6: Prehistoric Sites, Temples, Hill Forts, Dialects & Literature",
    primaryDetails: "Bagor, Kalibangan, Ahar, Ganeshwar, Bairath (Q18), temples/forts/stepwells, Dingal/Pingal & Rajasthani dialects/literature (Q5, 15, 16).",
    memoryHook: "6 UNESCO hill forts; Kalibangan=ploughed field; Dingal=west, Pingal=east.",
    targetHours: 5.5,
  },

  // Block 5: Indian History (12 Apr - 16 May 2027, Weeks 18-22, 5 Topic_Order steps)
  {
    startDate: "2027-04-12",
    endDate: "2027-04-17",
    blockOrder: "5",
    blockTitle: "Block 5: Indian History",
    primarySubject: "Indian History",
    topicOrderStepId: "to-5-ih-1",
    primaryTitle: "Step 1: Indus/Vedic Foundations, Ancient Literature, Value System & 6th BCE Religions",
    primaryDetails: "Author-book match table (Asked 9x!), Varna/Ashram/Purushartha/Sanskara/Philosophy, Buddhism, Jainism & Ajivikas (Q10).",
    memoryHook: "Ancient literature = 9x recurring (unseen in 2026 Q1-100: high priority!). Ajivika = Makkhali Gosala.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-04-18",
    endDate: "2027-04-23",
    blockOrder: "5",
    blockTitle: "Block 5: Indian History",
    primarySubject: "Indian History",
    topicOrderStepId: "to-5-ih-2",
    primaryTitle: "Step 2: Major Ancient & Medieval Dynasties + Sultanate, Mughal & Vijayanagar",
    primaryDetails: "Maurya, Kushan, Satavahana, Gupta, Chalukya, Pallava, Chola (Asked 5x, Q11), Sultanate, Vijayanagar (4x, unseen in 2026!), Mughals & Marathas.",
    memoryHook: "Ruler > achievement > inscription; Vijayanagar 1336 Harihara & Bukka, Krishnadevaraya.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-04-26",
    endDate: "2027-05-01",
    blockOrder: "5",
    blockTitle: "Block 5: Indian History",
    primarySubject: "Indian History",
    topicOrderStepId: "to-5-ih-3",
    primaryTitle: "Step 3: Art, Architecture, Medieval Culture & Bhakti-Sufi Movements",
    primaryDetails: "Ancient temple/monument styles (Q7, Q12), medieval paintings/music/literature, Bhakti & Sufi saints/orders/teachings (Q22).",
    memoryHook: "Pallava: Mahendra > Mamalla > Rajasimha > Nandivarman; Chishtis avoided state service.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-05-02",
    endDate: "2027-05-09",
    blockOrder: "5",
    blockTitle: "Block 5: Indian History",
    primarySubject: "Indian History",
    topicOrderStepId: "to-5-ih-4",
    primaryTitle: "Step 4: British Expansion, 1857, Socio-Religious Reforms & Freedom Struggle",
    primaryDetails: "Maratha/Mysore/Sikh wars & treaties (Q13), 1857, British policies, Brahmo/Arya Samaj, National Movement phases 1885–1947 (Asked 8x, Q21).",
    memoryHook: "Plassey 1757, Buxar 1764, Salbai 1782; 1885 > 1905 > 1920 > 1930 > 1942.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-05-10",
    endDate: "2027-05-14",
    blockOrder: "5",
    blockTitle: "Block 5: Indian History",
    primarySubject: "Indian History",
    topicOrderStepId: "to-5-ih-5",
    primaryTitle: "Step 5: Post-Independence Nation Building (up to 2000)",
    primaryDetails: "Integration of states, States Reorganisation 1956, Nehruvian institutions, Planning & economic reforms, S&T growth (Asked 4x).",
    memoryHook: "States Reorganisation 1956; recurring 4x but unseen in 2026 Q1-100.",
    targetHours: 5.5,
  },

  // Block 6: Science & Tech + Environment (17 May - 13 Jun 2027, Weeks 23-26, 4 Topic_Order steps)
  {
    startDate: "2027-05-17",
    endDate: "2027-05-23",
    blockOrder: "6",
    blockTitle: "Block 6: Science & Tech + Environment (Selective)",
    primarySubject: "Science & Technology",
    topicOrderStepId: "to-6-st-1",
    primaryTitle: "Step 1: Everyday Science (Electricity, Optics, Motion, Chemistry, Body)",
    primaryDetails: "Selective core physics/chemistry/human nutrition & diseases, electric power/fuse & pH formulas (Q93, Q97).",
    memoryHook: "P = V x I; 2000W / 220V = 9.1A -> choose 10A fuse (2026 Q97).",
    targetHours: 5.5,
  },
  {
    startDate: "2027-05-24",
    endDate: "2027-05-28",
    blockOrder: "6",
    blockTitle: "Block 6: Science & Tech + Environment (Selective)",
    primarySubject: "Science & Technology",
    topicOrderStepId: "to-6-st-2",
    primaryTitle: "Step 2: Environment, Biodiversity, Conventions & Rajasthan Agri/Horticulture",
    primaryDetails: "Ecological changes, EIA, conservation, green hydrogen, Rajasthan agriculture/horticulture/forestry/animal husbandry varieties (Asked 4x).",
    memoryHook: "Match variety to crop; green H2 = renewable electrolysis.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-05-31",
    endDate: "2027-06-05",
    blockOrder: "6",
    blockTitle: "Block 6: Science & Tech + Environment (Selective)",
    primarySubject: "Science & Technology",
    topicOrderStepId: "to-6-st-3",
    primaryTitle: "Step 3: Genetics, Biotechnology, Nanotechnology & Public Health",
    primaryDetails: "Inheritance, CRISPR/RNAi, vaccines, public health programs, S&T policies in India & Rajasthan (Q94, 95, 96, 98, 100).",
    memoryHook: "RNAi = gene silencing; keep S&T selective (0.64 net marks/10h).",
    targetHours: 5.5,
  },
  {
    startDate: "2027-06-06",
    endDate: "2027-06-11",
    blockOrder: "6",
    blockTitle: "Block 6: Science & Tech + Environment (Selective)",
    primarySubject: "Science & Technology",
    topicOrderStepId: "to-6-st-4",
    primaryTitle: "Step 4: Space, Defence, ICT & Indian Indigenization",
    primaryDetails: "ISRO missions/vehicles, DRDO systems, AI/cybersecurity/ICT basics, Indian scientists & indigenization (Q91, Q99).",
    memoryHook: "Mission > vehicle > purpose.",
    targetHours: 5.5,
  },

  // Phase 2 — Block 7: Revision Pass 1 (14 Jun - 11 Jul 2027, Weeks 27-30)
  {
    startDate: "2027-06-14",
    endDate: "2027-06-19",
    blockOrder: "7",
    blockTitle: "Phase 2: Revision Pass 1 (High-ROI Core + Mocks 1–4)",
    primarySubject: "Rajasthan Polity + Indian Polity",
    topicOrderStepId: null,
    primaryTitle: "Revision Pass 1: Polity Rapid Consolidation (Articles, Bodies & Rajasthan Admin)",
    primaryDetails: "Re-revise all 19 Polity Concept Cards, Articles 12–368, Rajasthan Governor/CM/Vidhan Sabha/RPSC/Lokayukta/PR Act 1994 + 100 PYQs.",
    memoryHook: "Raj Polity (2.88/10h) + Indian Polity (1.40/10h) = ~23.3 Qs.",
    targetHours: 6.0,
  },
  {
    startDate: "2027-06-21",
    endDate: "2027-06-26",
    blockOrder: "7",
    blockTitle: "Phase 2: Revision Pass 1 (High-ROI Core + Mocks 1–4)",
    primarySubject: "Geography of Rajasthan + India/World Map",
    topicOrderStepId: null,
    primaryTitle: "Revision Pass 1: Rajasthan Districts, Reserves, Projects, Minerals & Census",
    primaryDetails: "Drill Conservation Reserves, Rivers, Khadin/Projects, Minerals, Census 2011 numbers, plus World straits/mountains/rivers blank map.",
    memoryHook: "Raj Geography (2.00/10h) = direct recall marks.",
    targetHours: 6.0,
  },
  {
    startDate: "2027-06-28",
    endDate: "2027-07-02",
    blockOrder: "7",
    blockTitle: "Phase 2: Revision Pass 1 (High-ROI Core + Mocks 1–4)",
    primarySubject: "Rajasthan Economy + Indian Economy",
    topicOrderStepId: null,
    primaryTitle: "Revision Pass 1: Union/State Budgets, Economic Review & Macro Formulas",
    primaryDetails: "Update latest Rajasthan Budget announcements, flagship schemes, Viksit Rajasthan 2047 indicators & Budgeting/Deficits (11x recurring).",
    memoryHook: "Raj Economy (1.96/10h) + Budgeting (11x) = high-ROI core.",
    targetHours: 6.0,
  },
  {
    startDate: "2027-07-05",
    endDate: "2027-07-11",
    blockOrder: "7",
    blockTitle: "Phase 2: Revision Pass 1 (High-ROI Core + Mocks 1–4)",
    primarySubject: "58-Q Quick-Win Core Consolidation",
    topicOrderStepId: null,
    primaryTitle: "Mock #3 & #4 + Quick-Win Speed Mastery (Reasoning + 3 Raj Units)",
    primaryDetails: "Take 2 timed full mocks this week; refine R1 (sure answers) vs R2 (2-option elimination) vs R3 (Option E).",
    memoryHook: "120 attempts at 80% accuracy = 117 marks!",
    targetHours: 6.0,
  },

  // Phase 3 — Block 8: Revision Pass 2 (12 Jul - 8 Aug 2027, Weeks 31-34)
  {
    startDate: "2027-07-12",
    endDate: "2027-07-17",
    blockOrder: "8",
    blockTitle: "Phase 3: Revision Pass 2 (History, S&T, 13 Unseen + Mocks 5–8)",
    primarySubject: "Rajasthan History, Art & Culture",
    topicOrderStepId: null,
    primaryTitle: "Revision Pass 2: Raj History Tables, Paintings, Saints, Forts & Modern Raj",
    primaryDetails: "Revise all 8 Raj History Concept Cards using tabular comparisons; practice statement/match/order MCQs.",
    memoryHook: "21 of 25 History Qs in 2026 were statement, match or order type.",
    targetHours: 6.0,
  },
  {
    startDate: "2027-07-19",
    endDate: "2027-07-23",
    blockOrder: "8",
    blockTitle: "Phase 3: Revision Pass 2 (History, S&T, 13 Unseen + Mocks 5–8)",
    primarySubject: "Indian History",
    topicOrderStepId: null,
    primaryTitle: "Revision Pass 2: Author-Book Table, Vijayanagar, Freedom Struggle & Post-1947",
    primaryDetails: "Focus strictly on the 9 Indian History Concept Cards & recurring themes unseen in 2026 (Ancient Lit 9x, Vijayanagar 4x, Post-Ind 4x).",
    memoryHook: "Stick to the repeating themes — don't drown in low-yield trivia.",
    targetHours: 6.0,
  },
  {
    startDate: "2027-07-26",
    endDate: "2027-07-31",
    blockOrder: "8",
    blockTitle: "Phase 3: Revision Pass 2 (History, S&T, 13 Unseen + Mocks 5–8)",
    primarySubject: "13 Unseen Topics + Selective Science & Tech",
    topicOrderStepId: null,
    primaryTitle: "Special Drill: 13 Recurring Topics Missed in 2026 Q1–100 + S&T High-Yield",
    primaryDetails: "Dedicated mastery of Budgeting (11x), Ancient Lit (9x), Amendments (7x), Parliament (6x), Vijayanagar (4x), SC (4x), DPSP (4x), Agri Crop Varieties (4x), Power/Highways.",
    memoryHook: "30/43 recurring topics repeated in 2026; the remaining 13 are prime 2027 targets!",
    targetHours: 6.0,
  },
  {
    startDate: "2027-08-01",
    endDate: "2027-08-08",
    blockOrder: "8",
    blockTitle: "Phase 3: Revision Pass 2 (History, S&T, 13 Unseen + Mocks 5–8)",
    primarySubject: "Full Syllabus Mock #6–#8 Cycle",
    topicOrderStepId: null,
    primaryTitle: "Revision Pass 2 Capstone: Mocks #6, #7, #8 + Weak-Area Patching",
    primaryDetails: "Analyze every wrong answer by subject; eliminate negative-marking traps (-0.44 per wrong).",
    memoryHook: "Never blind guess in R3 — use Option E safely while keeping blank <= 10%.",
    targetHours: 6.0,
  },

  // Phase 4 — Block 9: Final August Sprint (9 Aug - 31 Aug 2027, Weeks 35-38)
  {
    startDate: "2027-08-09",
    endDate: "2027-08-13",
    blockOrder: "9",
    blockTitle: "Phase 4: Final August Sprint (12M CA, Budget, Formulas & Mocks 9–12)",
    primarySubject: "Current Affairs (Last 12 Months) & Rajasthan Budget",
    topicOrderStepId: null,
    primaryTitle: "12-Month Current Affairs Mega-Consolidation (Aug 2026 – Aug 2027)",
    primaryDetails: "Synthesize monthly 1-page lists: Rajasthan schemes/numbers, summits/indices, awards/sports/appointments, and Unfair Means Act 2022.",
    memoryHook: "Current Affairs = 22.0 Qs/paper (15% of the paper!).",
    targetHours: 6.0,
  },
  {
    startDate: "2027-08-16",
    endDate: "2027-08-22",
    blockOrder: "9",
    blockTitle: "Phase 4: Final August Sprint (12M CA, Budget, Formulas & Mocks 9–12)",
    primarySubject: "Rapid 4-Rajasthan-Units + Formula Sheet",
    topicOrderStepId: null,
    primaryTitle: "53-Q Rajasthan Blitz + Mock #9 & #10 + Nightly Formula Recall",
    primaryDetails: "Rapid 1-day-per-unit sweep across Raj Polity, Raj Geo, Raj Eco, Raj History + 35-formula sheet recall.",
    memoryHook: "53 Qs from the 4 Rajasthan units + 20 Reasoning = 73 Qs (~97 marks potential).",
    targetHours: 6.0,
  },
  {
    startDate: "2027-08-23",
    endDate: "2027-08-26",
    blockOrder: "9",
    blockTitle: "Phase 4: Final August Sprint (12M CA, Budget, Formulas & Mocks 9–12)",
    primarySubject: "Final Dress Rehearsal (Mocks #11 & #12)",
    topicOrderStepId: null,
    primaryTitle: "Mock #11 & #12 + OMR 3-Round Timing Perfection",
    primaryDetails: "Lock in exam-day pacing: R1 (sure), R2 (2-eliminated), R3 (Option E). Review all error logs.",
    memoryHook: "120 attempts @ 80% accuracy = 117 marks; @ 90% = 139 marks.",
    targetHours: 5.5,
  },
  {
    startDate: "2027-08-29",
    endDate: "2027-08-31",
    blockOrder: "9",
    blockTitle: "Phase 4: Final August Sprint (12M CA, Budget, Formulas & Mocks 9–12)",
    primarySubject: "Final 3-Day Light Polish & Night-Before Sheet",
    topicOrderStepId: null,
    primaryTitle: "All 71 Concept Card Memory Hooks + 35 Formula Sheet Final Recall",
    primaryDetails: "Zero heavy new reading. Calmly revise only the 35-item Formula Sheet, Census 2011 facts, Article numbers, and State Budget highlights.",
    memoryHook: "Stay sharp, rested, and trust the 38-week system!",
    targetHours: 3.5,
  },
]

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function parseUtcDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

function formatUtcIso(date: Date): string {
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, "0")
  const d = String(date.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function findSegmentForDate(iso: string): DaySegment {
  const found = SCHEDULE_SEGMENTS.find((seg) => iso >= seg.startDate && iso <= seg.endDate)
  if (found) return found
  // Fallback if any gap date occurs
  return SCHEDULE_SEGMENTS[SCHEDULE_SEGMENTS.length - 1]
}

export function generateDailyPlan(): DailyPlanItem[] {
  const start = parseUtcDate("2026-12-14")
  const end = parseUtcDate("2027-08-31")
  const days: DailyPlanItem[] = []

  let cursor = new Date(start.getTime())
  let dayIdx = 0

  while (cursor.getTime() <= end.getTime()) {
    const iso = formatUtcIso(cursor)
    const dayNumber = dayIdx + 1
    const weekNumber = Math.floor(dayIdx / 7) + 1
    const y = cursor.getUTCFullYear()
    const m = cursor.getUTCMonth()
    const d = cursor.getUTCDate()
    const weekday = WEEKDAYS[cursor.getUTCDay()]
    const monthKey = `${y}-${String(m + 1).padStart(2, "0")}`
    const monthLabel = `${MONTH_NAMES[m]} ${y}`
    const shortDate = `${d} ${SHORT_MONTHS[m]}`
    const dateLabel = `${weekday}, ${d} ${SHORT_MONTHS[m]} ${y}`

    const baseSegment = findSegmentForDate(iso)
    const isBacklog = BACKLOG_BUFFER_DATES.has(iso)
    const mockInfo = MOCK_TEST_DATES[iso]

    let dayType: DayPlanType = "study"
    let primarySubject = baseSegment.primarySubject
    let primaryTitle = baseSegment.primaryTitle
    let primaryDetails = baseSegment.primaryDetails
    let memoryHook = baseSegment.memoryHook
    let topicOrderStepId = baseSegment.topicOrderStepId
    let targetHours = baseSegment.targetHours

    if (isBacklog) {
      dayType = "backlog"
      primarySubject = "Backlog & Consolidation Buffer"
      primaryTitle = `Backlog Catch-up & Cumulative Revision (Week ${weekNumber})`
      primaryDetails =
        "Clear any deferred daily tasks from the last 2–3 weeks, revise Concept Cards completed so far, and solve 40 mixed PYQs from the active block."
      memoryHook = "2–3 week buffer rule: never carry unrevised topics into the next block."
      topicOrderStepId = null
      targetHours = 4.5
    } else if (mockInfo) {
      dayType = "mock"
      primarySubject = "Full Mock Test & 3-Round Audit"
      primaryTitle = mockInfo.title
      primaryDetails = mockInfo.focus
      memoryHook = "R1 sure answers -> R2 2-eliminated -> R3 Option E (<=10% uncircled)."
      topicOrderStepId = null
      targetHours = 5.5
    } else if (Number(baseSegment.blockOrder) >= 7) {
      dayType = "revision"
    }

    const dailyReasoningTask =
      dayType === "backlog"
        ? "Clear pending Reasoning/Arithmetic sets & review 35-item Formula Sheet (30 min)"
        : REASONING_ROTATION[dayIdx % REASONING_ROTATION.length]

    const dailyCurrentAffairsTask =
      dayType === "backlog"
        ? "Consolidate last 14 days of Rajasthan & National CA into 1-page summary (20 min)"
        : CURRENT_AFFAIRS_ROTATION[dayIdx % CURRENT_AFFAIRS_ROTATION.length]

    days.push({
      id: iso,
      dayNumber,
      dateLabel,
      shortDate,
      weekday,
      weekNumber,
      monthKey,
      monthLabel,
      blockOrder: baseSegment.blockOrder,
      blockTitle: baseSegment.blockTitle,
      dayType,
      primarySubject,
      topicOrderStepId,
      primaryTitle,
      primaryDetails,
      memoryHook,
      dailyReasoningTask,
      dailyCurrentAffairsTask,
      targetHours,
    })

    cursor = new Date(cursor.getTime() + 86400000)
    dayIdx += 1
  }

  return days
}

export function generateWeeklyTargets(days: DailyPlanItem[]): WeeklyTarget[] {
  const map = new Map<number, DailyPlanItem[]>()
  for (const day of days) {
    const list = map.get(day.weekNumber) ?? []
    list.push(day)
    map.set(day.weekNumber, list)
  }

  const weeks: WeeklyTarget[] = []
  for (const [weekNumber, weekDays] of Array.from(map.entries()).sort((a, b) => a[0] - b[0])) {
    const first = weekDays[0]
    const last = weekDays[weekDays.length - 1]
    const blockOrders = Array.from(new Set(weekDays.map((d) => d.blockOrder)))
    const stepIds = Array.from(
      new Set(weekDays.map((d) => d.topicOrderStepId).filter((v): v is string => Boolean(v)))
    )
    const topicsCovered = stepIds.map((id) => {
      const found = TOPIC_ORDER_ITEMS.find((t) => t.id === id)
      return found ? `${found.subject}: ${found.topic}` : id
    })
    if (topicsCovered.length === 0) {
      topicsCovered.push(
        ...Array.from(new Set(weekDays.filter((d) => d.dayType !== "backlog").map((d) => d.primaryTitle))).slice(0, 3)
      )
    }

    const backlogDays = weekDays.filter((d) => d.dayType === "backlog").map((d) => d.shortDate)
    const hasMockTest = weekDays.some((d) => d.dayType === "mock")
    const totalHours = Number(weekDays.reduce((acc, d) => acc + d.targetHours, 0).toFixed(1))

    const mainTitle =
      weekNumber === 1
        ? "Blueprint Week: Last 4 Papers + Syllabus"
        : first.blockTitle

    const weeklyGoal =
      backlogDays.length > 0
        ? `Complete planned ${first.primarySubject} steps + use ${backlogDays.join(" & ")} for Backlog & Revision Buffer.`
        : hasMockTest
          ? `Execute revision targets + complete timed 150-Q Mock Test & error log.`
          : `Maintain 100% daily Reasoning & CA streak while completing all ${first.primarySubject} targets.`

    weeks.push({
      weekNumber,
      startDate: first.id,
      endDate: last.id,
      dateRangeLabel: `${first.shortDate} – ${last.shortDate}`,
      monthKey: first.monthKey,
      blockOrders,
      title: mainTitle,
      weeklyGoal,
      topicsCovered,
      hasBacklogBuffer: backlogDays.length > 0,
      backlogBufferDays: backlogDays,
      hasMockTest,
      totalHours,
    })
  }

  return weeks
}

export function generateMonthlyTargets(
  days: DailyPlanItem[],
  weeks: WeeklyTarget[]
): MonthlyTarget[] {
  const monthOrder = [
    "2026-12",
    "2027-01",
    "2027-02",
    "2027-03",
    "2027-04",
    "2027-05",
    "2027-06",
    "2027-07",
    "2027-08",
  ]

  const monthGoals: Record<
    string,
    { headline: string; milestones: string[]; mockTarget: string }
  > = {
    "2026-12": {
      headline: "Exam Blueprint + Indian Polity Foundations",
      milestones: [
        "Block 0: Audit 2021–2026 papers & 09-01-2026 syllabus",
        "Indian Polity Steps 1–5 (Constituent Assembly through Bodies)",
        "Launch non-negotiable daily Reasoning + 20-min Current Affairs habit",
      ],
      mockTarget: "Baseline PYQ diagnostic (2026 paper)",
    },
    "2027-01": {
      headline: "Complete Block 1 (Polity) & Launch Block 2 (Geography)",
      milestones: [
        "Finish Indian Polity Step 6 + all 5 Rajasthan Polity steps (Panchayati Raj to HC)",
        "Map-first India/World Geography basics + Rajasthan Physiography & Climate",
        "2 scheduled Backlog Buffers (Jan 2–3, Jan 16–17, Jan 30–31)",
      ],
      mockTarget: "2 sectional Polity tests (100 Qs each)",
    },
    "2027-02": {
      headline: "Finish Block 2 (Rajasthan Geo) & Indian Economy Core",
      milestones: [
        "Lock in Raj Geography: Biodiversity (9x), Irrigation (8x), Minerals, Census 2011",
        "Indian Economy Steps 1–3: Budgeting/Deficits (11x), Inflation, RBI, Schemes",
        "2 scheduled Backlog Buffers (Feb 13–14, Feb 27–28)",
      ],
      mockTarget: "2 sectional Geography & Economy tests",
    },
    "2027-03": {
      headline: "Finish Block 3 (Raj Economy) & Start Raj History",
      milestones: [
        "Rajasthan Economy: State Budget, Economic Review, Policies & Viksit Raj 2047",
        "Rule #7: 3-day 1757–1947 Indian timeline before Raj History",
        "Raj History: Rajput Dynasties, Modern Raj, Paintings & Performing Arts",
      ],
      mockTarget: "Half-syllabus cumulative test (Polity + Geo + Eco)",
    },
    "2027-04": {
      headline: "Finish Block 4 (Raj History) & Ancient/Medieval Indian History",
      milestones: [
        "Raj History: Saints, Fairs, Prehistoric Sites, UNESCO Forts, Dialects",
        "Indian History Steps 1–3: Ancient Lit (9x), Dynasties/Vijayanagar (4x), Bhakti/Sufi",
        "2 scheduled Backlog Buffers (Apr 10–11, Apr 24–25)",
      ],
      mockTarget: "2 statement/match/order History drills (50 Qs each)",
    },
    "2027-05": {
      headline: "Finish Block 5 (Indian History) & Start Block 6 (S&T)",
      milestones: [
        "Indian History Steps 4–5: Freedom Struggle (8x) & Post-Independence (4x)",
        "Science & Tech Steps 1–3: Everyday Science, Environment, Biotech/Health",
        "2 scheduled Backlog Buffers (May 15–16, May 29–30)",
      ],
      mockTarget: "Static GS cumulative test (History + Polity + Geo)",
    },
    "2027-06": {
      headline: "Complete Block 6 (All 34 Core Steps Done!) + Revision Pass 1",
      milestones: [
        "Finish Space, Defence & ICT (Jun 11) + full Block 6 Backlog Sweep (Jun 12–13)",
        "Revision Pass 1: Rapid mastery of 58-Q Quick-Win Core (Polity, Geo, Eco)",
        "Launch timed 150-Q Full-Length Mock Tests with R1/R2/R3 & Option-E OMR",
      ],
      mockTarget: "2 Full-Length 150-Q Mocks (#1, #2)",
    },
    "2027-07": {
      headline: "Revision Pass 2: History, 13 Unseen Topics & Mocks 3–8",
      milestones: [
        "Complete Quick-Win Capstone + Raj History & Indian History Pass 2",
        "Explicit drill of 13 recurring topics unseen in 2026 Q1–100",
        "Backlog Buffers on Jul 3–4 and Jul 24–25",
      ],
      mockTarget: "5 Full-Length Mocks (#3–#7) targeting 110+ marks",
    },
    "2027-08": {
      headline: "Final August Sprint: 12M CA, Budget, Formula Sheet & Mocks 8–12",
      milestones: [
        "12-Month Current Affairs (Aug 2026–Aug 2027) + Rajasthan Budget polish",
        "53-Q Rajasthan Units blitz + 35-item Night-Before Formula Sheet recall",
        "Final Backlog Sweeps (Aug 14–15, Aug 27–28) & light 3-day finish",
      ],
      mockTarget: "5 Full-Length Mocks (#8–#12) targeting 117–139 marks",
    },
  }

  return monthOrder.map((monthKey) => {
    const mDays = days.filter((d) => d.monthKey === monthKey)
    const mWeeks = weeks.filter((w) =>
      mDays.some((d) => d.weekNumber === w.weekNumber)
    )
    const activeBlocks = Array.from(new Set(mDays.map((d) => `Block ${d.blockOrder}`)))
    const backlogWindows = mDays
      .filter((d) => d.dayType === "backlog")
      .map((d) => d.shortDate)
    const totalHours = Number(mDays.reduce((sum, d) => sum + d.targetHours, 0).toFixed(1))
    const meta = monthGoals[monthKey]

    return {
      monthKey,
      monthLabel: mDays[0]?.monthLabel ?? monthKey,
      weeksCovered: `W${mWeeks[0]?.weekNumber}–W${mWeeks[mWeeks.length - 1]?.weekNumber}`,
      activeBlocks,
      headline: meta.headline,
      keyMilestones: meta.milestones,
      backlogWindows,
      mockTarget: meta.mockTarget,
      totalDays: mDays.length,
      totalHours,
    }
  })
}

export const ALL_DAILY_PLAN: DailyPlanItem[] = generateDailyPlan()
export const ALL_WEEKLY_TARGETS: WeeklyTarget[] = generateWeeklyTargets(ALL_DAILY_PLAN)
export const ALL_MONTHLY_TARGETS: MonthlyTarget[] = generateMonthlyTargets(
  ALL_DAILY_PLAN,
  ALL_WEEKLY_TARGETS
)
