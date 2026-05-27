import { GoogleGenAI, Type } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

export interface JDAnalysisResult {
  skills: string[];
  matchScore: number;
  resumeFeedback: string;
}

export async function analyzeJobDescription(jdText: string, resumeText?: string): Promise<JDAnalysisResult> {
  const client = getAiClient();
  
  // If Gemini API isn't set up yet, perform elegant offline regex processing
  if (!client) {
    console.log("GEMINI_API_KEY is not configured or in template mode. Using local heuristic parser.");
    
    // Extracted some generic industry skills with common lowercase forms
    const skillList = [
      "typescript", "javascript", "react", "vue", "angular", "node", "express", "nest", "python",
      "django", "flask", "fastapi", "java", "spring", "golang", "ruby", "c#", "net", "c++", "rust",
      "sql", "postgres", "mysql", "mongodb", "redis", "firebase", "aws", "gcp", "azure", "docker",
      "kubernetes", "ci/cd", "git", "scrum", "agile", "testing", "jest", "cypress", "graphql", "rest",
      "html", "css", "tailwind", "next.js", "prisma", "sequelize", "statistics", "machine learning"
    ];
    
    const lowerJD = jdText.toLowerCase();
    const skills = skillList.filter((s) => lowerJD.includes(s));
    
    let matchScore = 0;
    let feedback = "";
    
    if (resumeText) {
      const lowerResume = resumeText.toLowerCase();
      const matched = skills.filter((s) => lowerResume.includes(s));
      matchScore = skills.length > 0 ? Math.round((matched.length / skills.length) * 100) : 50;
      
      const missing = skills.filter((s) => !lowerResume.includes(s));
      feedback = missing.length > 0 
        ? `### Heuristic ATS Match Score: ${matchScore}%\n\nBased on scanning, the following key technologies are missing from your resume: **${missing.join(", ")}**.\n\n**Actionable Recommendations:**\n1. Incorporate specific projects demonstrating your knowledge of ${missing.slice(0, 3).join(" or ")}.\n2. Quantify results where possible instead of just listing technologies.\n3. Make sure to tailor your professional summary or skill list to highlight these key keywords.`
        : "### Heuristic ATS Match Score: 100%\n\nExcellent alignment! Your resume covers all the identified core technical keywords in this job description. Ensure your project bullets emphasize specific metrics and outcomes.";
    } else {
      matchScore = 30; // default baseline with no resume
      feedback = `Identified technical keywords: **${skills.join(", ")}**.\n\nPlease upload or paste your resume content in the interactive side-panel to calculate your detailed ATS match score and receive tailored resume-alignment feedback.`;
    }
    
    return {
      skills: skills.length > 0 ? skills : ["Agile", "REST APIs", "SQL", "Git"],
      matchScore,
      resumeFeedback: feedback,
    };
  }

  try {
    const prompt = `
You are an expert ATS (Applicant Tracking System) parser and Job-Application Coach.
Analyze the following Job Description (JD) and any provided Resume content, then return a JSON response.

1. Skill / Tech Keywords Selection:
Identify and extract the top 6-10 actual developer tech skills, programming languages, libraries, platforms, or tools from the job description text. Use accurate capitalize names (e.g. "React", "TypeScript", "PostgreSQL", "Docker", "Node.js").

2. Resume Match Matching (if resume is provided):
- If the resume text is provided, determine the ATS match percentage score (0 to 100) based on how well the candidate's resume covers the extracted skills and requirements.
- Produce highly specific, structured markdown recommendations on how the candidate can tailor their resume experience, summaries, and bullets to fit the specific JD requirement. Highlight exactly which crucial keywords are missing and suggest bullet transformations.
- If no resume text is provided, set score to 0 and provide general recommendations on how to prepare for this role based on the extracted skillset.

RETURN A PURE JSON OBJECT following this schema:
{
  "skills": ["TypeScript", "Node.js", "docker", ...],
  "matchScore": 85,
  "resumeFeedback": "...Markdown formatted coaching suggestions..."
}

--- JOB DESCRIPTION ---
${jdText}

--- RESUME TEXT ---
${resumeText || "(No resume text provided)"}
`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["skills", "matchScore", "resumeFeedback"],
          properties: {
            skills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Extracted keywords/technologies from the jd",
            },
            matchScore: {
              type: Type.INTEGER,
              description: "Calculated ATS match core (0-100)",
            },
            resumeFeedback: {
              type: Type.STRING,
              description: "Structured Markdown formatting of tailoring recommendations",
            },
          },
        },
      },
    });

    const parsedJson = JSON.parse(response.text?.trim() || "{}");
    return {
      skills: parsedJson.skills || [],
      matchScore: parsedJson.matchScore || 0,
      resumeFeedback: parsedJson.resumeFeedback || "",
    };
  } catch (error) {
    console.error("Gemini API execution error:", error);
    // Graceful fallback if call fails
    return {
      skills: ["React", "TypeScript", "REST APIs"],
      matchScore: 40,
      resumeFeedback: "AI extraction encountered a temporary connection issue. Extracted default technical tags.",
    };
  }
}
