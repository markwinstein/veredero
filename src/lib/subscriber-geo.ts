const US_REGIONS: Record<string, string> = {
  AL: "Alabama",
  AK: "Alaska",
  AZ: "Arizona",
  AR: "Arkansas",
  CA: "California",
  CO: "Colorado",
  CT: "Connecticut",
  DE: "Delaware",
  DC: "District of Columbia",
  FL: "Florida",
  GA: "Georgia",
  HI: "Hawaii",
  ID: "Idaho",
  IL: "Illinois",
  IN: "Indiana",
  IA: "Iowa",
  KS: "Kansas",
  KY: "Kentucky",
  LA: "Louisiana",
  ME: "Maine",
  MD: "Maryland",
  MA: "Massachusetts",
  MI: "Michigan",
  MN: "Minnesota",
  MS: "Mississippi",
  MO: "Missouri",
  MT: "Montana",
  NE: "Nebraska",
  NV: "Nevada",
  NH: "New Hampshire",
  NJ: "New Jersey",
  NM: "New Mexico",
  NY: "New York",
  NC: "North Carolina",
  ND: "North Dakota",
  OH: "Ohio",
  OK: "Oklahoma",
  OR: "Oregon",
  PA: "Pennsylvania",
  RI: "Rhode Island",
  SC: "South Carolina",
  SD: "South Dakota",
  TN: "Tennessee",
  TX: "Texas",
  UT: "Utah",
  VT: "Vermont",
  VA: "Virginia",
  WA: "Washington",
  WV: "West Virginia",
  WI: "Wisconsin",
  WY: "Wyoming",
  AS: "American Samoa",
  GU: "Guam",
  MP: "Northern Mariana Islands",
  PR: "Puerto Rico",
  VI: "U.S. Virgin Islands",
};

const CA_REGIONS: Record<string, string> = {
  AB: "Alberta",
  BC: "British Columbia",
  MB: "Manitoba",
  NB: "New Brunswick",
  NL: "Newfoundland and Labrador",
  NS: "Nova Scotia",
  NT: "Northwest Territories",
  NU: "Nunavut",
  ON: "Ontario",
  PE: "Prince Edward Island",
  QC: "Quebec",
  SK: "Saskatchewan",
  YT: "Yukon",
};

const AU_REGIONS: Record<string, string> = {
  ACT: "Australian Capital Territory",
  NSW: "New South Wales",
  NT: "Northern Territory",
  QLD: "Queensland",
  SA: "South Australia",
  TAS: "Tasmania",
  VIC: "Victoria",
  WA: "Western Australia",
};

const MX_REGIONS: Record<string, string> = {
  AGU: "Aguascalientes",
  BCN: "Baja California",
  BCS: "Baja California Sur",
  CAM: "Campeche",
  CHP: "Chiapas",
  CHH: "Chihuahua",
  CMX: "Mexico City",
  COA: "Coahuila",
  COL: "Colima",
  DUR: "Durango",
  GUA: "Guanajuato",
  GRO: "Guerrero",
  HID: "Hidalgo",
  JAL: "Jalisco",
  MEX: "Mexico",
  MIC: "Michoacan",
  MOR: "Morelos",
  NAY: "Nayarit",
  NLE: "Nuevo Leon",
  OAX: "Oaxaca",
  PUE: "Puebla",
  QUE: "Queretaro",
  ROO: "Quintana Roo",
  SLP: "San Luis Potosi",
  SIN: "Sinaloa",
  SON: "Sonora",
  TAB: "Tabasco",
  TAM: "Tamaulipas",
  TLA: "Tlaxcala",
  VER: "Veracruz",
  YUC: "Yucatan",
  ZAC: "Zacatecas",
  DIF: "Mexico City",
};

const GB_REGIONS: Record<string, string> = {
  ENG: "England",
  SCT: "Scotland",
  WLS: "Wales",
  NIR: "Northern Ireland",
};

const DE_REGIONS: Record<string, string> = {
  BW: "Baden-Wurttemberg",
  BY: "Bavaria",
  BE: "Berlin",
  BB: "Brandenburg",
  HB: "Bremen",
  HH: "Hamburg",
  HE: "Hesse",
  MV: "Mecklenburg-Vorpommern",
  NI: "Lower Saxony",
  NW: "North Rhine-Westphalia",
  RP: "Rhineland-Palatinate",
  SL: "Saarland",
  SN: "Saxony",
  ST: "Saxony-Anhalt",
  SH: "Schleswig-Holstein",
  TH: "Thuringia",
};

const BR_REGIONS: Record<string, string> = {
  AC: "Acre",
  AL: "Alagoas",
  AP: "Amapa",
  AM: "Amazonas",
  BA: "Bahia",
  CE: "Ceara",
  DF: "Federal District",
  ES: "Espirito Santo",
  GO: "Goias",
  MA: "Maranhao",
  MT: "Mato Grosso",
  MS: "Mato Grosso do Sul",
  MG: "Minas Gerais",
  PA: "Para",
  PB: "Paraiba",
  PR: "Parana",
  PE: "Pernambuco",
  PI: "Piaui",
  RJ: "Rio de Janeiro",
  RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul",
  RO: "Rondonia",
  RR: "Roraima",
  SC: "Santa Catarina",
  SP: "Sao Paulo",
  SE: "Sergipe",
  TO: "Tocantins",
};

const REGIONS_BY_COUNTRY: Record<string, Record<string, string>> = {
  US: US_REGIONS,
  CA: CA_REGIONS,
  AU: AU_REGIONS,
  MX: MX_REGIONS,
  GB: GB_REGIONS,
  UK: GB_REGIONS,
  DE: DE_REGIONS,
  BR: BR_REGIONS,
};

export type SubscriberGeo = {
  city: string | null;
  region: string | null;
  country: string | null;
};

function headerValue(request: Request, name: string): string | null {
  const raw = request.headers.get(name)?.trim() ?? "";
  return raw ? raw : null;
}

export function safeDecodeHeader(value: string | null): string | null {
  if (!value) return null;
  try {
    const decoded = decodeURIComponent(value.replace(/\+/g, " ")).trim();
    return decoded || null;
  } catch {
    return value.trim() || null;
  }
}

function splitRegionCode(raw: string): { country: string | null; region: string } {
  const upper = raw.trim().toUpperCase();
  const match = /^([A-Z]{2})-([A-Z0-9]{1,3})$/.exec(upper);
  if (match) {
    return { country: match[1] ?? null, region: match[2] ?? upper };
  }
  return { country: null, region: upper };
}

export function mapCountryName(code: string | null): string | null {
  if (!code) return null;
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  if (normalized === "US") return "USA";

  try {
    const name = new Intl.DisplayNames(["en"], { type: "region" }).of(normalized);
    return name && name !== normalized ? name : normalized;
  } catch {
    return normalized;
  }
}

export function mapRegionName(
  regionCode: string | null,
  countryCode: string | null,
): string | null {
  if (!regionCode) return null;

  const split = splitRegionCode(regionCode);
  const country = (split.country || countryCode || "").trim().toUpperCase();
  const mapped = country
    ? REGIONS_BY_COUNTRY[country]?.[split.region]
    : undefined;

  return mapped ?? split.region;
}

export function readSubscriberGeo(request: Request): SubscriberGeo {
  const countryCode = headerValue(request, "x-vercel-ip-country");
  const regionCode = safeDecodeHeader(
    headerValue(request, "x-vercel-ip-country-region"),
  );
  const city = safeDecodeHeader(headerValue(request, "x-vercel-ip-city"));

  return {
    city,
    region: mapRegionName(regionCode, countryCode),
    country: mapCountryName(countryCode),
  };
}
