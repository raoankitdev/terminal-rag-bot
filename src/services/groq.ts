import Groq from "groq-sdk";
import { CONFIG } from "../config/env";

export class GroqService {
    private groq: Groq;

    constructor() {
        this.groq = new Groq({ apiKey: CONFIG.GROQ_API_KEY });
    }

    async generateResponse(userData: string, systemPrompt: string): Promise<string> {
        try {
            const completion = await this.groq.chat.completions.create({
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userData }
                ],
                // Using Llama 3.3 70B (current standard)
                model: "llama-3.3-70b-versatile",
            });

            return completion.choices[0]?.message?.content || "No response generated.";
        } catch (error) {
            console.error("Error generating response from Groq:", error);
            throw error;
        }
    }
}
