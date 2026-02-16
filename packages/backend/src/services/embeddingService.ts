import { pipeline, env } from '@xenova/transformers';

// Disable telemetry to speed up loading
env.allowRemoteModels = false;
env.useBrowserCache = false;

export class EmbeddingService {
    private static instance: EmbeddingService;
    private featureExtractor: any = null;

    private constructor() { }

    public static getInstance(): EmbeddingService {
        if (!EmbeddingService.instance) {
            EmbeddingService.instance = new EmbeddingService();
        }
        return EmbeddingService.instance;
    }

    /**
     * Load the embedding model (SentenceTransformers)
     * Using all-MiniLM-L6-v2 which generates 384-dimensional embeddings
     */
    private async loadModel(): Promise<any> {
        if (this.featureExtractor) {
            return this.featureExtractor;
        }

        console.log('Loading embedding model...');
        this.featureExtractor = await pipeline(
            'feature-extraction',
            'Xenova/all-MiniLM-L6-v2'
        );
        console.log('Embedding model loaded successfully');

        return this.featureExtractor;
    }

    /**
     * Generate embeddings for a given text
     * @param text The text to generate embeddings for
     * @returns Array of embedding values (384-dimensional vector)
     */
    public async generateEmbedding(text: string): Promise<number[]> {
        try {
            // Limit text length to prevent memory issues
            const truncatedText = text.slice(0, 2000);

            if (!this.featureExtractor) {
                await this.loadModel();
            }

            // Generate the embedding
            const output = await this.featureExtractor(truncatedText, {
                pooling: 'mean',
                normalize: true,
            });

            // Convert tensor to array and ensure it's typed as number[]
            const embedding = Array.from(output.data) as number[];

            return embedding;
        } catch (error) {
            console.error('Error generating embedding:', error);
            throw new Error(`Failed to generate embedding: ${error}`);
        }
    }

    /**
     * Calculate cosine similarity between two embeddings
     * @param emb1 First embedding vector
     * @param emb2 Second embedding vector
     * @returns Cosine similarity score between 0 and 1
     */
    public calculateCosineSimilarity(emb1: number[], emb2: number[]): number {
        if (emb1.length !== emb2.length) {
            throw new Error('Embeddings must have the same dimensionality');
        }

        // Calculate dot product
        let dotProduct = 0;
        for (let i = 0; i < emb1.length; i++) {
            dotProduct += emb1[i] * emb2[i];
        }

        // Calculate magnitudes
        let magnitude1 = 0;
        let magnitude2 = 0;
        for (let i = 0; i < emb1.length; i++) {
            magnitude1 += emb1[i] * emb1[i];
            magnitude2 += emb2[i] * emb2[i];
        }
        magnitude1 = Math.sqrt(magnitude1);
        magnitude2 = Math.sqrt(magnitude2);

        // Calculate cosine similarity
        const similarity = dotProduct / (magnitude1 * magnitude2);

        // Ensure the result is between 0 and 1
        return (similarity + 1) / 2; // Adjust from [-1, 1] to [0, 1]
    }

    /**
     * Find similar captures based on embedding similarity
     * @param newEmbedding The embedding of the new capture
     * @param existingEmbeddings Array of existing embeddings to compare against
     * @param threshold Minimum similarity threshold (default 0.7)
     * @returns Array of indices and similarity scores for similar captures
     */
    public findSimilarCaptures(
        newEmbedding: number[],
        existingEmbeddings: number[][],
        threshold: number = 0.7
    ): Array<{ index: number; similarity: number }> {
        const similarities = [];

        for (let i = 0; i < existingEmbeddings.length; i++) {
            const similarity = this.calculateCosineSimilarity(newEmbedding, existingEmbeddings[i]);

            if (similarity >= threshold) {
                similarities.push({ index: i, similarity });
            }
        }

        // Sort by similarity in descending order
        return similarities.sort((a, b) => b.similarity - a.similarity);
    }
}

// Export a singleton instance
export const embeddingService = EmbeddingService.getInstance();