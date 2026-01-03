
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction } from "../types";

// Note: Ensure process.env.API_KEY is available in your environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseBankStatement = async (
  base64Data: string,
  mimeType: string,
  keyword: string = "Shalimar"
): Promise<Partial<Transaction>[]> => {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Extract all transactions from this bank statement into a structured JSON format. 
CRITICAL: You must extract the actual entity name (Person or Company) from the "Particulars" or "Narration" text.

DO NOT return transaction types like "FT IMPS", "NEFT", "RTGS", "UPI" as the "identifiedPartyName".

Follow these extraction patterns strictly:
- "FT IMPS/IFI/[ID]/[NAME]/Pay to" -> Extract "[NAME]". Example: "FT IMPS/IFI/533523252004/TRIPLE S CAR CARE/Pay to" -> "TRIPLE S CAR CARE"
- "IFN/[ID] [NAME]" -> Extract "[NAME]". Example: "IFN/SMEFB25336698e7800 PRITHIKA FOODS" -> "PRITHIKA FOODS"
- "RTG/[ID] [NAME]" -> Extract "[NAME]". Example: "RTG/SMERT25337b06ae700 Shalimar Hatcheries Pvt L" -> "Shalimar Hatcheries"
- "FT IMPS/IFI/[ID]/[NAME] A K/Pay to" -> Extract "[NAME]" (Remove initials like A K).

Clean extracted names:
- Remove "Pvt L", "Pvt Ltd", "Ltd", "Prop", "S/O", "D/O".
- Remove individual initials at the end (e.g., "ABDUL LATHEEF A K" becomes "ABDUL LATHEEF").
- Trim all whitespace.

Keyword to flag: "${keyword}".

Return a JSON array of objects with:
- transactionDate (YYYY-MM-DD)
- referenceText (Full particulars)
- identifiedPartyName (The cleaned entity name ONLY)
- debitAmount (number, in INR)
- creditAmount (number, in INR)
- balance (number, in INR)
- isKeywordMatched (boolean)`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              data: base64Data.split(',')[1] || base64Data,
              mimeType: mimeType
            }
          }
        ]
      },
      config: {
        thinkingConfig: { thinkingBudget: 0 },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              transactionDate: { type: Type.STRING },
              referenceText: { type: Type.STRING },
              identifiedPartyName: { type: Type.STRING },
              debitAmount: { type: Type.NUMBER },
              creditAmount: { type: Type.NUMBER },
              balance: { type: Type.NUMBER },
              isKeywordMatched: { type: Type.BOOLEAN }
            },
            required: ["transactionDate", "referenceText", "identifiedPartyName", "debitAmount", "creditAmount", "balance", "isKeywordMatched"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Parsing Error:", error);
    throw error;
  }
};

export const extractPartyName = (reference: string): string => {
  const cleaned = reference.toUpperCase();
  
  // Specific Pattern 1: FT IMPS/IFI/123456/NAME/Pay to
  if (cleaned.includes("FT IMPS/IFI/")) {
    const segments = cleaned.split('/');
    if (segments.length >= 4) {
      let name = segments[3].trim();
      return cleanFinalName(name);
    }
  }

  // Specific Pattern 2: IFN/ID NAME or RTG/ID NAME
  const spacePatterns = [/^IFN\/[A-Z0-9]+ (.*)/, /^RTG\/[A-Z0-9]+ (.*)/, /^NEFT\/[A-Z0-9]+ (.*)/];
  for (const pattern of spacePatterns) {
    const match = cleaned.match(pattern);
    if (match && match[1]) {
      return cleanFinalName(match[1].trim());
    }
  }

  // Generic fallback: Split and check if first segment is just a code
  const parts = reference.split(/[\/\s-]/);
  const bannedCodes = ["FT", "IMPS", "IFI", "IFN", "RTG", "RTGS", "NEFT", "UPI", "WDL", "DEP", "CHG"];
  
  for (const part of parts) {
    const p = part.trim().toUpperCase();
    if (p && !bannedCodes.includes(p) && !/^\d+$/.test(p)) {
      return cleanFinalName(part.trim());
    }
  }

  return reference.slice(0, 40).trim() || "Unidentified Party";
};

/**
 * Helper to remove common business and individual initials/suffixes
 */
const cleanFinalName = (name: string): string => {
  return name
    .replace(/ PVT L.*/i, '')
    .replace(/ PVT LTD.*/i, '')
    .replace(/ LTD.*/i, '')
    .replace(/ LIMITED.*/i, '')
    .replace(/\s[A-Z]\s[A-Z]$/i, '') // Remove double initials at end (e.g. A K)
    .replace(/\s[A-Z]$/i, '')       // Remove single initial at end
    .replace(/\/Pay to$/i, '')
    .trim();
};
