export interface UserProfile {
  name: string;
  age: string;
  height: string;
  weight: string;
  belt: string;
}

export interface Opponent {
  id: string;
  name: string;
  belt: string;
  notes?: string;
  createdAt: string;
}

export type RollResult = "win" | "loss" | "draw";
export type RollEnding = "submission" | "time_limit" | "gave_up" | "other";

export interface Roll {
  id: string;
  opponentId: string;
  opponentName: string;
  date: string;
  durationMinutes: number;
  result: RollResult;
  ending: RollEnding;
  submissionType?: string;
  submittedBy?: "me" | "opponent";
  notes?: string;
  createdAt: string;
}

export interface BeltEntry {
  id: string;
  belt: string;
  stripes: number;
  dateAchieved: string;
  academy?: string;
  notes?: string;
  createdAt: string;
}

const PROFILE_KEY = "bjj_profile";
const OPPONENTS_KEY = "bjj_opponents";
const ROLLS_KEY = "bjj_rolls";
const BELT_PROGRESSION_KEY = "bjj_belt_progression";

export function getProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile: UserProfile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event("bjj_profile_updated"));
}

export function getOpponents(): Opponent[] {
  try {
    const raw = localStorage.getItem(OPPONENTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveOpponents(opponents: Opponent[]): void {
  localStorage.setItem(OPPONENTS_KEY, JSON.stringify(opponents));
}

export function addOpponent(opponent: Omit<Opponent, "id" | "createdAt">): Opponent {
  const opponents = getOpponents();
  const newOpponent: Opponent = {
    ...opponent,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  opponents.push(newOpponent);
  saveOpponents(opponents);
  return newOpponent;
}

export function updateOpponent(id: string, updates: Partial<Omit<Opponent, "id" | "createdAt">>): void {
  const opponents = getOpponents();
  const idx = opponents.findIndex((o) => o.id === id);
  if (idx !== -1) {
    opponents[idx] = { ...opponents[idx], ...updates };
    saveOpponents(opponents);
  }
}

export function deleteOpponent(id: string): void {
  const opponents = getOpponents().filter((o) => o.id !== id);
  saveOpponents(opponents);
}

export function getRolls(): Roll[] {
  try {
    const raw = localStorage.getItem(ROLLS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveRolls(rolls: Roll[]): void {
  localStorage.setItem(ROLLS_KEY, JSON.stringify(rolls));
}

export function addRoll(roll: Omit<Roll, "id" | "createdAt">): Roll {
  const rolls = getRolls();
  const newRoll: Roll = {
    ...roll,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  rolls.push(newRoll);
  saveRolls(rolls);
  return newRoll;
}

export function updateRoll(id: string, updates: Partial<Omit<Roll, "id" | "createdAt">>): void {
  const rolls = getRolls();
  const idx = rolls.findIndex((r) => r.id === id);
  if (idx !== -1) {
    rolls[idx] = { ...rolls[idx], ...updates };
    saveRolls(rolls);
  }
}

export function deleteRoll(id: string): void {
  const rolls = getRolls().filter((r) => r.id !== id);
  saveRolls(rolls);
}

export function getBeltProgression(): BeltEntry[] {
  try {
    const raw = localStorage.getItem(BELT_PROGRESSION_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveBeltProgression(entries: BeltEntry[]): void {
  localStorage.setItem(BELT_PROGRESSION_KEY, JSON.stringify(entries));
}

export function addBeltEntry(entry: Omit<BeltEntry, "id" | "createdAt">): BeltEntry {
  const entries = getBeltProgression();
  const newEntry: BeltEntry = {
    ...entry,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  entries.push(newEntry);
  saveBeltProgression(entries);
  return newEntry;
}

export function updateBeltEntry(id: string, updates: Partial<Omit<BeltEntry, "id" | "createdAt">>): void {
  const entries = getBeltProgression();
  const idx = entries.findIndex((e) => e.id === id);
  if (idx !== -1) {
    entries[idx] = { ...entries[idx], ...updates };
    saveBeltProgression(entries);
  }
}

export function deleteBeltEntry(id: string): void {
  const entries = getBeltProgression().filter((e) => e.id !== id);
  saveBeltProgression(entries);
}

export interface Stats {
  totalRolls: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  totalMinutes: number;
  avgMinutes: number;
  submissionsGiven: Record<string, number>;
  submissionsReceived: Record<string, number>;
  topSubmissionGiven: string | null;
  topSubmissionReceived: string | null;
}

export function computeStats(rolls: Roll[]): Stats {
  const totalRolls = rolls.length;
  const wins = rolls.filter((r) => r.result === "win").length;
  const losses = rolls.filter((r) => r.result === "loss").length;
  const draws = rolls.filter((r) => r.result === "draw").length;
  const winRate = totalRolls > 0 ? Math.round((wins / totalRolls) * 100) : 0;

  const totalMinutes = rolls.reduce((acc, r) => acc + (r.durationMinutes || 0), 0);
  const avgMinutes = totalRolls > 0 ? Math.round((totalMinutes / totalRolls) * 10) / 10 : 0;

  const submissionsGiven: Record<string, number> = {};
  const submissionsReceived: Record<string, number> = {};

  for (const roll of rolls) {
    if (roll.ending === "submission" && roll.submissionType) {
      if (roll.submittedBy === "me") {
        submissionsGiven[roll.submissionType] = (submissionsGiven[roll.submissionType] || 0) + 1;
      } else if (roll.submittedBy === "opponent") {
        submissionsReceived[roll.submissionType] = (submissionsReceived[roll.submissionType] || 0) + 1;
      }
    }
  }

  const topOf = (obj: Record<string, number>): string | null => {
    const entries = Object.entries(obj);
    if (entries.length === 0) return null;
    return entries.sort((a, b) => b[1] - a[1])[0][0];
  };

  return {
    totalRolls,
    wins,
    losses,
    draws,
    winRate,
    totalMinutes,
    avgMinutes,
    submissionsGiven,
    submissionsReceived,
    topSubmissionGiven: topOf(submissionsGiven),
    topSubmissionReceived: topOf(submissionsReceived),
  };
}
