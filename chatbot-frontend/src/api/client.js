// src/api/client.js

import { callGemini } from "@/services/geminiApi";
import {
  fetchMedicalImages,
  extractConditionKeyword,
  getDiagnosisImage,
} from "@/services/wikimediaApi";

/**
 * Main app API layer (replaces Base44 client)
 */
export const apiClient = {
  /**
   * Full diagnosis flow:
   * 1. Get AI response
   * 2. Extract condition
   * 3. Fetch images
   */
  async getDiagnosisWithImages(userInput, history = []) {
    // 1. Get AI response (may be string or structured object)
    const result = await callGemini(userInput, history);

    let text = "";
    let keyword = "";
    let image = null;

    if (typeof result === "string") {
      text = result;
      keyword = extractConditionKeyword(text);
      const images = await fetchMedicalImages(keyword);
      image = images?.image || images?.images?.[0] || null;
      if (!image) {
        image = await getDiagnosisImage(keyword || text);
      }
    } else if (result && typeof result === "object") {
      text = result.description || "";
      keyword = result.diagnosis || extractConditionKeyword(text);
      image = result.image || (await getDiagnosisImage(keyword || text));
    }

    return {
      text,
      keyword,
      image,
      raw: result,
    };
  },
};