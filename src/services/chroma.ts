import { ChromaClient, Collection } from "chromadb";
import { CONFIG } from "../config/env";

export class ChromaService {
    private client: ChromaClient;
    private collection: Collection | null = null;
    private readonly COLLECTION_NAME = "rag-store";

    constructor() {
        this.client = new ChromaClient({ path: CONFIG.CHROMA_URL });
    }

    async init() {
        try {
            // Get or create the collection
            this.collection = await this.client.getOrCreateCollection({
                name: this.COLLECTION_NAME,
            });
            console.log(`✅ Connected to ChromaDB collection: ${this.COLLECTION_NAME}`);
        } catch (error) {
            console.error("❌ Failed to connect to ChromaDB. Make sure the server is running.");
            throw error;
        }
    }

    async addDocuments(ids: string[], documents: string[], embeddings: number[][]) {
        if (!this.collection) throw new Error("Collection not initialized");

        // Chroma expects metadata (optional), we'll pass empty objects for now
        const metadatas = documents.map(() => ({ source: "user-input" }));

        await this.collection.add({
            ids,
            embeddings,
            metadatas,
            documents,
        });
    }

    async query(queryEmbedding: number[], nResults: number = 3) {
        if (!this.collection) throw new Error("Collection not initialized");

        const results = await this.collection.query({
            queryEmbeddings: [queryEmbedding], // Chroma expects an array of query embeddings
            nResults,
        });

        return results;
    }
}
