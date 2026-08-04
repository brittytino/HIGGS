/**
 * HIGGS Certificate Ontology Map — v1
 *
 * Maps known certification names/patterns to HIGGS competency nodes
 * with base confidence weights (§2.4, §3 of Project.md).
 *
 * Each entry defines:
 *   - patterns: regex/keyword patterns to match against extracted cert name
 *   - competencies: which HIGGS competencies this cert contributes to
 *   - baseConfidence: how strongly a verified cert contributes (0-1)
 *   - skills: explicit skill nodes to create in the graph
 *   - verificationHint: optional URL pattern for issuer verification
 */

export interface CertOntologyEntry {
  patterns: RegExp[];
  competencies: Array<{
    name: string;
    weight: number; // contribution weight within this competency
  }>;
  skills: Array<{
    skillName: string;
    ontologyRef: string;
    category: string;
    demonstratedConfidence: number;
  }>;
  baseConfidence: number; // 0.7 = verifiable, 0.5 = unverifiable default
  verificationHint?: string;
}

export const CERT_ONTOLOGY_MAP: CertOntologyEntry[] = [
  // ─── Cloud & Infrastructure ───────────────────────────────────────────────
  {
    patterns: [/aws.*(solutions architect|saa|sap)/i, /amazon web services.*architect/i],
    competencies: [
      { name: "Systems_Thinking", weight: 0.35 },
      { name: "Technical_Depth", weight: 0.40 },
      { name: "Execution_Capability", weight: 0.25 },
    ],
    skills: [
      { skillName: "AWS Cloud Architecture", ontologyRef: "skill:cloud:aws_architect", category: "Technical_Depth", demonstratedConfidence: 0.85 },
      { skillName: "Systems Design", ontologyRef: "skill:systems:design", category: "Systems_Thinking", demonstratedConfidence: 0.80 },
      { skillName: "Infrastructure as Code", ontologyRef: "skill:devops:iac", category: "Technical_Depth", demonstratedConfidence: 0.70 },
    ],
    baseConfidence: 0.85,
    verificationHint: "https://aws.amazon.com/certification/verification",
  },
  {
    patterns: [/aws.*(developer|dva|cloud practitioner|clf)/i],
    competencies: [
      { name: "Technical_Depth", weight: 0.60 },
      { name: "Execution_Capability", weight: 0.40 },
    ],
    skills: [
      { skillName: "AWS Services", ontologyRef: "skill:cloud:aws_services", category: "Technical_Depth", demonstratedConfidence: 0.75 },
      { skillName: "Cloud Development", ontologyRef: "skill:cloud:development", category: "Technical_Depth", demonstratedConfidence: 0.70 },
    ],
    baseConfidence: 0.80,
    verificationHint: "https://aws.amazon.com/certification/verification",
  },
  {
    patterns: [/google cloud|gcp.*(professional|associate|engineer)/i],
    competencies: [
      { name: "Technical_Depth", weight: 0.45 },
      { name: "Systems_Thinking", weight: 0.35 },
      { name: "Execution_Capability", weight: 0.20 },
    ],
    skills: [
      { skillName: "Google Cloud Platform", ontologyRef: "skill:cloud:gcp", category: "Technical_Depth", demonstratedConfidence: 0.82 },
      { skillName: "Cloud Architecture", ontologyRef: "skill:cloud:architecture", category: "Systems_Thinking", demonstratedConfidence: 0.75 },
    ],
    baseConfidence: 0.83,
    verificationHint: "https://cloud.google.com/certification",
  },
  {
    patterns: [/microsoft azure|az-\d{3}|azure (developer|administrator|architect|devops)/i],
    competencies: [
      { name: "Technical_Depth", weight: 0.45 },
      { name: "Systems_Thinking", weight: 0.35 },
      { name: "Execution_Capability", weight: 0.20 },
    ],
    skills: [
      { skillName: "Microsoft Azure", ontologyRef: "skill:cloud:azure", category: "Technical_Depth", demonstratedConfidence: 0.82 },
      { skillName: "Azure DevOps", ontologyRef: "skill:devops:azure", category: "Execution_Capability", demonstratedConfidence: 0.72 },
    ],
    baseConfidence: 0.83,
    verificationHint: "https://learn.microsoft.com/en-us/certifications",
  },
  // ─── Data & ML ────────────────────────────────────────────────────────────
  {
    patterns: [/tensorflow.*developer|google.*machine learning/i],
    competencies: [
      { name: "Technical_Depth", weight: 0.50 },
      { name: "Problem_Solving", weight: 0.30 },
      { name: "Learning_Adaptability", weight: 0.20 },
    ],
    skills: [
      { skillName: "Machine Learning", ontologyRef: "skill:ml:fundamentals", category: "Technical_Depth", demonstratedConfidence: 0.80 },
      { skillName: "TensorFlow", ontologyRef: "skill:ml:tensorflow", category: "Technical_Depth", demonstratedConfidence: 0.85 },
      { skillName: "Deep Learning", ontologyRef: "skill:ml:deep_learning", category: "Problem_Solving", demonstratedConfidence: 0.75 },
    ],
    baseConfidence: 0.82,
  },
  {
    patterns: [/coursera.*(machine learning|deep learning|data science|nlp)/i, /andrew ng/i],
    competencies: [
      { name: "Technical_Depth", weight: 0.50 },
      { name: "Problem_Solving", weight: 0.30 },
      { name: "Learning_Adaptability", weight: 0.20 },
    ],
    skills: [
      { skillName: "Machine Learning", ontologyRef: "skill:ml:fundamentals", category: "Technical_Depth", demonstratedConfidence: 0.70 },
      { skillName: "Data Science", ontologyRef: "skill:data:science", category: "Problem_Solving", demonstratedConfidence: 0.68 },
    ],
    baseConfidence: 0.72,
  },
  // ─── DevOps & SRE ─────────────────────────────────────────────────────────
  {
    patterns: [/kubernetes|cka|ckad|cks/i, /certified kubernetes/i],
    competencies: [
      { name: "Systems_Thinking", weight: 0.40 },
      { name: "Technical_Depth", weight: 0.40 },
      { name: "Execution_Capability", weight: 0.20 },
    ],
    skills: [
      { skillName: "Kubernetes", ontologyRef: "skill:devops:kubernetes", category: "Technical_Depth", demonstratedConfidence: 0.88 },
      { skillName: "Container Orchestration", ontologyRef: "skill:devops:containers", category: "Systems_Thinking", demonstratedConfidence: 0.83 },
    ],
    baseConfidence: 0.87,
  },
  {
    patterns: [/hashicorp.*(terraform|vault|consul)/i],
    competencies: [
      { name: "Technical_Depth", weight: 0.50 },
      { name: "Execution_Capability", weight: 0.30 },
      { name: "Systems_Thinking", weight: 0.20 },
    ],
    skills: [
      { skillName: "Terraform", ontologyRef: "skill:devops:terraform", category: "Technical_Depth", demonstratedConfidence: 0.83 },
      { skillName: "Infrastructure as Code", ontologyRef: "skill:devops:iac", category: "Execution_Capability", demonstratedConfidence: 0.80 },
    ],
    baseConfidence: 0.82,
  },
  // ─── Software Engineering ─────────────────────────────────────────────────
  {
    patterns: [/oracle.*java|java (se|ee|developer|programmer)/i],
    competencies: [
      { name: "Technical_Depth", weight: 0.65 },
      { name: "Problem_Solving", weight: 0.35 },
    ],
    skills: [
      { skillName: "Java", ontologyRef: "skill:language:java", category: "Technical_Depth", demonstratedConfidence: 0.82 },
      { skillName: "Object-Oriented Design", ontologyRef: "skill:engineering:oop", category: "Technical_Depth", demonstratedConfidence: 0.78 },
    ],
    baseConfidence: 0.80,
  },
  // ─── Product & Management ─────────────────────────────────────────────────
  {
    patterns: [/pmp|project management professional/i],
    competencies: [
      { name: "Leadership_Collaboration", weight: 0.40 },
      { name: "Execution_Capability", weight: 0.35 },
      { name: "Business_Thinking", weight: 0.25 },
    ],
    skills: [
      { skillName: "Project Management", ontologyRef: "skill:management:project", category: "Execution_Capability", demonstratedConfidence: 0.85 },
      { skillName: "Stakeholder Management", ontologyRef: "skill:leadership:stakeholders", category: "Leadership_Collaboration", demonstratedConfidence: 0.80 },
    ],
    baseConfidence: 0.82,
  },
  {
    patterns: [/scrum master|csm|psm|safe agile/i],
    competencies: [
      { name: "Leadership_Collaboration", weight: 0.45 },
      { name: "Execution_Capability", weight: 0.35 },
      { name: "Communication", weight: 0.20 },
    ],
    skills: [
      { skillName: "Scrum", ontologyRef: "skill:agile:scrum", category: "Execution_Capability", demonstratedConfidence: 0.82 },
      { skillName: "Agile Facilitation", ontologyRef: "skill:leadership:facilitation", category: "Leadership_Collaboration", demonstratedConfidence: 0.78 },
    ],
    baseConfidence: 0.78,
  },
  // ─── Security ─────────────────────────────────────────────────────────────
  {
    patterns: [/cissp|certified information systems security/i],
    competencies: [
      { name: "Technical_Depth", weight: 0.40 },
      { name: "Systems_Thinking", weight: 0.35 },
      { name: "Business_Thinking", weight: 0.25 },
    ],
    skills: [
      { skillName: "Information Security", ontologyRef: "skill:security:infosec", category: "Technical_Depth", demonstratedConfidence: 0.88 },
      { skillName: "Risk Management", ontologyRef: "skill:security:risk", category: "Business_Thinking", demonstratedConfidence: 0.80 },
    ],
    baseConfidence: 0.87,
  },
  {
    patterns: [/comptia.*(security\+|network\+|a\+|cysa|pentest)/i],
    competencies: [
      { name: "Technical_Depth", weight: 0.55 },
      { name: "Systems_Thinking", weight: 0.45 },
    ],
    skills: [
      { skillName: "Cybersecurity", ontologyRef: "skill:security:cybersecurity", category: "Technical_Depth", demonstratedConfidence: 0.75 },
    ],
    baseConfidence: 0.74,
  },
];

/**
 * Match a certificate name against the ontology map.
 * Returns the best matching entry, or null if no match found.
 */
export function matchCertToOntology(certName: string): CertOntologyEntry | null {
  for (const entry of CERT_ONTOLOGY_MAP) {
    if (entry.patterns.some((p) => p.test(certName))) {
      return entry;
    }
  }
  return null;
}

/**
 * Build skill nodes from a cert ontology match.
 * Scales confidence by a verifiability factor (verified certs get full confidence,
 * unverifiable ones are scaled down by 30% — §2.4, §9).
 */
export function buildCertSkills(
  entry: CertOntologyEntry,
  verified: boolean
): typeof entry.skills {
  const verificationScale = verified ? 1.0 : 0.7;
  return entry.skills.map((s) => ({
    ...s,
    demonstratedConfidence: Math.round(s.demonstratedConfidence * verificationScale * 100) / 100,
  }));
}
