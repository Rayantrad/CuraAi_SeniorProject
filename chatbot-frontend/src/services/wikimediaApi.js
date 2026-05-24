// wikimediaApi
/**
 * Multi-provider medical image fetcher with intelligent fallback system
 * Priority Chain:
 * 1. Wikimedia Commons (anatomical diagrams, medical illustrations)
 * 2. Pixabay API (illustrations, medical visuals)
 * 3. Unsplash API (general medical imagery)
 * 4. Default placeholder SVG (fallback)
 */

// @ts-nocheck

// ============================================================================
// CONFIGURATION & CACHE
// ============================================================================

const API_CONFIG = {
  timeout: 8000,              // Request timeout in milliseconds
  maxRetries: 1,              // Retry count for failed requests
  minResultsPerQuery: 1,      // Minimum results required to continue
};

// API Keys from environment variables
const PIXABAY_API_KEY = import.meta.env.VITE_PIXABAY_API_KEY || '';
const UNSPLASH_ACCESS_KEY = import.meta.env.VITE_UNSPLASH_ACCESS_KEY || '';

// Simple in-memory cache for diagnosis -> image URL mapping
const imageCache = {};

// ============================================================================
// UTILITY: FETCH WITH TIMEOUT & RETRY
// ============================================================================

/**
 * Fetch URL with timeout protection
 * @param {string} url - URL to fetch
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<Response>}
 */
async function fetchWithTimeout(url, timeout = API_CONFIG.timeout) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

/**
 * Retry logic with exponential backoff
 * @param {string} url - URL to fetch
 * @param {number} retries - Number of retries
 * @returns {Promise<Response>}
 */
async function fetchWithRetry(url, retries = API_CONFIG.maxRetries) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchWithTimeout(url);
      if (response.ok) return response;
    } catch (error) {
      if (attempt === retries) throw error;
      // Exponential backoff: 100ms, 300ms, 900ms
      await new Promise(r => setTimeout(r, Math.pow(3, attempt) * 100));
    }
  }
}

// ============================================================================
// QUERY BUILDING & IMAGE FILTERING
// ============================================================================

/**
 * Build smart query based on medical condition
 * Analyzes keywords to generate targeted search queries
 * Prioritizes pain-related conditions and anatomical specificity
 */
const CONDITION_MAP = [
  // PAIN-RELATED (PRIORITY)
  { keywords: ["chest pain", "chest", "thoracic"], query: "chest pain anatomy heart lungs diagram" },
  { keywords: ["back pain", "lower back", "upper back", "spine"], query: "back spine pain anatomy diagram labeled" },
  { keywords: ["neck pain", "cervical"], query: "neck cervical spine pain anatomy diagram" },
  { keywords: ["shoulder pain"], query: "shoulder joint pain anatomy diagram" },
  { keywords: ["knee pain"], query: "knee joint pain anatomy diagram" },
  { keywords: ["ankle pain"], query: "ankle foot pain anatomy diagram" },
  { keywords: ["abdominal pain", "stomach pain", "belly", "abdomen"], query: "abdominal anatomy digestive system diagram" },
  { keywords: ["leg pain"], query: "leg muscle nerve pain anatomy diagram" },
  { keywords: ["arm pain"], query: "arm muscle nerve pain anatomy diagram" },
  { keywords: ["joint pain", "joints"], query: "joint anatomy arthritis diagram labeled" },
  { keywords: ["muscle pain", "myalgia"], query: "muscle anatomy pain diagram" },
  { keywords: ["foot pain"], query: "foot anatomy pain diagram" },
  { keywords: ["hand pain"], query: "hand anatomy pain diagram" },
  { keywords: ["elbow pain"], query: "elbow joint pain anatomy diagram" },
  { keywords: ["wrist pain"], query: "wrist anatomy pain diagram" },
  { keywords: ["hip pain"], query: "hip joint pain anatomy diagram" },

  // HEAD & BRAIN
  { keywords: ["migraine"], query: "migraine brain anatomy diagram labeled" },
  { keywords: ["tension headache", "headache"], query: "brain anatomy headache diagram labeled" },
  { keywords: ["vertigo", "dizziness"], query: "inner ear vestibular system anatomy diagram" },
  { keywords: ["concussion"], query: "brain concussion anatomy diagram labeled" },
  { keywords: ["stroke"], query: "brain stroke cerebral infarction diagram" },

  // EARS, NOSE, THROAT
  { keywords: ["sinusitis", "sinus"], query: "paranasal sinuses anatomy diagram labeled" },
  { keywords: ["tonsillitis", "tonsil"], query: "throat tonsils anatomy diagram" },
  { keywords: ["otitis", "ear infection"], query: "ear anatomy diagram labeled" },

  // HEART & CARDIOVASCULAR
  { keywords: ["heart attack", "myocardial"], query: "heart myocardial infarction anatomy diagram" },
  { keywords: ["angina"], query: "heart coronary arteries diagram labeled" },
  { keywords: ["hypertension"], query: "heart blood pressure system diagram" },
  { keywords: ["arrhythmia"], query: "heart electrical conduction system diagram" },

  // LUNGS & RESPIRATORY
  { keywords: ["pneumonia"], query: "lung infection pneumonia anatomy diagram" },
  { keywords: ["asthma"], query: "bronchial asthma lung anatomy diagram labeled" },
  { keywords: ["bronchitis"], query: "bronchi lungs infection diagram" },

  // DIGESTIVE
  { keywords: ["gastritis"], query: "stomach gastritis digestive system diagram" },
  { keywords: ["ulcer"], query: "stomach ulcer anatomy diagram labeled" },
  { keywords: ["appendicitis"], query: "appendix appendicitis anatomy diagram" },
  { keywords: ["liver"], query: "liver anatomy diagram labeled" },
  { keywords: ["pancreas"], query: "pancreas insulin digestive diagram" },

  // URINARY
  { keywords: ["kidney stone"], query: "kidney urinary system stones diagram" },
  { keywords: ["uti", "urinary tract infection"], query: "urinary bladder infection anatomy diagram" },

  // METABOLIC
  { keywords: ["diabetes"], query: "pancreas insulin diabetes anatomy diagram" },

  // NEUROLOGICAL
  { keywords: ["sciatica"], query: "sciatic nerve spine anatomy diagram" },
  { keywords: ["scoliosis"], query: "spine scoliosis anatomy diagram" },
  { keywords: ["arthritis"], query: "joint arthritis anatomy diagram" },

  // MENTAL HEALTH
  { keywords: ["anxiety"], query: "brain anxiety nervous system diagram" },
  { keywords: ["depression"], query: "brain neurotransmitter diagram labeled" },

  // SKIN
  { keywords: ["eczema"], query: "skin eczema anatomy diagram" },
];

/**
 * Generate optimized search query from medical condition text
 * Returns best query for finding relevant medical images
 */
function buildSmartQuery(text) {
  const lower = text.toLowerCase();

  // PRIORITY: Check for pain-related conditions (very specific)
  const painKeywords = ["pain", "ache", "hurt", "tender", "sore", "cramp"];
  const isPain = painKeywords.some(k => lower.includes(k));

  if (isPain) {
    const painLocations = {
      "chest": "chest pain anatomy heart lungs diagram",
      "back": "back spine pain anatomy diagram",
      "neck": "neck cervical spine anatomy diagram",
      "shoulder": "shoulder joint anatomy diagram",
      "knee": "knee joint anatomy diagram",
      "ankle": "ankle foot anatomy diagram",
      "abdominal": "abdominal digestive system anatomy diagram",
      "leg": "leg muscle anatomy diagram",
      "arm": "arm muscle anatomy diagram",
      "joint": "joint anatomy diagram",
      "muscle": "muscle anatomy diagram",
      "foot": "foot anatomy diagram",
      "hand": "hand anatomy diagram",
      "elbow": "elbow joint anatomy diagram",
      "wrist": "wrist anatomy diagram",
      "hip": "hip joint anatomy diagram",
      "head": "head brain anatomy diagram",
      "stomach": "stomach digestive anatomy diagram",
      "side": "rib cage side anatomy diagram",
    };

    for (const [location, query] of Object.entries(painLocations)) {
      if (lower.includes(location)) {
        return query;
      }
    }
    return "pain anatomy diagram medical illustration";
  }

  // Check condition map
  for (const item of CONDITION_MAP) {
    if (item.keywords.some(k => lower.includes(k))) {
      return item.query;
    }
  }

  return `${text} human anatomy diagram medical illustration labeled`;
}

/**
 * Score and rank images by relevance to medical query
 * Prioritizes diagrams, anatomy illustrations, and labeled content
 * Penalizes photos and non-medical content
 */
function pickBestImage(images, query) {
  if (!images.length) return null;

  const score = (url) => {
    let s = 0;
    const urlLower = url.toLowerCase();
    
    // Prioritize medical/anatomical content
    if (urlLower.includes("diagram")) s += 5;
    if (urlLower.includes("anatomy")) s += 4;
    if (urlLower.includes("medical")) s += 3;
    if (urlLower.includes("illustration")) s += 3;
    if (urlLower.includes("labeled")) s += 2;
    if (urlLower.includes("svg")) s += 2;
    if (urlLower.includes("png")) s += 1;
    
    // Penalize non-diagram photos
    if (urlLower.includes("photo") || urlLower.includes("photograph")) s -= 3;
    if (urlLower.includes("patient") || urlLower.includes("person")) s -= 2;
    
    // Boost pain-related content
    if (urlLower.includes("pain")) s += 2;
    if (urlLower.includes("injury")) s += 1;
    
    return s;
  };

  const scored = images.map(url => ({
    url,
    score: score(url)
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored[0].url;
}

// ============================================================================
// PROVIDER 1: WIKIMEDIA COMMONS (PRIMARY)
// ============================================================================

/**
 * Fetch medical images from Wikimedia Commons
 * Primary source for anatomical diagrams and medical illustrations
 * 
 * @param {string} query - Search query
 * @returns {Promise<string|null>} Best matching image URL or null
 */
async function fetchFromWikimedia(query) {
  try {
    if (!query || query.trim() === '') return null;

    // Build multiple query variants for better coverage
    const variants = [
      query,
      `${query} anatomy diagram`,
      `${query} medical illustration`,
      `${query} anatomy labeled`,
      `${query} diagram`,
    ];

    for (const q of variants) {
      try {
        const encodedQuery = encodeURIComponent(q);
        const url = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodedQuery}&srwhat=text&srinfo=totalhits&srprop=&srlimit=10&format=json&origin=*`;

        const response = await fetchWithRetry(url);
        if (!response.ok) continue;

        const data = await response.json();
        const results = data?.query?.search || [];

        if (results.length === 0) continue;

        // Extract image URLs from Wikimedia search results
        const imageUrls = results
          .filter(result => {
            const title = (result.title || "").toLowerCase();
            // Prefer SVG, PNG, JPG diagrams; exclude GIFs
            return /\.(svg|png|jpg|jpeg)$/i.test(title) &&
                   !title.includes('.gif') &&
                   (title.includes('diagram') || title.includes('anatomy') || 
                    title.includes('medical') || title.includes('illustration'));
          })
          .map(result => {
            // Convert Wikimedia title to image URL
            const filename = result.title.replace(/ /g, '_');
            return `https://commons.wikimedia.org/wiki/Special:FilePath/${filename}`;
          });

        if (imageUrls.length === 0) continue;

        const best = pickBestImage(imageUrls, q);
        if (best) {
          console.log(`✓ Wikimedia found image for: "${q}"`);
          return best;
        }
      } catch (e) {
        console.warn(`Wikimedia variant failed (${q}):`, e.message);
        continue;
      }
    }

    console.warn(`✗ Wikimedia: No images found for "${query}"`);
    return null;
  } catch (error) {
    console.warn("❌ Wikimedia Commons error:", error.message);
    return null;
  }
}

// ============================================================================
// PROVIDER 2: PIXABAY (SECONDARY FALLBACK)
// ============================================================================

/**
 * Build Pixabay API URL with parameters
 */
function buildPixabayUrl(query, perPage = 10, imageType = 'illustration') {
  const params = new URLSearchParams({
    key: PIXABAY_API_KEY,
    q: query,
    image_type: imageType,
    per_page: String(perPage),
    safesearch: 'true',
    lang: 'en',
  });
  return `https://pixabay.com/api/?${params.toString()}`;
}

/**
 * Extract URLs from Pixabay API response
 */
function extractPixabayImages(data) {
  if (!data?.hits || data.hits.length === 0) return [];

  const banned = ["logo", "icon", "symbol", "flag", "emblem"];

  return data.hits
    .filter(hit => {
      const tags = (hit.tags || "").toLowerCase();
      return !banned.some(b => tags.includes(b));
    })
    .map(hit => hit.largeImageURL || hit.webformatURL || hit.previewURL)
    .filter(Boolean);
}

/**
 * Fetch medical images from Pixabay
 * Secondary fallback source with illustrations and medical visuals
 * 
 * @param {string} query - Search query
 * @returns {Promise<string|null>} Best matching image URL or null
 */
async function fetchFromPixabay(query) {
  try {
    if (!query || query.trim() === '' || !PIXABAY_API_KEY) return null;

    const variants = [
      query,
      `${query} anatomy diagram`,
      `${query} medical illustration`,
      `${query} anatomy labeled`,
      `${query} diagram`,
    ];

    for (const q of variants) {
      try {
        // Try illustrations first (best for medical diagrams)
        const url = buildPixabayUrl(q, 10, 'illustration');
        const response = await fetchWithRetry(url);
        
        if (!response.ok) continue;

        const data = await response.json();
        const images = extractPixabayImages(data);

        if (images.length === 0) {
          // Fallback to all image types
          try {
            const allUrl = buildPixabayUrl(q, 10, 'all');
            const allResponse = await fetchWithRetry(allUrl);
            if (allResponse.ok) {
              const allData = await allResponse.json();
              const allImages = extractPixabayImages(allData);
              if (allImages.length > 0) {
                const best = pickBestImage(allImages, q);
                if (best) {
                  console.log(`✓ Pixabay found image for: "${q}"`);
                  return best;
                }
              }
            }
          } catch (e) {
            // Continue to next variant
          }
          continue;
        }

        const best = pickBestImage(images, q);
        if (best) {
          console.log(`✓ Pixabay found image for: "${q}"`);
          return best;
        }
      } catch (e) {
        console.warn(`Pixabay variant failed (${q}):`, e.message);
        continue;
      }
    }

    console.warn(`✗ Pixabay: No images found for "${query}"`);
    return null;
  } catch (error) {
    console.warn("❌ Pixabay error:", error.message);
    return null;
  }
}

// ============================================================================
// PROVIDER 3: UNSPLASH (TERTIARY FALLBACK)
// ============================================================================

/**
 * Fetch medical images from Unsplash
 * Tertiary fallback source with general medical imagery
 * 
 * @param {string} query - Search query
 * @returns {Promise<string|null>} Best matching image URL or null
 */
async function fetchFromUnsplash(query) {
  try {
    if (!query || query.trim() === '' || !UNSPLASH_ACCESS_KEY) return null;

    const q = `${query} medical diagram`;
    const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(q)}&per_page=3`;
    
    const response = await fetchWithTimeout(url);
    if (!response.ok) return null;

    const data = await response.json();
    const images = data?.results?.map(result => 
      result.urls?.regular || result.urls?.small
    ).filter(Boolean) || [];

    if (images.length === 0) return null;

    const best = pickBestImage(images, q);
    if (best) {
      console.log(`✓ Unsplash found image for: "${query}"`);
      return best;
    }

    return null;
  } catch (error) {
    console.warn("❌ Unsplash error:", error.message);
    return null;
  }
}

// ============================================================================
// MAIN EXPORT: FETCH MEDICAL IMAGES
// ============================================================================

/**
 * Main function: Fetch medical images with multi-provider fallback
 * Tries Wikimedia → Pixabay → Unsplash → Placeholder
 * 
 * @param {string} condition - Medical condition or symptom
 * @returns {Promise<Object>} Result object with success, image, images, error, explanation, totalFound, isFallback
 */
export async function fetchMedicalImages(condition = "") {
  try {
    // INPUT VALIDATION
    if (!condition || condition.trim() === "") {
      throw new Error("EMPTY_CONDITION");
    }

    const cacheKey = condition.toLowerCase().trim();

    // CHECK CACHE FIRST
    if (imageCache[cacheKey]) {
      return imageCache[cacheKey];
    }

    

    const trimmedCondition = condition.trim();
    const smartQuery = buildSmartQuery(condition);

    console.log(`🔍 Searching for images: "${condition}" (query: "${smartQuery}")`);

    let bestImage = null;
    let isFallbackUsed = false;

    // ========== TIER 1: WIKIMEDIA COMMONS (PRIMARY) ==========
    console.log("📌 Tier 1: Checking Wikimedia Commons...");
    bestImage = await fetchFromWikimedia(smartQuery);

    if (bestImage) {
      const result = {
        success: true,
        image: bestImage,
        images: [bestImage],
        error: null,
        explanation: null,
        totalFound: 1,
        isFallback: false
      };
      imageCache[cacheKey] = result;
      return result;
    }

    // ========== TIER 2: PIXABAY (SECONDARY) ==========
    console.log("📌 Tier 2: Checking Pixabay...");
    bestImage = await fetchFromPixabay(smartQuery);

    if (bestImage) {
      const result = {
        success: true,
        image: bestImage,
        images: [bestImage],
        error: null,
        explanation: null,
        totalFound: 1,
        isFallback: true
      };
      imageCache[cacheKey] = result;
      return result;
    }

    // ========== TIER 3: UNSPLASH (TERTIARY) ==========
    console.log("📌 Tier 3: Checking Unsplash...");
    bestImage = await fetchFromUnsplash(smartQuery);

    if (bestImage) {
      const result = {
        success: true,
        image: bestImage,
        images: [bestImage],
        error: null,
        explanation: null,
        totalFound: 1,
        isFallback: true
      };
      imageCache[cacheKey] = result;
      return result;
    }

    // ========== TIER 4: PLACEHOLDER FALLBACK ==========
    console.log("📌 Tier 4: Using placeholder fallback");
    const result = {
      success: false,
      image: "/default-medical.svg",
      images: ["/default-medical.svg"],
      error: "NO_RESULTS",
      explanation: `Unable to find medical images for "${trimmedCondition}". Showing general medical placeholder.`,
      totalFound: 0,
      isFallback: true
    };
    imageCache[cacheKey] = result;
    return result;

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    console.error("❌ fetchMedicalImages FAILURE:", {
      type: message,
      timestamp: new Date().toISOString(),
      condition: condition
    });

    let explanation = "We couldn't retrieve medical images at this moment.";
    let suggestion = "Try again in a moment or try a different symptom.";

    if (message === "EMPTY_CONDITION") {
      explanation = "No condition provided.";
      suggestion = "Please describe a symptom or condition to search for images.";
    } else if (message.includes("abort")) {
      explanation = "The image search took too long to respond.";
      suggestion = "Please check your internet connection and try again.";
    } else if (message.includes("Failed to fetch")) {
      explanation = "Network connectivity issue.";
      suggestion = "Check your internet connection and try again.";
    }

    return {
      success: false,
      error: message,
      explanation: `${explanation} ${suggestion}`,
      image: "/default-medical.svg",
      images: ["/default-medical.svg"],
      totalFound: 0,
      isFallback: true
    };
  }
}

// ============================================================================
// WRAPPER: GET DIAGNOSIS IMAGE (Uses fetchMedicalImages internally)
// ============================================================================

/**
 * Wrapper function for getting single image from diagnosis
 * Called by geminiApi.js to retrieve image for diagnosis
 * Uses fetchMedicalImages with caching and fallback chains
 * 
 * @param {string} diagnosis - Diagnosis text from Gemini
 * @returns {Promise<string>} Image URL (guaranteed not null)
 */
export async function getDiagnosisImage(diagnosis) {
  if (!diagnosis) return "/default-medical.svg";

  const query = diagnosis.trim().toLowerCase();

  // Check cache first
if (imageCache[query]?.image) {
  return imageCache[query].image;
}

  try {
    // Use main fetchMedicalImages with full provider chain
    const result = await fetchMedicalImages(diagnosis);
   const imageUrl = result.image || "/default-medical.svg";
     return imageUrl;

  } catch (error) {
    console.warn("getDiagnosisImage error:", error);
    return "/default-medical.svg";
  }
}

// ============================================================================
// KEYWORD EXTRACTION
// ============================================================================

/**
 * Extract medical condition keyword from AI response or user text
 * Prioritizes structured [KEYWORD:...] format for machine-readable extraction
 * Falls back to pattern matching and condition lists
 * 
 * @param {string} text - Text to extract condition from
 * @returns {string} Extracted condition keyword
 */
const synonyms = {
  "heart attack": "cardiac arrest",
  "stomach pain": "gastritis",
  "chest pain": "angina",
};

export function extractConditionKeyword(text = "") {
  if (!text || text.trim() === "") return "";

  // First, try to extract structured keyword block if present
  try {
    const keywordMatch = text.match(/\[KEYWORD:\s*([^\]]+)\]/i);
    if (keywordMatch && keywordMatch[1]) {
      const keyword = keywordMatch[1].trim().toLowerCase();
      if (keyword) return keyword;
    }
  } catch (e) {
    // continue to fallback logic
  }

  // Extended conditions list with more variations
  const conditions = [
    "migraine", "tension headache", "headache", "hypertension", "high blood pressure",
    "heart disease", "angina", "heart attack", "cardiac", "myocardial infarction",
    "gastritis", "appendicitis", "ulcer", "gerd", "acid reflux",
    "pneumonia", "asthma", "bronchitis", "copd", "cough",
    "kidney stone", "urinary tract infection", "uti", "bladder infection",
    "diabetes", "thyroid", "anemia", "blood disorder",
    "anxiety", "depression", "panic attack", "stress disorder",
    "arthritis", "herniated disc", "sciatica", "scoliosis", "back pain", "joint pain",
    "sinusitis", "sinus", "tonsillitis", "tonsil", "otitis", "ear infection",
    "stroke", "cerebral", "vertigo", "dizziness", "concussion", "brain injury",
    "eczema", "psoriasis", "skin rash", "dermatitis",
    "fracture", "broken bone", "sprain", "dislocation",
    "infection", "inflammation", "swelling", "pain",
    "allergy", "allergies", "allergic", "hay fever",
    "flu", "influenza", "cold", "common cold",
    "fever", "infection", "viral", "bacterial",
    "fatigue", "exhaustion", "weakness",
    "nausea", "vomiting", "diarrhea", "constipation",
    "cholesterol", "lipid", "triglyceride",
    "obesity", "weight gain", "overweight",
    "insomnia", "sleep disorder",
    "migraine", "cluster headache", "headache"
  ];

  const lower = text.toLowerCase();

  // 1. Synonyms first
  for (const key in synonyms) {
    if (lower.includes(key)) {
      return synonyms[key];
    }
  }

  // 2. Direct condition match (longest first for better precision)
  const sortedConditions = [...conditions].sort((a, b) => b.length - a.length);
  for (const condition of sortedConditions) {
    if (lower.includes(condition)) {
      return condition;
    }
  }

  // 3. Medical suffix pattern match (inflammation, infection, disease, etc.)
  const medicalSuffixes = [
    { pattern: /\b(\w+(itis|emia|osis|emia|pathy|algia|odynia))\b/i, replace: (m) => m[1] },
    { pattern: /\b(\w+ (disease|disorder|syndrome|condition))\b/i, replace: (m) => m[1] },
    { pattern: /\b(inflammation of|infection of|problems with)\s+(\w+)\b/i, replace: (m) => m[2] },
  ];

  for (const { pattern, replace } of medicalSuffixes) {
    const match = text.match(pattern);
    if (match) return replace(match);
  }

  // 4. Extract first noun/medical term if nothing else works
  const words = text.split(/\s+/);
  for (const word of words) {
    if (word.length > 4 && /^[A-Z]/.test(word)) {
      return word.toLowerCase();
    }
  }

  // 5. Last resort: return generic anatomy for any condition mention
  const anyDisease = text.match(/\b(symptom|condition|issue|problem|complaint|disease|illness)\b/i);
  if (anyDisease) {
    return "medical condition"; // This will trigger a generic search
  }

  return "";
}
