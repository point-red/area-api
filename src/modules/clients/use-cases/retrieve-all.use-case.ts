import type { IPagination, IQuery } from '@point-hub/papi'

import type { IRetrieveClientOutput } from '../repositories/retrieve.repository'
import type { IRetrieveAllClientRepository } from '../repositories/retrieve-all.repository'

export interface IInput {
  query: IQuery
}

export interface IDeps {
  retrieveAllClientRepository: IRetrieveAllClientRepository
}

export interface IOutput {
  data: IRetrieveClientOutput[]
  pagination: IPagination
}

export class RetrieveAllClientUseCase {
  static async handle(input: IInput, deps: IDeps): Promise<IOutput> {
    // 1. database operation
    const response = await deps.retrieveAllClientRepository.handle(input.query)
    // 2. select only necessary fields from each client
    const filteredData = response.data.map((item: IRetrieveClientOutput) => {
      return {
        _id: item._id,
        type: item.type,
        name: item.name,
        client_id: item.client_id,
        client_secret: item.client_secret,
        authorized_origins: item.authorized_origins,
        authorized_redirect_uris: item.authorized_redirect_uris,
        state: item.state,
        scope: item.scope,
        created_at: item.created_at,
        updated_at: item.updated_at,
      }
    })
    // 3. output
    return {
      data: filteredData,
      pagination: response.pagination,
    }
  }
}
