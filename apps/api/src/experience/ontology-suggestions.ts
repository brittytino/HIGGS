/**
 * HIGGS Competency Ontology Suggestion Engine (§2.5)
 *
 * Maps role titles and description keywords → suggested HIGGS skill/competency nodes
 * for the interactive experience timeline builder. Returns ranked suggestions
 * that the user can confirm, edit, or reject (human-in-the-loop graph construction).
 */

export interface OntologySuggestion {
  skillName: string;
  ontologyRef: string;
  category: string;
  suggestedConfidence: number; // estimated initial confidence for this skill
  rationale: string;           // why it was suggested (shown to user)
}

// Role title → competency/skill mapping
const ROLE_SKILL_MAP: Array<{
  patterns: RegExp[];
  suggestions: OntologySuggestion[];
}> = [
  {
    patterns: [/software engineer|developer|programmer|swe|sde/i],
    suggestions: [
      { skillName: "Software Design", ontologyRef: "skill:engineering:software_design", category: "Technical_Depth", suggestedConfidence: 0.55, rationale: "Common for software engineering roles" },
      { skillName: "Code Review", ontologyRef: "skill:execution:code_review", category: "Execution_Capability", suggestedConfidence: 0.50, rationale: "Core practice in software teams" },
      { skillName: "Problem Solving", ontologyRef: "skill:problem_solving:debugging", category: "Problem_Solving", suggestedConfidence: 0.55, rationale: "Central to software engineering work" },
      { skillName: "Version Control", ontologyRef: "skill:technical:git", category: "Technical_Depth", suggestedConfidence: 0.60, rationale: "Standard for all software engineers" },
    ],
  },
  {
    patterns: [/data scientist|data analyst|ml engineer|machine learning/i],
    suggestions: [
      { skillName: "Statistical Analysis", ontologyRef: "skill:data:statistics", category: "Technical_Depth", suggestedConfidence: 0.58, rationale: "Core for data science roles" },
      { skillName: "Data Visualization", ontologyRef: "skill:data:visualization", category: "Communication", suggestedConfidence: 0.52, rationale: "Common output of data work" },
      { skillName: "Machine Learning", ontologyRef: "skill:ml:fundamentals", category: "Technical_Depth", suggestedConfidence: 0.50, rationale: "Typical for ML/data science positions" },
      { skillName: "Insight Communication", ontologyRef: "skill:communication:data_insights", category: "Business_Thinking", suggestedConfidence: 0.48, rationale: "Data scientists often present findings to stakeholders" },
    ],
  },
  {
    patterns: [/product manager|product owner|pm\b/i],
    suggestions: [
      { skillName: "Product Strategy", ontologyRef: "skill:product:strategy", category: "Business_Thinking", suggestedConfidence: 0.58, rationale: "Core responsibility for PMs" },
      { skillName: "Stakeholder Management", ontologyRef: "skill:leadership:stakeholders", category: "Leadership_Collaboration", suggestedConfidence: 0.55, rationale: "PMs coordinate across many teams" },
      { skillName: "Requirements Gathering", ontologyRef: "skill:product:requirements", category: "Communication", suggestedConfidence: 0.55, rationale: "Fundamental PM skill" },
      { skillName: "Roadmap Planning", ontologyRef: "skill:execution:roadmap", category: "Execution_Capability", suggestedConfidence: 0.52, rationale: "PMs own product roadmaps" },
    ],
  },
  {
    patterns: [/devops|site reliability|sre|platform engineer|cloud engineer/i],
    suggestions: [
      { skillName: "CI/CD Pipelines", ontologyRef: "skill:devops:cicd", category: "Execution_Capability", suggestedConfidence: 0.60, rationale: "Core DevOps practice" },
      { skillName: "Infrastructure as Code", ontologyRef: "skill:devops:iac", category: "Technical_Depth", suggestedConfidence: 0.55, rationale: "Standard for platform engineering" },
      { skillName: "Monitoring & Observability", ontologyRef: "skill:devops:monitoring", category: "Systems_Thinking", suggestedConfidence: 0.55, rationale: "Critical for SRE/DevOps roles" },
      { skillName: "Incident Management", ontologyRef: "skill:execution:incidents", category: "Execution_Capability", suggestedConfidence: 0.50, rationale: "Typical responsibility for SRE roles" },
    ],
  },
  {
    patterns: [/ux|ui|designer|user experience|product design/i],
    suggestions: [
      { skillName: "User Research", ontologyRef: "skill:design:user_research", category: "Problem_Solving", suggestedConfidence: 0.55, rationale: "Core for UX roles" },
      { skillName: "Prototyping", ontologyRef: "skill:design:prototyping", category: "Execution_Capability", suggestedConfidence: 0.58, rationale: "Standard UX/UI practice" },
      { skillName: "Design Systems", ontologyRef: "skill:design:systems", category: "Systems_Thinking", suggestedConfidence: 0.50, rationale: "Common in product design roles" },
      { skillName: "Usability Testing", ontologyRef: "skill:design:usability", category: "Communication", suggestedConfidence: 0.52, rationale: "Central to UX practice" },
    ],
  },
  {
    patterns: [/manager|lead|head of|director|vp|chief/i],
    suggestions: [
      { skillName: "Team Leadership", ontologyRef: "skill:leadership:team", category: "Leadership_Collaboration", suggestedConfidence: 0.62, rationale: "Core for management roles" },
      { skillName: "Strategic Planning", ontologyRef: "skill:business:strategy", category: "Business_Thinking", suggestedConfidence: 0.58, rationale: "Expected at leadership level" },
      { skillName: "People Management", ontologyRef: "skill:leadership:people", category: "Leadership_Collaboration", suggestedConfidence: 0.60, rationale: "Direct management responsibility" },
      { skillName: "Executive Communication", ontologyRef: "skill:communication:executive", category: "Communication", suggestedConfidence: 0.55, rationale: "Leaders communicate at all levels" },
    ],
  },
  {
    patterns: [/intern|trainee|junior|associate/i],
    suggestions: [
      { skillName: "Learning & Adaptability", ontologyRef: "skill:learning:adaptability", category: "Learning_Adaptability", suggestedConfidence: 0.55, rationale: "Early career professionals learn rapidly" },
      { skillName: "Team Collaboration", ontologyRef: "skill:leadership:collaboration", category: "Leadership_Collaboration", suggestedConfidence: 0.50, rationale: "Important at all levels, especially early career" },
    ],
  },
];

// Keyword patterns from job description → additional suggestions
const DESCRIPTION_KEYWORD_MAP: Array<{
  keywords: RegExp;
  suggestions: OntologySuggestion[];
}> = [
  {
    keywords: /microservice|distributed system|architecture/i,
    suggestions: [
      { skillName: "Distributed Systems", ontologyRef: "skill:systems:distributed", category: "Systems_Thinking", suggestedConfidence: 0.55, rationale: "Mentioned in your description" },
    ],
  },
  {
    keywords: /agile|scrum|sprint|kanban/i,
    suggestions: [
      { skillName: "Agile Methodology", ontologyRef: "skill:agile:methodology", category: "Execution_Capability", suggestedConfidence: 0.55, rationale: "Mentioned in your description" },
    ],
  },
  {
    keywords: /customer|client|stakeholder|presentation/i,
    suggestions: [
      { skillName: "Client Communication", ontologyRef: "skill:communication:client", category: "Communication", suggestedConfidence: 0.52, rationale: "Client-facing work implied" },
    ],
  },
  {
    keywords: /mentor|coach|train|onboard/i,
    suggestions: [
      { skillName: "Mentoring", ontologyRef: "skill:leadership:mentoring", category: "Leadership_Collaboration", suggestedConfidence: 0.55, rationale: "Mentorship activity detected" },
    ],
  },
  {
    keywords: /api|rest|graphql|integration/i,
    suggestions: [
      { skillName: "API Design", ontologyRef: "skill:engineering:api_design", category: "Technical_Depth", suggestedConfidence: 0.55, rationale: "API work mentioned" },
    ],
  },
  {
    keywords: /data|analytics|sql|database/i,
    suggestions: [
      { skillName: "Data Analysis", ontologyRef: "skill:data:analysis", category: "Problem_Solving", suggestedConfidence: 0.52, rationale: "Data work mentioned" },
    ],
  },
  {
    keywords: /deploy|ci\/cd|pipeline|docker|kubernetes/i,
    suggestions: [
      { skillName: "CI/CD Pipelines", ontologyRef: "skill:devops:cicd", category: "Execution_Capability", suggestedConfidence: 0.55, rationale: "Deployment/pipeline work mentioned" },
    ],
  },
];

/**
 * Generate ontology suggestions for the interactive experience timeline builder.
 * Combines role-title matching + description keyword extraction.
 */
export function generateOntologySuggestions(
  role: string,
  description?: string
): OntologySuggestion[] {
  const seen = new Set<string>();
  const suggestions: OntologySuggestion[] = [];

  // 1. Role-title based suggestions
  for (const entry of ROLE_SKILL_MAP) {
    if (entry.patterns.some((p) => p.test(role))) {
      for (const s of entry.suggestions) {
        if (!seen.has(s.ontologyRef)) {
          seen.add(s.ontologyRef);
          suggestions.push(s);
        }
      }
    }
  }

  // 2. Description keyword based suggestions
  if (description) {
    for (const entry of DESCRIPTION_KEYWORD_MAP) {
      if (entry.keywords.test(description)) {
        for (const s of entry.suggestions) {
          if (!seen.has(s.ontologyRef)) {
            seen.add(s.ontologyRef);
            suggestions.push(s);
          }
        }
      }
    }
  }

  // Sort by suggestedConfidence descending
  return suggestions.sort((a, b) => b.suggestedConfidence - a.suggestedConfidence);
}
