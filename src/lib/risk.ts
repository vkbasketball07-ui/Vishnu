import type { RiskAssessment, SurveyInput } from "@/lib/types";

const HIGH_RISK_PATTERNS = [
  "heart",
  "stroke",
  "pregnan",
  "surgery",
  "disc",
  "fracture",
  "chest pain",
  "dizziness",
  "faint",
  "doctor said no"
];

const MODERATE_RISK_PATTERNS = [
  "knee pain",
  "back pain",
  "shoulder pain",
  "hypertension",
  "asthma",
  "arthritis",
  "tendonitis"
];

export function assessRisk(input: SurveyInput): RiskAssessment {
  const joinedText = [
    input.healthHistory,
    input.injuries,
    input.limitations,
    input.preferences,
    input.dislikes
  ]
    .join(" ")
    .toLowerCase();

  const highFlags = HIGH_RISK_PATTERNS.filter((pattern) => joinedText.includes(pattern));
  if (highFlags.length > 0) {
    return {
      riskLevel: "HIGH",
      summary:
        "Responses suggest a potentially elevated medical or injury risk profile that should be reviewed before prescribing a standard training plan.",
      flags: highFlags,
      restricted: true
    };
  }

  const moderateFlags = MODERATE_RISK_PATTERNS.filter((pattern) => joinedText.includes(pattern));
  if (moderateFlags.length > 0) {
    return {
      riskLevel: "MODERATE",
      summary:
        "Responses suggest movement limitations or pain points that require conservative exercise selection and progression.",
      flags: moderateFlags,
      restricted: false
    };
  }

  return {
    riskLevel: "LOW",
    summary: "No major risk signals were detected from the onboarding answers.",
    flags: [],
    restricted: false
  };
}

export function buildContraindicationTags(input: SurveyInput): string[] {
  const text = [input.healthHistory, input.injuries, input.limitations].join(" ").toLowerCase();
  const tags: string[] = [];

  if (text.includes("knee")) tags.push("acute-knee-pain");
  if (text.includes("shoulder")) tags.push("acute-shoulder-pain");
  if (text.includes("back")) tags.push("severe-low-back-pain", "acute-low-back-pain");
  if (text.includes("hamstring")) tags.push("acute-hamstring-strain");
  if (text.includes("pregnan")) tags.push("pregnancy-late-stage");
  if (text.includes("neck")) tags.push("neck-pain");

  return [...new Set(tags)];
}
