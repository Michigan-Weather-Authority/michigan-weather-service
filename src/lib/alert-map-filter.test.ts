import { describe, expect, it } from "vitest";
import {
  matchesAlertMapFilter,
  matchesAlertSearch,
} from "./alert-map-filter";

describe("alert map filters", () => {
  it("matches warnings and emergencies", () => {
    expect(matchesAlertMapFilter({ event: "Tornado Warning" }, "warnings")).toBe(true);
    expect(matchesAlertMapFilter({ event: "Flash Flood Emergency" }, "warnings")).toBe(true);
    expect(matchesAlertMapFilter({ event: "Winter Storm Watch" }, "warnings")).toBe(false);
  });

  it("matches watches without including warnings", () => {
    expect(matchesAlertMapFilter({ event: "Severe Thunderstorm Watch" }, "watches")).toBe(true);
    expect(matchesAlertMapFilter({ event: "Severe Thunderstorm Warning" }, "watches")).toBe(false);
  });

  it("includes outlooks and forecasts with advisories", () => {
    expect(matchesAlertMapFilter({ event: "Winter Weather Advisory" }, "advisories")).toBe(true);
    expect(matchesAlertMapFilter({ event: "Severe Weather Outlook" }, "advisories")).toBe(true);
    expect(matchesAlertMapFilter({ event: "Lake Effect Snow Forecast" }, "advisories")).toBe(true);
  });

  it("matches marine alerts by product or named marine area", () => {
    expect(matchesAlertMapFilter({ event: "Gale Warning" }, "marine")).toBe(true);
    expect(matchesAlertMapFilter({ event: "Special Weather Statement", areas: "Saginaw Bay" }, "marine")).toBe(true);
  });

  it("does not treat Lake County as a marine area", () => {
    expect(matchesAlertMapFilter({ event: "Special Weather Statement", areas: "Lake County" }, "marine")).toBe(false);
  });

  it("limits the network filter to EAS and network broadcasts", () => {
    expect(matchesAlertMapFilter({ event: "Monthly Test", source: "network" }, "network")).toBe(true);
    expect(matchesAlertMapFilter({ event: "Tornado Warning", source: "nws" }, "network")).toBe(false);
  });

  it("searches alert names and areas without case sensitivity", () => {
    expect(matchesAlertSearch({ event: "Winter Storm Warning", areas: "Kent; Ottawa" }, "ottawa")).toBe(true);
    expect(matchesAlertSearch({ event: "Winter Storm Warning", areas: "Kent" }, "wayne")).toBe(false);
  });
});
