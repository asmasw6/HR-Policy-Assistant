import { Controller, Get, Post, Body } from '@nestjs/common';
import { PineconeService } from './pinecone.service.js';
import { EmbeddingService } from './embedding.service.js';
import { RagService } from './rag.service.js';

@Controller('rag')
export class RagController {
  constructor(
    private readonly pineconeService: PineconeService,
    private readonly embedding: EmbeddingService,
    private readonly rag: RagService,
  ) {}

  @Get('stats')
  stats() {
    return this.pineconeService.stats();
  }

  @Post('embed')
  async embed(@Body('text') text: string) {
    const vector = await this.embedding.embed(text);

    return {
      dimensions: vector.length,
      vector,
    };
  }

  @Post('chunk')
  chunck(@Body('text') text: string) {
    return this.rag.chunkText(text, 5, 2);
  }

  @Post('store')
  store(@Body('text') text: string, @Body('source') source: string) {
    return this.rag.store(text, source);
  }

  @Post('search')
  search(@Body('text') text: string) {
    return this.pineconeService.search(text);
  }
  @Post('ask')
  ask(@Body('text') text: string) {
    return this.rag.ask(text);
  }
}
