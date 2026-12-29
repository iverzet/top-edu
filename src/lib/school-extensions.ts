import extensionData from "@/data/school-extensions.json";

/**
 * Additive schema (2026-12-29), backward compatible: existing JSON files and
 * URLs are untouched. Only VERIFICAT, non-conflicting fields are published
 * here; CANDIDAT / CONFLICT / NECONFIRMAT proposals stay in staging
 * (see scripts/import-proposals.py and ops/automatizare.md).
 * SIIIR codes are always 10-character strings; leading zeros are preserved.
 */

export type ProposalStatus = "VERIFICAT" | "CANDIDAT" | "CONFLICT" | "NECONFIRMAT" | "PUBLICAT" | "RESPINS";

export type FieldProposal = {
  lot: string;
  siiirCode: string;
  field: string;
  value: string;
  sourceUrls: string[];
  eventDate?: string;
  checkedAt: string;
  status: ProposalStatus;
  reason: string;
  history?: string;
};

export type SourcedValue = {
  value: string;
  sourceUrls: string[];
  checkedAt: string;
  schoolYear?: string;
};

export type ArondatedStructure = {
  name: string;
  /** Structure's own SIIIR code when confirmed in the official edition; null = unknown, never invented. */
  siiirCode: string | null;
  /** Existing profile slug for internal linking, when the structure already has a page. */
  slug?: string;
  sinceSchoolYear?: string;
  sourceUrls: string[];
  checkedAt: string;
};

export type SchoolRelation = {
  /** PJ = unitate cu personalitate juridică; AR = structură arondată. */
  role: "PJ" | "AR";
  parentSiiirCode?: string | null;
  structures: ArondatedStructure[];
  note?: string;
  sourceUrls: string[];
  checkedAt: string;
  schoolYear: string;
};

export type SchoolOffer = {
  label: string;
  level?: string;
  specialization?: string;
  places?: number | null;
  schoolYear: string;
  sourceUrls: string[];
  checkedAt: string;
};

export type SchoolIndicator = {
  name: string;
  value: number;
  /** Unit of measure is mandatory (e.g. "elevi înmatriculați", "%"). */
  unit: string;
  schoolYear: string;
  /** Comparisons are only valid within the same methodology and period. */
  methodology: string;
  sourceUrl: string;
  importedAt: string;
};

export type IdentityHistoryEvent = {
  type: "comasare" | "redenunire" | "schimbare_cod" | "pierdere_pj" | "structura_noua" | "altul";
  schoolYear: string;
  description: string;
  oldSiiirCode?: string | null;
  newSiiirCode?: string | null;
  /** Old slug that must 301-redirect to the current profile. */
  redirectFromSlug?: string;
  sourceUrls: string[];
  checkedAt: string;
};

export type MediaRights = {
  imageUrl: string;
  author: string;
  license: string;
  licenseUrl?: string;
  sourceUrl: string;
  creditText: string;
  /** Publish only when true: licence confirmed at source, building only, no identifiable pupils. */
  rightsConfirmed: boolean;
  verifiedAt?: string;
};

export type SchoolExtension = {
  siiirCode: string;
  updatedAt: string;
  officialWebsite?: SourcedValue;
  relation?: SchoolRelation;
  offers?: SchoolOffer[];
  indicators?: SchoolIndicator[];
  identityHistory?: IdentityHistoryEvent[];
  media?: MediaRights[];
  /** Provenance of the fields published in this extension. */
  verifiedFields?: Array<{ field: string; sourceUrls: string[]; checkedAt: string }>;
};

const extensionsBySiiir = extensionData as Record<string, SchoolExtension>;

export function getSchoolExtension(siiirCode: string): SchoolExtension | undefined {
  return extensionsBySiiir[siiirCode];
}

export function getExtensionUpdatedAt(siiirCode: string): string | undefined {
  return extensionsBySiiir[siiirCode]?.updatedAt;
}

/** Indicators may only be compared within the same methodology and school year. */
export function comparableIndicators(indicators: SchoolIndicator[]): SchoolIndicator[] {
  if (indicators.length === 0) return [];
  const { methodology, schoolYear } = indicators[0];
  return indicators.filter(
    (item) => item.methodology === methodology && item.schoolYear === schoolYear,
  );
}
