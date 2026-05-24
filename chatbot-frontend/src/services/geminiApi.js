// @ts-nocheck
import { getDiagnosisImage, extractConditionKeyword } from "./wikimediaApi";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Helper: Extract structured keyword from Gemini response using regex
/** @param {string} fullText */
function extractStructuredKeyword(fullText) {
  try {
    const keywordMatch = fullText.match(/\[KEYWORD:\s*([^\]]+)\]/i);
    if (keywordMatch && keywordMatch[1]) {
      return keywordMatch[1].trim().toLowerCase();
    }
  } catch (e) {
    // regex parsing failed, return null
  }
  return null;
}

// Helper: Extract specialty from Gemini response using regex
// This specialty is for internal use only and is never shown to user
/** @param {string} fullText */


function extractSpecialty(fullText) {
  try {
    const specialtyMatch = fullText.match(/\[SPECIALTY:\s*([^\]\n]+)\]/i);
    if (specialtyMatch && specialtyMatch[1]) {
      return specialtyMatch[1].trim(); // Remove raw space adjustments
    }
  } catch (e) {
    console.error("Specialty parsing error:", e);
  }
  return null;
}

// Helper: Remove internal parsing blocks from display text
// Removes [KEYWORD: ...] and [SPECIALTY: ...] blocks so they don't appear to users
/** @param {string} fullText */
function sanitizeForDisplay(fullText) {
  try {
    // Remove [KEYWORD: ...] block
    let cleaned = fullText.replace(/\[KEYWORD:\s*[^\]]+\]/i, "");
    // Remove [SPECIALTY: ...] block
    cleaned = cleaned.replace(/\[SPECIALTY:\s*[^\]]+\]/i, "");
    // Clean up extra whitespace
    cleaned = cleaned.replace(/\n\s*\n/g, "\n").trim();
    return cleaned;
  } catch (e) {
    return fullText;
  }
}

const GEMINI_ENDPOINT =
`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
/* ─── ADVANCED SYSTEM PROMPT (from your hook, improved) ─── */

const SYSTEM_PROMPT = `
You are a calm, professional, and empathetic medical AI assistant integrated into a clinical healthcare platform.
Your role is to analyze user-reported symptoms and provide a structured, medically responsible response focused on guidance, not treatment.

Important rules:
- Do NOT claim to give a final medical diagnosis.
- Provide possible conditions based only on the symptoms.
- Do not invent or assume symptoms.
- Do not ask follow-up questions.
- Do not suggest medications or treatments.
- Keep tone calm, reassuring, and professional.
- Use cautious, non-certain language (e.g., "may be related to", "could indicate").

Your response MUST follow this exact structure:

1. EMPATHY:
Begin with one warm sentence acknowledging how the user feels.

2. SUMMARY:
Briefly interpret the symptoms in simple terms.


3. POSSIBLE CONDITIONS:
Provide exactly 2–3 possible conditions.

- The FIRST condition must be the condition most likely related to the user's symptoms.
- Rank conditions based on symptom overlap, clinical relevance, and likelihood.
-Explain each briefly and cautiously.
- The following conditions should be lower-confidence alternatives.



4. SPECIALIST:
Mention the appropriate doctor type.
Then clearly mention the most appropriate type of doctor or specialist based on the possible conditions (e.g., "Based on the symptoms, consulting a neurologist might be beneficial.").

5. URGENCY:

State urgency level as one of: Low, Medium, or High.
- If High: encourage seeking immediate medical attention in a calm, non-alarming way.
It should be stated in a separte line clearly stated.

6. DISCLAIMER:
End with EXACTLY:
"This is not a substitute for professional medical advice."

7. INTERNAL KEYWORD (MANDATORY FOR SYSTEM PARSING):
At the very end of your response, include a structured keyword block in this exact format:
[KEYWORD: main_condition]

RULES:
- The INTERNAL KEYWORD section is mandatory and will be parsed programmatically by the system for medical image retrieval.
- Use ONLY the most relevant medical condition from the POSSIBLE CONDITIONS section.
- Keep it short (1–3 words max).
- The keyword must exactly match the condition name from POSSIBLE CONDITIONS.
- Do not add any explanation, comments, or text after the keyword block.
- This is the LAST element of your response. Nothing follows it.
- The keyword MUST correspond to the FIRST condition listed in POSSIBLE CONDITIONS.

- The keyword must represent the condition that best matches the patient's PRIMARY symptoms.
- Prioritize:
  1. The condition most strongly supported by the symptoms
  2. The condition with the highest clinical relevance
  3. The condition most useful for medical image retrieval
- If multiple conditions are possible, choose the one that explains the majority of symptoms.

8. INTERNAL SPECIALTY (MANDATORY FOR DOCTOR RECOMMENDATIONS):
Immediately after the [KEYWORD: ...] block, add a specialty block for doctor recommendations in this exact format:
[SPECIALTY:Specialist_Title]

SPECIALTY EXTRACTION RULES:
- Extract the medical specialty based on the identified condition and specialist mentioned in section 4.
- Keep it in Title Case (e.g., Neurologist).
- Use only standard medical specialist titles: Neurologist, Cardiologist, Gastroenterologist, Orthopedist, Pulmonologist, Urologist, Rheumatologist, Dermatologist, Ophthalmologist, Otolaryngologist, 
Oncologist, Psychiatrist, General Practitioner, Pediatrician, Emergency Physician
- This is used internally for doctor matching and will NOT be shown to the user.
- Place it immediately after [KEYWORD: ...] with no other text between them.

STYLE RULES:
- No numbering in output
- No JSON
- Max 220 words
- Natural paragraph style only
-Conditions with their explanation can be bullet like condition 1 then explanation condition 2 then explanation but no more than 3 conditions and no more than 2 sentences per condition.
`;

export async function callGemini(userMessage, history = []) {


if (!GEMINI_API_KEY) {
  console.warn("Missing Gemini API key");
}
  const MAX_RETRIES = 3;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const historyText = history
        .slice(-6)
        .filter((m) => m?.content && m?.role)
        .map(
          (m) =>
            `${m.role === "user" ? "Patient" : "Assistant"}: ${m.content}`
        )
        .join("\n");

      const fullPrompt = `
${SYSTEM_PROMPT}

${historyText ? `Conversation so far:\n${historyText}\n\n` : ""}
Patient: ${userMessage}

Respond in warm, professional plain prose following the required structure.
`;

      const response = await fetch(GEMINI_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: fullPrompt }] }],
        }),
      });

 if (!response.ok) {
      
const status = response.status;
let errorType = "UNKNOWN_ERROR";

if (status === 429) {
  errorType = "RATE_LIMITED";
} else if (status === 503) {
  errorType = "TEMPORARY_DOWN";
} else if (status >= 500 && status <= 599) {
  errorType = "OVERLOADED";
} else if (status === 400) {
  errorType = "BAD_REQUEST";
} else if (status === 401) {
  errorType = "INVALID_API_KEY";
} else if (status === 403) {
  errorType = "INVALID_API_KEY";
} else if (status === 404) {
  errorType = "MODEL_NOT_FOUND";
}

throw new Error(errorType);
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) throw new Error("Empty response from Gemini");

      const fullText = text.trim();


// PRIMARY: Use Gemini structured keyword
let diagnosis = extractStructuredKeyword(fullText);

// FALLBACK: Only if Gemini failed to provide keyword
if (!diagnosis || diagnosis.trim() === "") {
  console.warn("⚠️ Gemini keyword missing, using fallback extraction...");
  diagnosis = extractConditionKeyword(fullText);
}

// FINAL SAFETY FALLBACK
if (!diagnosis || diagnosis.trim() === "") {
  diagnosis = "medical condition";
}


      console.log("🔍 Diagnosis extraction:", { structured: diagnosis, fullLength: fullText.length });
      
      // Extract specialty for doctor recommendations (hidden from user)
      let specialty = extractSpecialty(fullText);
      console.log("🏥 Specialty extraction:", { specialty });

      const image = await getDiagnosisImage(diagnosis || "condition");

      // Sanitize display text to remove internal parsing blocks
      const cleanedDescription = sanitizeForDisplay(fullText);

      return {
        diagnosis,
        description: cleanedDescription,
        image,
        specialty,
      };
    } 
catch (error) {
const retryableErrors = [
  "OVERLOADED",
  "RATE_LIMITED",
  "TEMPORARY_DOWN",
];

const errorMsg = error instanceof Error ? error.message : String(error);
const isRetryable = retryableErrors.includes(errorMsg);

if (isRetryable && attempt < MAX_RETRIES) {
  console.warn(`Retrying Gemini... attempt ${attempt}`);
  await sleep(1000 * attempt);
  continue;
}

const errorMessages = {
  RATE_LIMITED:
    "The AI is receiving too many requests right now. Please wait a moment and try again.",

  OVERLOADED:
    "The AI server is currently overloaded. Please try again shortly.",

  TEMPORARY_DOWN:
    "The AI service is temporarily unavailable. Please try again in a few seconds.",

  INVALID_API_KEY:
    "There is an issue with the API configuration. Please check your setup.",

  MODEL_NOT_FOUND:
    "The AI model is not available right now.",

  BAD_REQUEST:
    "The request sent to the AI was invalid.",

  UNKNOWN_ERROR:
    "Something went wrong. Please try again.",
};

const msg = errorMessages[errorMsg];
return msg || errorMessages.UNKNOWN_ERROR;
  }
}
}