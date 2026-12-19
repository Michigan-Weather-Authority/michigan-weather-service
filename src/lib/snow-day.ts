import { MICHIGAN_CITIES } from "./michigan-cities";
import { isValidMichiganZip } from "./zip-validation";

export const REGION_COUNTIES = {
  keweenaw: ["Houghton", "Keweenaw", "Ontonagon", "Gogebic"],
  marquette: ["Marquette", "Alger", "Baraga", "Iron", "Dickinson"],
  "eastern-up": ["Chippewa", "Mackinac", "Luce"],
  gaylord: ["Otsego", "Crawford", "Kalkaska", "Antrim", "Wexford"],
  traverse: ["Grand Traverse", "Leelanau", "Benzie", "Manistee", "Charlevoix"],
  "west-mi": ["Kent", "Ottawa", "Muskegon", "Allegan", "Van Buren"],
  "mid-mi": ["Ingham", "Eaton", "Clinton", "Shiawassee", "Genesee"],
  "metro-detroit": ["Wayne", "Oakland", "Macomb", "Washtenaw", "Monroe"],
  thumb: ["Huron", "Tuscola", "Sanilac", "Bay", "Saginaw"],
  southwest: ["Kalamazoo", "Calhoun", "Berrien", "Cass", "St. Joseph"],
};

export type SnowRegionId = keyof typeof REGION_COUNTIES;
export type ResilienceTier = "up" | "northern-lower" | "west-mi" | "mid-mi" | "metro-detroit";

export const REGION_TIER: Record<SnowRegionId, ResilienceTier> = {
  keweenaw: "up",
  marquette: "up",
  "eastern-up": "up",
  gaylord: "northern-lower",
  traverse: "northern-lower",
  "west-mi": "west-mi",
  southwest: "west-mi",
  "mid-mi": "mid-mi",
  thumb: "mid-mi",
  "metro-detroit": "metro-detroit",
};

/** How strongly each tier reacts to the same storm. */
export const RESILIENCE_FACTOR: Record<ResilienceTier, number> = {
  up: 0.6,
  "northern-lower": 0.75,
  "west-mi": 0.9,
  "mid-mi": 1,
  "metro-detroit": 1.2,
};

// Used when the ZIP's county is not in any region's list.
const ZIP_RANGES: [number, number, SnowRegionId][] = [
  [49901, 49971, "keweenaw"],
  [49801, 49896, "marquette"],
  [49701, 49799, "eastern-up"],
  [49601, 49696, "traverse"],
  [49301, 49546, "west-mi"],
  [49001, 49130, "southwest"],
  [48801, 48933, "mid-mi"],
  [48401, 48770, "thumb"],
];

export function resolveSnowRegionIdByZip(zip: string | number): SnowRegionId | null {
  const text = String(zip).trim();
  if (!isValidMichiganZip(text)) return null;

  // The city data spells it "Saint Joseph"; the page shows "St. Joseph".
  const county = MICHIGAN_CITIES.find((c) => c.zip === text)?.county.replace(/^Saint /, "St. ");
  const byCounty = (Object.keys(REGION_COUNTIES) as SnowRegionId[]).find((id) =>
    REGION_COUNTIES[id].includes(county ?? ""),
  );
  if (byCounty) return byCounty;

  const num = Number(text);
  return ZIP_RANGES.find(([min, max]) => num >= min && num <= max)?.[2] ?? "metro-detroit";
}

export interface StormConditions {
  snowfallIn: number;
  freezingRainIn?: number;
  windChillF?: number;
  windGustMph?: number;
}

/** School closure probability, 0–99. */
export function calculateSnowDayOdds(storm: StormConditions, tier: ResilienceTier): number {
  const finite = (value: number | undefined, fallback: number) =>
    Number.isFinite(value) ? (value as number) : fallback;
  const snow = Math.max(0, finite(storm.snowfallIn, 0));
  const ice = Math.max(0, finite(storm.freezingRainIn, 0));
  const chill = finite(storm.windChillF, 32);
  const gust = finite(storm.windGustMph, 0);

  // Wind alone does not close schools; it only adds to snow or ice.
  const raw =
    snow > 0 || ice > 0
      ? snow * 12 + ice * 150 + Math.max(0, -chill) * 1.5 + Math.max(0, gust - 25) * 0.5
      : 0;

  let odds = raw * RESILIENCE_FACTOR[tier];
  // Safety floors apply in every region.
  if (chill <= -20) odds = Math.max(odds, 90);
  if (ice >= 0.25) odds = Math.max(odds, 85);
  return Math.min(99, Math.round(odds));
}
