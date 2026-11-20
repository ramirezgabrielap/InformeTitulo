export type ServiceErrorReason =
  | 'notFound' | 'protected' | 'emailInUse' | 'brandNotAssignable'
  | 'nameInUse' | 'specialistRequired' | 'specialistNotFound' | 'hasProducts' | 'invalidLogo' | 'brandNotFound'

export class ServiceError extends Error {
  constructor(readonly reason: ServiceErrorReason, message: string) {
    super(message)
  }
}
