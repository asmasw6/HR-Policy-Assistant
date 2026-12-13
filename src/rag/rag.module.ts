import { Module } from '@nestjs/common';
import { RagController } from './rag.controller.js';
import { RagService } from './rag.service.js';
import { PineconeService } from './pinecone.service.js';
import { LlmService } from './llm.service.js';
import { EmbeddingService } from './embedding.service.js';

@Module({
  controllers: [RagController],
  providers: [RagService, PineconeService, LlmService, EmbeddingService]
})
export class RagModule {}
