import { MICHIGAN_CITIES, type MichiganCity } from "./michigan-cities";
import { isValidMichiganZip } from "./zip-validation";

/** Reads a raw ?zip= value; returns it only if it is a Michigan ZIP. */
export function parseZipSearchParam(value: unknown): number | undefined {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const zip = String(value);
  return isValidMichiganZip(zip) ? Number(zip) : undefined;
}

export function findCityByZip(zip: number | undefined): MichiganCity | undefined {
  return MICHIGAN_CITIES.find((c) => Number(c.zip) === zip);
}
