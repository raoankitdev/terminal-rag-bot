import dotenv from 'dotenv';
import path from 'path';

// Load .env file
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

if (!process.env.GEMINI_API_KEY) {
    console.warn("⚠️  Warning: GEMINI_API_KEY is missing in .env file. API calls will fail.");
}

export const CONFIG = {
    GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
    GROQ_API_KEY: process.env.GROQ_API_KEY || '',
    CHROMA_URL: process.env.CHROMA_URL || "http://localhost:8000"
};
