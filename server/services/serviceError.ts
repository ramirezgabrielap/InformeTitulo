export type ServiceErrorReason = 'notFound' | 'protected' | 'emailInUse' | 'brandNotAssignable'

export class ServiceError extends Error {
  constructor(readonly reason: ServiceErrorReason, message: string) {
    super(message)
  }
}
