export type WatchId = "day" | "00-04" | "04-08" | "08-12" | "12-16" | "16-20" | "20-24";

export type WorkStatus = "planned" | "doing" | "done" | "carried" | "blocked";

export type IdeaStatus = "open" | "testing" | "parked" | "resolved";

export type Work = {
  id: string;
  title: string;
  detail: string;
  system: string;
  status: WorkStatus;
};

export type Idea = {
  id: string;
  dayId: string | null;
  logDate: string | null;
  watch: WatchId | null;
  title: string;
  system: string;
  symptom: string;
  hypothesis: string;
  nextCheck: string;
  finding: string;
  status: IdeaStatus;
  updatedAt: string;
};

export type Day = {
  id: string;
  logDate: string;
  watch: WatchId;
  voyage: string;
  plantNote: string;
  handover: string;
};

export type DaySummary = {
  id: string;
  logDate: string;
  watch: WatchId;
  voyage: string;
  workCount: number;
  doneCount: number;
  ideaCount: number;
  hasHandover: boolean;
  hasPlant: boolean;
};

export type DayPayload = {
  day: Day | null;
  works: Work[];
  ideas: Idea[];
};

export type Summary = {
  openIdeas: number;
  days: DaySummary[];
};

export type SearchWork = Work & {
  logDate: string;
  watch: WatchId;
};

export type SearchResults = {
  works: SearchWork[];
  ideas: Idea[];
};
