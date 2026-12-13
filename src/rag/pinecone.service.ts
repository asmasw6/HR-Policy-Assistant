import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pinecone } from '@pinecone-database/pinecone';

@Injectable()
export class PineconeService {
  private client: Pinecone;
  private indexName: string;

  constructor(private configService: ConfigService) {
    this.client = new Pinecone({
      apiKey: this.configService.getOrThrow<string>('PINECONE_API_KEY'),
    });

    this.indexName = this.configService.getOrThrow<string>('PINECONE_NAME');
  }

  async stats() {
    return await this.client
      .index({ name: this.indexName })
      .describeIndexStats();
  }

 

  async upsert(id: string, chunck: string, text: string, source: string) {
    const index = this.client.index({
      name: this.indexName,
    });

    await index.documents.upsert({
      documents: [
        {
          _id: id,
          title: source,
          chunk_text: chunck,
          text,
        },
      ],
    });
  }

  async search(query: string, topK = 2) {
    const result = await this.client
      .index({ name: this.indexName })
      .documents.search({
        scoreBy: [{ type: 'embed', field: 'chunk_text', query }],
        topK,
        includeFields: ['chunk_text', 'title', 'source'],
      });

    return result.matches;
  }
}
