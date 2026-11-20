import { UserError } from '../services/users/userService'
import type { UserErrorReason } from '../services/users/userService'

const STATUS_BY_REASON: Record<UserErrorReason, number> = {
  notFound: 404,
  protected: 403,
  emailInUse: 409
}

export function toUserHttpError(error: unknown) {
  if (!(error instanceof UserError)) return error
  return createError({ status: STATUS_BY_REASON[error.reason], message: error.message })
}
