interface DialPlan {
  code: string;
  /** Longest number after the country code, without any leading 0. */
  max: number;
  /** Prefix people dial inside the country, dropped internationally. Default: a leading 0. */
  trunk?: RegExp;
}

const plans: Record<string, DialPlan> = {
  nigeria: { code: "234", max: 10 },
  "united kingdom": { code: "44", max: 10 },
  germany: { code: "49", max: 11 },
  belgium: { code: "32", max: 9 },
  italy: { code: "39", max: 11, trunk: /^$/ }, // Italian landlines keep their 0
  ireland: { code: "353", max: 9 },
  netherlands: { code: "31", max: 9 },
  poland: { code: "48", max: 9 },
  sweden: { code: "46", max: 9 },
  spain: { code: "34", max: 9 },
  portugal: { code: "351", max: 9 },
  "czech republic": { code: "420", max: 9 },
  hungary: { code: "36", max: 9, trunk: /^06/ },
  finland: { code: "358", max: 10 },
  lithuania: { code: "370", max: 8, trunk: /^[08](?=\d{8}$)/ },
  norway: { code: "47", max: 8 },
  switzerland: { code: "41", max: 9 },
  romania: { code: "40", max: 9 },
  greece: { code: "30", max: 10 },
  malta: { code: "356", max: 8 },
  "united states": { code: "1", max: 10 },
};
const aliases: Record<string, string> = { uk: "united kingdom", usa: "united states", us: "united states" };

/**
 * "0803 123 4567" in Nigeria -> "2348031234567": digits only, as wa.me needs.
 * Returns null rather than guess when the number or country can't be worked out.
 */
export function toWhatsAppNumber(phone: string, country: string): string | null {
  const text = phone.trim().replace(/\(0\)/g, ""); // "+44 (0)7700 ..."
  let digits = text.replace(/\D/g, "");

  if (text.startsWith("+") || digits.startsWith("00")) {
    digits = digits.replace(/^00/, "");
    return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
  }

  const name = country.trim().toLowerCase();
  const plan = plans[aliases[name] ?? name];
  if (!plan) return null;

  // Country code typed without the plus, e.g. "2348031234567".
  const local = digits.startsWith(plan.code) && digits.length > plan.max ? digits.slice(plan.code.length) : digits;
  const national = local.replace(plan.trunk ?? /^0/, "");
  return national.length >= 7 && national.length <= plan.max ? plan.code + national : null;
}
