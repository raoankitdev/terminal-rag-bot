
// We use dynamic import for transformers because it's an ESM module
const transformers = import('@xenova/transformers');

export class LocalEmbeddingService {
    private pipe: any;

    constructor() { }

    async init() {
        const { pipeline } = await transformers;
        // 'all-MiniLM-L6-v2' is a small, fast, and effective model for embeddings
        console.log("📥 Loading local embedding model (all-MiniLM-L6-v2)...");
        this.pipe = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        console.log("✅ Local embedding model loaded.");
    }

    async getEmbedding(text: string): Promise<number[]> {
        if (!this.pipe) await this.init();

        // Generate embedding
        const output = await this.pipe(text, { pooling: 'mean', normalize: true });
        // Convert Tensor to standard array
        return Array.from(output.data);
    }
}
