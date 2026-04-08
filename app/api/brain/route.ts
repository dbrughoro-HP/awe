import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    const { rawData } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "API Key missing" }, { status: 500 });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      As an Agentic Integration Processor, analyze this input: "${rawData}"
      
      Tasks:
      1. Label: INVENTORY, FINANCIAL, or TASK.
      2. Extract specific entities (MUST be an array of strings).
      3. Assessment: If vague, set status to "INCOMPLETE". If clear, "COMPLETE".

      Respond ONLY with valid JSON following this exact structure:
      {
        "status": "COMPLETE" or "INCOMPLETE",
        "label": "INVENTORY",
        "entities": ["item 1", "item 2"],
        "agentAction": "Detailed summary of the operation",
        "clarificationQuestion": "Question only if INCOMPLETE"
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON only
    const jsonStart = text.indexOf('{');
    const jsonEnd = text.lastIndexOf('}') + 1;
    const jsonString = text.substring(jsonStart, jsonEnd);
    
    const analysis = JSON.parse(jsonString);

    // Final server-side check to ensure entities is always an array
    if (!Array.isArray(analysis.entities)) {
      analysis.entities = [];
    }

    return NextResponse.json(analysis);
  } catch (error: any) {
    console.error("BRAIN_NODE_ERROR:", error.message);
    return NextResponse.json({ error: "Brain connection failed" }, { status: 500 });
  }
}