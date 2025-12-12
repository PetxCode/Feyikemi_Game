
import { GoogleGenAI, Type } from "@google/genai";
import { Question, Topic, Difficulty, Subject } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAIQuestion = async (
  subject: Subject,
  topic: Topic,
  difficulty: Difficulty,
  gradeLevel: number = 3
): Promise<Question | null> => {

  // Offline check: Save time by failing immediately if no internet
  if (!navigator.onLine) {
    console.log("Offline mode detected, skipping Gemini API");
    return null;
  }

  let prompt = "";
  
  const baseInstructions = `Create a fun, kid-friendly multiple choice question for a Grade ${gradeLevel} student.
  The difficulty should be ${difficulty.toLowerCase()}.
  Provide 4 options, one correct answer, and a simple explanation.`;

  switch (subject) {
    case 'MATH':
      prompt = `${baseInstructions}
      Subject: Math.
      Topic: ${topic.toLowerCase()} word problem.
      Context: Use space, animals, or superheroes.`;
      break;
    case 'ENGLISH':
      prompt = `${baseInstructions}
      Subject: English.
      Topic: ${topic.toLowerCase()} (grammar, spelling, or vocabulary).
      Context: Interesting sentence or short story context.`;
      break;
    case 'SCIENCE':
      prompt = `${baseInstructions}
      Subject: Basic Science.
      Topic: ${topic.toLowerCase()}.
      Context: Nature, space, or biology facts interesting to kids.`;
      break;
    case 'ARTS':
      prompt = `${baseInstructions}
      Subject: Creative Arts & Music.
      Topic: ${topic.toLowerCase()}.
      Context: Colors, instruments, shapes, or artistic tools.`;
      break;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "The question text" },
            options: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "4 possible answers, one is correct" 
            },
            correctAnswer: { type: Type.STRING, description: "The correct answer value matches one option exactly" },
            explanation: { type: Type.STRING, description: "A simple explanation of the answer" }
          },
          required: ["text", "options", "correctAnswer", "explanation"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) return null;

    const data = JSON.parse(jsonText);

    return {
      id: `gemini-${Date.now()}`,
      text: data.text,
      options: data.options,
      correctAnswer: data.correctAnswer,
      explanation: data.explanation,
      isWordProblem: true
    };

  } catch (error) {
    console.error("Gemini API error:", error);
    return null;
  }
};

// Deprecated alias for backward compatibility if needed, but we will update calls
export const generateWordProblem = (op: any, diff: any) => generateAIQuestion('MATH', op, diff);
