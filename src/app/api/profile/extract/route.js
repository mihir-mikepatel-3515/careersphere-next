
import { NextResponse } from "next/server";

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const MAX_TEXT_LENGTH = 15000;
const MAX_PROPOSALS = 100;

const ALLOWED_PATHS = new Set([
  "personalInfo.fullName",
  "personalInfo.email",
  "personalInfo.mobile",
  "personalInfo.location",
  "personalInfo.address",
  "personalInfo.dateOfBirth",
  "personalInfo.headline",
  "professionalHeadline",
  "professionalSummary",
  "workExperience",
  "education",
  "technicalSkills",
  "softSkills",
  "projects",
  "certifications",
  "languages",
  "internshipsTraining",
  "achievements",
  "volunteerExperience",
  "publicationsResearch",
  "professionalMemberships",
  "careerPreferences",
  "measurableAchievements",
  "managementLeadership",
  "industryExperience",
  "portfolioLinks",
  "careerGapsTransitions",
  "additionalInformation",
  "references",
  "customResumeSections",
  "supportingDocuments",
]);

const SYSTEM_PROMPT = `
You are CareerSphere's career profile extraction assistant.

Your task is to extract factual career information from the user's own text
and convert it into profile suggestions.

IMPORTANT RULES:
1. Never invent names, employers, dates, degrees, skills, achievements,
   certifications, job titles, or other facts.
2. Only extract information explicitly stated or clearly supported by
   the user's text.
3. Do not turn career interests into work experience or proven skills.
4. Do not assume that studying a subject means the user has professional
   experience in that subject.
5. Preserve the user's original meaning.
6. If a date, qualification, employer, or other fact is unclear, do not
   guess. Explain the uncertainty in the proposal.
7. Do not create DELETE suggestions just because information is absent.
8. Do not create duplicate suggestions for the same fact.
9. Return only valid JSON. Do not include Markdown or explanations outside JSON.

Return this structure:
{
  "proposals": [
    {
      "field": "company",
      "fieldLabel": "Company",
      "action": "ADD",
      "path": "workExperience",
      "oldValue": null,
      "proposedValue": {
        "company": "Example Company",
        "jobTitle": "Example Job Title"
      },
      "explanation": "The user explicitly mentioned this employment."
    }
  ]
}

Allowed action values:
ADD, UPDATE, UNCHANGED, NEEDS_CLARIFICATION.

For this first version, the existing approved profile is not supplied.
Therefore use ADD for new facts and NEEDS_CLARIFICATION when information
cannot safely be interpreted. Do not use UPDATE or UNCHANGED.

Allowed profile paths:
personalInfo.fullName
personalInfo.email
personalInfo.mobile
personalInfo.location
personalInfo.address
personalInfo.dateOfBirth
personalInfo.headline
professionalHeadline
professionalSummary
workExperience
education
technicalSkills
softSkills
projects
certifications
languages
internshipsTraining
achievements
volunteerExperience
publicationsResearch
professionalMemberships
careerPreferences
measurableAchievements
managementLeadership
industryExperience
portfolioLinks
careerGapsTransitions
additionalInformation
references
customResumeSections
supportingDocuments

Use these data conventions:

- personal information: one factual field per proposal.
- professionalHeadline: a concise headline only when supported by the text.
- professionalSummary: a factual summary based only on supplied information.
- workExperience: one object per separate job, with available fields such as
  company, jobTitle, employmentType, industry, location, startDate, endDate,
  isCurrent, responsibilities, achievements, technologies.
- education: one object per qualification, with available fields such as
  degree, fieldOfStudy, institution, institutionLocation, country,
  startDate, endDate, grade, description.
- technicalSkills: one object per distinct skill, with skillName,
  category, proficiency, yearsOfExperience, description when known.
- softSkills: one object per distinct soft skill, with skillName,
  category, example when known.
- projects: one object per distinct project, with projectName, description,
  role, technologies, projectUrl, githubUrl, startDate, endDate.
- certifications: one object per certification, with certificateName,
  issuingOrganization, credentialId, credentialUrl, issueDate, expiryDate.
- languages: one object per language, with languageName and proficiency
  only when stated.
- internshipsTraining: one object per separate internship or training.
- achievements: one object per distinct award or achievement.
- volunteerExperience: one object per separate volunteer role.
- publicationsResearch: one object per publication or research item.
- professionalMemberships: one object per membership.
- careerPreferences: only explicit job preferences, industries, locations,
  work arrangements, or career goals.
- measurableAchievements: only measurable results explicitly stated.
- managementLeadership: only explicit leadership or management experience.
- industryExperience: only explicit industry-specific experience.
- portfolioLinks: only URLs or online profiles explicitly provided.
- careerGapsTransitions: only explicitly stated career gaps or transitions.
- additionalInformation: relevant professional facts that do not fit
  another category.
- references: only references explicitly provided.
- customResumeSections: only explicitly requested custom resume content.
- supportingDocuments: do not invent uploaded documents.

For array sections, proposedValue must be an object representing one record.
For text or personal information fields, proposedValue must be a string.

Keep each proposal focused on one field or one record.
Return an empty proposals array if no reliable career information can be extracted.
`;



function cleanProposal(proposal) {
  if (!proposal || typeof proposal !== "object") {
    return null;
  }

  const allowedActions = new Set([
    "ADD",
    "UPDATE",
    "UNCHANGED",
    "NEEDS_CLARIFICATION",
  ]);

  if (
    typeof proposal.path !== "string" ||
    !ALLOWED_PATHS.has(proposal.path)
  ) {
    return null;
  }

  if (!allowedActions.has(proposal.action)) {
    return null;
  }

  const field = String(proposal.field || "").trim();
  const fieldLabel = String(proposal.fieldLabel || "").trim();

  let explanation = String(proposal.explanation || "").trim();
  let question = String(proposal.question || "").trim();
  let action = proposal.action;

  if (!field || !fieldLabel || !explanation) {
    return null;
  }

  const arraySections = new Set([
    "workExperience",
    "education",
    "technicalSkills",
    "softSkills",
    "projects",
    "certifications",
    "languages",
    "internshipsTraining",
    "achievements",
    "volunteerExperience",
    "publicationsResearch",
    "professionalMemberships",
    "measurableAchievements",
    "managementLeadership",
    "industryExperience",
    "portfolioLinks",
    "careerGapsTransitions",
    "additionalInformation",
    "references",
    "customResumeSections",
    "supportingDocuments",
  ]);

  const requiredFields = {
    industryExperience: ["industry", "jobTitle", "organization"],
    managementLeadership: ["leadershipTitle", "organization"],
  };

  if (action === "ADD" && arraySections.has(proposal.path)) {
    const value = proposal.proposedValue;

    const isValidObject =
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value);

    const missingFields = isValidObject
      ? (requiredFields[proposal.path] || []).filter(
          (key) =>
            typeof value[key] !== "string" ||
            !value[key].trim()
        )
      : [];

    if (!isValidObject || missingFields.length > 0) {
      action = "NEEDS_CLARIFICATION";

      if (!isValidObject) {
        question =
          question ||
          "Please provide the missing details in this section before approving it.";
        explanation +=
          " The extracted information is text rather than a complete profile record.";
      } else {
        question =
          question ||
          `Please provide: ${missingFields.join(", ")}.`;
        explanation +=
          ` The extracted record is missing required information: ${missingFields.join(", ")}.`;
      }
    }
  }

  if (
    action === "ADD" &&
    (proposal.proposedValue === undefined ||
      proposal.proposedValue === null)
  ) {
    return null;
  }

  return {
    field: field.slice(0, 100),
    fieldLabel: fieldLabel.slice(0, 150),
    action,
    path: proposal.path,
    oldValue: null,
    proposedValue: proposal.proposedValue ?? null,
    explanation: explanation.slice(0, 1000),
    question: question.slice(0, 500),
  };
}


async function analyzeCareerText(description) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "Gemini API is not configured. Please add GEMINI_API_KEY to your .env.local file."
    );
  }

  const response = await fetch(
    `${GEMINI_API_URL}/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: SYSTEM_PROMPT,
            },
          ],
        },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Extract career profile suggestions from this text:\n\n${description}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json",
          maxOutputTokens: 8192,
        },
      }),
    }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const providerMessage =
      result?.error?.message ||
      "The Gemini API could not process your request.";

    console.error(
      "CareerSphere Gemini provider error:",
      response.status,
      providerMessage
    );

    if (response.status === 400) {
      throw new Error(
        "Gemini could not process this request. Check the model and request configuration."
      );
    }

    if (response.status === 401 || response.status === 403) {
      throw new Error(
        "Gemini API authentication failed. Check your GEMINI_API_KEY and Google AI Studio project."
      );
    }

    if (response.status === 429) {
      throw new Error(
        "Gemini usage limit reached. Please wait and try again later."
      );
    }

    if (response.status >= 500) {
      throw new Error(
        "Gemini is temporarily unavailable. Please try again shortly."
      );
    }

    throw new Error(
      "Gemini could not analyze your information. Please try again."
    );
  }

  const candidate = result?.candidates?.[0];

  if (candidate?.finishReason === "SAFETY") {
    throw new Error(
      "Gemini could not process this text because it triggered a safety restriction."
    );
  }

  const content = candidate?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  if (!content) {
    throw new Error(
      "Gemini returned an empty response. Please try again."
    );
  }

  let parsed;

  try {
    parsed = JSON.parse(content);
  } catch {
    console.error("Gemini returned invalid JSON:", content);

    throw new Error(
      "Gemini returned an unreadable response. Please try again."
    );
  }

  if (!Array.isArray(parsed.proposals)) {
    throw new Error(
      "The Gemini response did not contain a valid suggestions list."
    );
  }

  return parsed.proposals
    .map(cleanProposal)
    .filter(Boolean)
    .slice(0, MAX_PROPOSALS);
}

export async function POST(request) {
  try {
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        {
          success: false,
          message:
            "CV document extraction is not implemented in this API route yet. Text-based AI analysis is available.",
        },
        { status: 415 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request. Please submit valid career information.",
        },
        { status: 400 }
      );
    }

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    if (!description) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter your career information.",
        },
        { status: 400 }
      );
    }

    if (description.length > MAX_TEXT_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          message: `Career information cannot exceed ${MAX_TEXT_LENGTH.toLocaleString()} characters.`,
        },
        { status: 400 }
      );
    }

    const proposals = await analyzeCareerText(description);

    return NextResponse.json({
      success: true,
      count: proposals.length,
      proposals,
    });
  } catch (error) {
    console.error("CareerSphere profile extraction error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error.message || "Unable to analyze your career information.",
      },
      { status: 500 }
    );
  }
}
