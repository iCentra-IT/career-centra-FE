// iCentra/CareerCentra's "years of experience" stat, shown across the marketing site — ticks
// over automatically every October 9th (the anniversary date the business actually uses; see the
// "iCentra has been building workforce capability... since 2009" copy on the Why CareerCentra
// page) instead of being a hand-typed number someone has to remember to bump once a year.
const FOUNDED_YEAR = 2009;
const ANNIVERSARY_MONTH_INDEX = 9; // October — Date#getMonth() is 0-indexed, so 9 = October
const ANNIVERSARY_DAY = 9;

export function yearsOfExperience(now: Date = new Date()): number {
  const anniversaryPassedThisYear =
    now.getMonth() > ANNIVERSARY_MONTH_INDEX ||
    (now.getMonth() === ANNIVERSARY_MONTH_INDEX && now.getDate() >= ANNIVERSARY_DAY);
  return now.getFullYear() - FOUNDED_YEAR - (anniversaryPassedThisYear ? 0 : 1);
}
