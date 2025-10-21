import { LocalEmbeddingService } from "./embeddings";
import { GroqService } from "./groq";
import { ChromaService } from "./chroma";

export class RAGService {
    private embeddingService: LocalEmbeddingService;
    private llmService: GroqService;
    private chroma: ChromaService;

    constructor() {
        this.embeddingService = new LocalEmbeddingService();
        this.llmService = new GroqService();
        this.chroma = new ChromaService();
    }

    async init() {
        console.log("🔄 Initializing services...");
        await this.chroma.init();
        await this.embeddingService.init(); // Load local model
        console.log("✅ Services initialized.");
    }

    async ingestText(text: string) {
        // 1. Chunk the text
        const chunks = text.split('\n').filter(line => line.trim().length > 0);

        if (chunks.length === 0) return;

        console.log(`Processing ${chunks.length} chunks...`);

        const ids: string[] = [];
        const embeddings: number[][] = [];
        const documents: string[] = [];

        // 2. Generate embeddings locally
        for (const chunk of chunks) {
            try {
                const embedding = await this.embeddingService.getEmbedding(chunk);
                ids.push(Date.now().toString() + Math.random().toString());
                embeddings.push(embedding);
                documents.push(chunk);
                // Small delay not needed for local, but good for stability if huge batch
            } catch (e) {
                console.error(`Failed to embed chunk: "${chunk.substring(0, 20)}..."`);
            }
        }

        // 3. Store in Chroma
        if (documents.length > 0) {
            await this.chroma.addDocuments(ids, documents, embeddings);
            console.log(`✅ Successfully ingested ${documents.length} chunks.`);
        }
    }

    async chat(userQuery: string): Promise<string> {
        // 1. Embed query locally
        const queryEmbedding = await this.embeddingService.getEmbedding(userQuery);

        // 2. Retrieve relevant docs
        const results = await this.chroma.query(queryEmbedding, 3);
        const relevantDocs = results.documents[0];

        // 3. Construct Prompt
        const context = relevantDocs ? relevantDocs.join("\n\n") : "";

        const systemPrompt = `You are a helpful assistant. Use the provided context to answer the user's question.
If the answer is not in the context, say you don't know.

Context:
${context}`;

        // 4. Generate Response using Groq (Llama 3)
        const response = await this.llmService.generateResponse(userQuery, systemPrompt);
        return response;
    }
}
