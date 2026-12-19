import { describe, expect, it } from "vitest";
import { findCityByZip, parseZipSearchParam } from "./zip-url";

describe("zip-url", () => {
  it("accepts a Michigan ZIP as a string or number", () => {
    expect(parseZipSearchParam("48381")).toBe(48381);
    expect(parseZipSearchParam(49855)).toBe(49855);
  });

  it("rejects bad or out-of-state values", () => {
    for (const value of ["abc", "4838", "10001", "", undefined, null, ["48381"]]) {
      expect(parseZipSearchParam(value)).toBeUndefined();
    }
  });

  it("finds Milford and Marquette", () => {
    expect(findCityByZip(48381)?.name).toBe("Milford");
    expect(findCityByZip(49855)?.name).toBe("Marquette");
  });

  it("returns nothing for a missing or unknown ZIP", () => {
    expect(findCityByZip(undefined)).toBeUndefined();
    expect(findCityByZip(48000)).toBeUndefined();
  });
});
