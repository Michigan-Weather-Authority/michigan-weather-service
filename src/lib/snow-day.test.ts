// Imported from "vitest" so it type-checks; `bun test` maps it to bun:test.
import { describe, expect, it } from "vitest";
import { MICHIGAN_CITIES } from "./michigan-cities";
import {
  calculateSnowDayOdds,
  REGION_TIER,
  resolveSnowRegionIdByZip,
  type ResilienceTier,
} from "./snow-day";

const TIERS: ResilienceTier[] = ["up", "northern-lower", "west-mi", "mid-mi", "metro-detroit"];
const oddsByTier = (storm: Parameters<typeof calculateSnowDayOdds>[0]) =>
  TIERS.map((tier) => calculateSnowDayOdds(storm, tier));

describe("resolveSnowRegionIdByZip", () => {
  it.each([
    ["49855", "marquette", "up"],
    ["49684", "traverse", "northern-lower"],
    ["49503", "west-mi", "west-mi"],
    ["48933", "mid-mi", "mid-mi"],
    ["48201", "metro-detroit", "metro-detroit"],
  ] as const)("maps %s to %s (%s tier)", (zip, region, tier) => {
    expect(resolveSnowRegionIdByZip(zip)).toBe(region);
    expect(REGION_TIER[region]).toBe(tier);
  });

  it.each([
    ["49735", "gaylord"],
    ["49548", "west-mi"],
    ["48937", "mid-mi"],
    ["49712", "traverse"],
  ])("regression: %s opens %s", (zip, region) => {
    expect(resolveSnowRegionIdByZip(zip)).toBe(region);
  });

  it.each(["10001", "48000", "49972", "abc", "4950", ""])("rejects %j", (zip) => {
    expect(resolveSnowRegionIdByZip(zip)).toBeNull();
  });

  it("resolves every indexed Michigan ZIP", () => {
    const unresolved = MICHIGAN_CITIES.filter((c) => !resolveSnowRegionIdByZip(c.zip));
    expect(unresolved).toEqual([]);
  });
});

describe("calculateSnowDayOdds", () => {
  it("rises from the U.P. to Metro Detroit for the same storm", () => {
    const odds = oddsByTier({ snowfallIn: 4, windChillF: 0, windGustMph: 30 });
    for (let i = 1; i < odds.length; i++) expect(odds[i]).toBeGreaterThan(odds[i - 1]);
  });

  it("gives 0% with no snow or ice, even when windy", () => {
    expect(oddsByTier({ snowfallIn: 0, windChillF: -10, windGustMph: 50 })).toEqual([
      0, 0, 0, 0, 0,
    ]);
  });

  it("gives at least 90% in extreme cold", () => {
    for (const odds of oddsByTier({ snowfallIn: 0, windChillF: -20 })) {
      expect(odds).toBeGreaterThanOrEqual(90);
    }
  });

  it("gives at least 85% with crippling freezing rain", () => {
    for (const odds of oddsByTier({ snowfallIn: 0, freezingRainIn: 0.25 })) {
      expect(odds).toBeGreaterThanOrEqual(85);
    }
  });

  it("never exceeds 99%", () => {
    const storm = { snowfallIn: 40, freezingRainIn: 2, windChillF: -50, windGustMph: 80 };
    expect(oddsByTier(storm)).toEqual([99, 99, 99, 99, 99]);
  });

  it("treats negative or non-numeric input as calm", () => {
    expect(oddsByTier({ snowfallIn: -3, windChillF: NaN })).toEqual([0, 0, 0, 0, 0]);
    expect(oddsByTier({ snowfallIn: NaN })).toEqual([0, 0, 0, 0, 0]);
  });
});
