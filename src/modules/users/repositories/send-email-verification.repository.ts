import type { IDatabase, IDocument } from '@point-hub/papi'

import { collectionName } from '../entity'

export interface ISendEmailVerificationRepository {
  handle(_id: string, document: IDocument): Promise<ISendEmailVerificationOutput>
}

export interface ISendEmailVerificationOutput {
  matched_count: number
  modified_count: number
}

export class SendEmailVerificationRepository implements ISendEmailVerificationRepository {
  constructor(
    public database: IDatabase,
    public options?: Record<string, unknown>,
  ) {}

  async handle(_id: string, document: IDocument): Promise<ISendEmailVerificationOutput> {
    return await this.database
      .collection(collectionName)
      .update(_id, { $set: document }, { ignoreUndefined: true, ...this.options })
  }
}
