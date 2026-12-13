import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class EmbeddingService {
  private readonly ai: GoogleGenAI;
  private readonly model: string;
  private readonly dimensions: number;

  constructor(config: ConfigService) {
    this.ai = new GoogleGenAI({
      apiKey: config.getOrThrow<string>('GEMINI_API_KEY'),
    });

    this.model = config.getOrThrow<string>('EMBEDDING_MODEL')??'gemini-embedding-00'

    this.dimensions = Number(config.getOrThrow<string>('EMBEDDING_DIMENSION')?? 1024)
  }

  async embed(
    text: string, // query or answer
    taskType: 'RETRIEVAL_DOCUMENT' | 'RETRIEVEL_QUERY' = 'RETRIEVAL_DOCUMENT',
  ): Promise<number[]> {
    const response = await this.ai.models.embedContent({
      model: this.model,
      contents: text,
      config: {
        taskType,
        outputDimensionality: this.dimensions,
      },
    });

    
    const vector = response.embeddings?.[0].values;

    if (!vector) {
      throw new Error('Faild to generate embedding');
    }

    return vector;
  }
}
