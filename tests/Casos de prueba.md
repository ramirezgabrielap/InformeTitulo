# CENCOmpliance – Casos de prueba

Tabla de casos para el informe (Rúbrica C5). Cada caso tiene su prueba en `tests/`, y el nombre de la prueba empieza con su código.

Ejecutar: `npm test`. Cobertura de `server/services/` (meta: 60 %): `npm run test:cobertura`.

| Código | Archivo | Entrada | Acción | Resultado esperado |
| --- | --- | --- | --- | --- |
| CP-01 | `baseDatos.test.ts` | Base SQLite en memoria | Crear el cliente con `crearClientePrisma` | `PRAGMA foreign_keys` = 1 |
