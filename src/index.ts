import readlineSync from 'readline-sync';
import { RAGService } from './services/rag';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
    console.log("🚀 Starting Terminal RAG Chatbot...");

    const rag = new RAGService();
    await rag.init();

    console.log("\nType 'exit' to quit.");
    console.log("Type 'ingest <path_to_file>' to add a document.");
    console.log("Otherwise, just type your question.\n");

    while (true) {
        const userInput = readlineSync.question('You: ');

        if (!userInput) continue;

        if (userInput.toLowerCase() === 'exit') {
            console.log("Goodbye!");
            process.exit(0);
        }

        if (userInput.startsWith('ingest ')) {
            const filePath = userInput.replace('ingest ', '').trim();
            try {
                // Resolve path relative to CWD if not absolute, but users might just drag/drop
                // We'll strip quotes if present
                const cleanPath = filePath.replace(/['"]/g, '');

                if (!fs.existsSync(cleanPath)) {
                    console.error(`❌ File not found: ${cleanPath}`);
                    continue;
                }

                const text = fs.readFileSync(cleanPath, 'utf-8');
                console.log(`Reading ${cleanPath}...`);
                await rag.ingestText(text);
            } catch (error) {
                console.error("Error reading file:", error);
            }
            continue;
        }

        // Chat
        try {
            process.stdout.write("AI: Thinking...");
            const answer = await rag.chat(userInput);
            // Clear "Thinking..." line
            process.stdout.clearLine(0);
            process.stdout.cursorTo(0);

            console.log(`AI: ${answer}\n`);
        } catch (error) {
            console.error("\n❌ Error generating response. Check your API key or connection.");
        }
    }
}

main().catch(console.error);
