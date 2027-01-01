/** Shown across the site and used for tel: links. */
export const PHONE_DISPLAY = "0493 906 632";
export const PHONE_HREF = "tel:+61493906632";

/** Accepts Australian mobiles, landlines, 13 and 1300/1800 numbers, with or without +61 and separators. */
export function isAustralianPhone(value: string): boolean {
  const compact = value.replace(/[\s().-]/g, "");
  return /^(?:(?:\+?61|0)0?[23478]\d{8}|1[38]00\d{6}|13\d{4})$/.test(compact);
}
