import OpenAI from 'openai';
import { config } from '../../config/index.js';

export const xai = config.xai.apiKey ? new OpenAI({
  apiKey: config.xai.apiKey,
  baseURL: config.xai.baseURL
}) : null;

/**
 * Extract personal connection details from casual text using xAI Grok.
 * Supports extracting multiple people in one text block.
 * 
 * @param {string} text - The input text containing notes about people
 * @returns {Promise<Array<Object>>} Array of extracted connection objects
 */
export async function extractPeopleFromText(text) {
  if (!xai) {
    console.warn("⚠️ xAI API key missing, skipping AI extraction.");
    return [];
  }

  try {
    const response = await xai.chat.completions.create({
      model: config.xai.model,
      messages: [
        {
          role: "system",
          content: `You are a data extractor. The user will provide a block of text containing notes about one or multiple people they met.
Extract details for EACH person and return ONLY a JSON object with a single key "people" mapping to an array of objects.
Each object must have these keys:
name, age, career, origin (where from), residence (lives now), continent, hobbies, socials, otherInfo, coreMemory, superpower, currentChallenge, learnt, tripContext, notes, rawExcerpt, isCareerCollaborator, isLifelongFriend, tags.

- "tags": An array of short, descriptive strings representing keywords, interests, or categories for the person (e.g. ["Tech", "Hiking", "Founder"]).
- "continent": The continent where the person resides (Africa, Antarctica, Asia, Europe, North America, Oceania, South America).
- "notes": Any out-of-scope details, quirks, funny observations, or extra info that doesn't fit the structured fields.
- "rawExcerpt": The specific sentence or sentences from the text that pertain to this person.
- "isCareerCollaborator": Boolean. Set to true if the person is a current or potential business collaborator, client, or career-related connection. Otherwise false.
- "isLifelongFriend": Boolean. Set to true if the person is described as a close, deep, or lifelong friend. Otherwise false.

Unknown fields should be empty strings (or false for booleans). Be inferential (e.g. if they "code React", career/superpower is "React Developer").`
        },
        { role: "user", content: text }
      ],
      response_format: { type: "json_object" }
    });

    const parsed = JSON.parse(response.choices[0].message.content);
    if (!parsed.people || !Array.isArray(parsed.people)) {
      throw new Error("Invalid format returned from AI.");
    }
    return parsed.people;
  } catch (error) {
    console.error("❌ AI Extraction failed:", error);
    return [];
  }
}
