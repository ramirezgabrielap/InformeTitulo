import type { AuditSection } from '#shared/schemas/auditLogSchema'

export const AUDIT_SECTION_LABELS: Record<AuditSection, string> = {
  DATA_UPLOAD: 'Carga de datos',
  PRODUCTS: 'Productos',
  BRANDS: 'Marcas',
  SPECIALISTS: 'Especialistas',
  USERS: 'Usuarios',
  PARAMETERS: 'Parámetros',
  EXPORTS: 'Exportación'
}
