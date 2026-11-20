export function getRoleLabel(isAdmin: boolean): string {
  return isAdmin ? 'Administrador' : 'Usuario básico'
}
