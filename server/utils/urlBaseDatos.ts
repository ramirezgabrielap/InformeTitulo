// Archivo SQLite local con datos simulados (carpeta data/, no se versiona).
// La ruta es relativa a la carpeta del proyecto, desde donde se inicia la app.
// Lo usan prisma.config.ts (migraciones y semilla) y el servidor.
export const URL_BASE_DATOS = 'file:./data/cencompliance.db'
