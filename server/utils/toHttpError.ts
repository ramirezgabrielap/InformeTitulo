import { ServiceError } from '../services/serviceError'
import type { ServiceErrorReason } from '../services/serviceError'

const STATUS_BY_REASON: Record<ServiceErrorReason, number> = {
  notFound: 404,
  protected: 403,
  emailInUse: 409,
  brandNotAssignable: 400,
  nameInUse: 409,
  specialistRequired: 400,
  specialistNotFound: 400,
  hasProducts: 409,
  invalidLogo: 400,
  brandNotFound: 400,
  invalidFile: 400,
  uploadBlocked: 400,
  uploadNotDeletable: 409,
  uploadInUse: 409,
  hasUploads: 409,
  adminExists: 409
}

export function toHttpError(error: unknown) {
  if (!(error instanceof ServiceError)) return error
  return createError({ status: STATUS_BY_REASON[error.reason], message: error.message })
}
