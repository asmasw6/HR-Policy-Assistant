import { Injectable } from '@nestjs/common';
import { EmbeddingService } from './embedding.service.js';
import { PineconeService } from './pinecone.service.js';
import { randomUUID } from 'crypto';
import { LlmService } from './llm.service.js';

@Injectable()
export class RagService {
  constructor(
    private readonly pinecone: PineconeService,
    private readonly embedding: EmbeddingService,
    private readonly llm: LlmService,
  ) {}

  chunkText(text: string, size = 100, overlap = 20): string[] {
    const words = text.trim().split(/\s+/);
    const chunks: string[] = [];

    for (let i = 0; i < words.length; i += size - overlap) {
      const chunk = words.slice(i, i + size).join(' ');
      chunks.push(chunk);

      if (i + size >= words.length) {
        break;
      }
    }

    return chunks;
  }

  async store(text: string, source: string) {
    const chunks = this.chunkText(text);
    for (const chunk of chunks) {
      // chunk embedding phase>>> this phase no work if used pinecone DB
      // const vector = await this.embedding.embed(chunk, 'RETRIEVAL_DOCUMENT');

      // store this embedding into DB
      await this.pinecone.upsert(randomUUID(), chunk, text, source);
    }

    return {
      message: 'Done',
      chunks: chunks.length,
    };
  }

  async ask(question: string) {
    const result = await this.pinecone.search(question);
    const context = result.map((match) => match.chunk_text).join('\n\n');

    const answer = await this.llm.generate(
      question,
      context, // from DB
    );

    /*
    return {
      answer,
      source: result.map((re) => ({
        source: re.title,
        score: re._score,
      })),
    };*/

    // keep the best score per source
    const sources = new Map<string, number>();
    for (const re of result) {
      const best = sources.get(re.title) ?? 0;
      sources.set(re.title, Math.max(best, re._score!));
    }

    return {
      answer,
      sources: [...sources].map(([source, score]) => ({ source, score })),
    };
  }
}
