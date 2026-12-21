export type ServiceErrorReason =
  | 'notFound' | 'protected' | 'emailInUse' | 'brandNotAssignable'
  | 'nameInUse' | 'specialistRequired' | 'specialistNotFound' | 'hasProducts' | 'invalidLogo' | 'brandNotFound'
  | 'invalidFile' | 'uploadBlocked' | 'uploadNotDeletable' | 'uploadInUse' | 'hasUploads' | 'adminExists'

export class ServiceError extends Error {
  constructor(readonly reason: ServiceErrorReason, message: string) {
    super(message)
  }
}
