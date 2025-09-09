import type { IObjClean } from '@point-hub/express-utils'
import type { ISchemaValidation } from '@point-hub/papi'

import { type IRenderHbsTemplate, type ISendEmail, renderHbsTemplate, sendEmail } from '@/utils/email'
import type { IUniqueValidation } from '@/utils/unique-validation'

import { UserEntity } from '../entity'
import type { IRetrieveUserRepository } from '../repositories/retrieve.repository'
import type { ISendEmailVerificationRepository } from '../repositories/send-email-verification.repository'
import { sendEmailVerificationValidation } from '../validations/send-email-verification.validation'

export interface IInput {
  _id: string
  data: {
    email: string
  }
}
export interface IDeps {
  sendEmailVerificationRepository: ISendEmailVerificationRepository
  schemaValidation: ISchemaValidation
  sendEmail: ISendEmail
  renderHbsTemplate: IRenderHbsTemplate
  generateVerificationLink(): string
  generateVerificationCode(): string
}
export interface IOutput {
  matched_count: number
  modified_count: number
}

export class SendEmailVerificationUseCase {
  static async handle(input: IInput, deps: IDeps): Promise<IOutput> {
    // 1. validate schema
    await deps.schemaValidation(input.data, sendEmailVerificationValidation)

    // 2. define entity
    const linkVerification = deps.generateVerificationLink()
    const codeVerification = deps.generateVerificationCode()
    const userEntity = new UserEntity({
      email: input.data.email,
      email_verification_code: codeVerification,
    })
    userEntity.trimmedEmail()
    // 4. database operation
    const response = await deps.sendEmailVerificationRepository.handle(input._id, userEntity.data)
    // 5. send welcome email
    const compiledTemplate = await renderHbsTemplate('modules/users/emails/email-verification.hbs', {
      linkVerification: linkVerification,
      codeVerification: codeVerification,
    })
    sendEmail(compiledTemplate, userEntity.data.email as string, 'Please verify your email address')
    // 7. return response
    return {
      matched_count: response.matched_count,
      modified_count: response.modified_count,
    }
  }
}
