# CENCOmpliance

Plataforma web de uso local para el área de Licenciamiento Regional de Cencosud S.A. Cruza el inventario de software que entrega SCCM con un catálogo propio que indica, por producto, si está autorizado y si es de pago. También asigna un especialista a cada marca y arma los reportes mensuales para el Comité EETT. El indicador principal es el **% de instalaciones de Pago no autorizadas**.

Es el proyecto de título del Taller de Integración Informática (IPSS). El repositorio no contiene datos reales de Cencosud: la base parte vacía y las pruebas usan datos simulados.

## Qué hace

- **Carga de datos:** recibe el archivo de SCCM en .xlsx o .csv, lo valida fila por fila y lo cruza con el catálogo.
- **Mantenedores:** productos (tipo de pago y autorización), marcas (logo, administración y especialista) y especialistas.
- **Dashboard:** compliance de la última carga, alertas y cambios desde la carga anterior.
- **Reportes:** Productos, Marcas, Especialistas, Gestión y Comité. Cada uno se exporta a PDF, y el de Productos también entrega la matriz para el Comité en XLSX.
- **Bitácora:** registra quién cambió qué y cuándo.
- **Configuración:** usuarios (Administrador y Usuario básico) y parámetros, como el compliance mínimo.

## Requisitos

| Programa | Versión | Para qué |
| --- | --- | --- |
| Windows | 10 u 11 | La plataforma corre en el PC del analista |
| [Node.js](https://nodejs.org) | 26 LTS (incluye npm 11) | Ejecutar el servidor y los comandos |
| Google Chrome | Cualquier versión actual | Generar los PDF de los reportes |
| Git | Cualquier versión actual | Descargar el repositorio |

## Instalación

Los comandos se ejecutan en una terminal, dentro de la carpeta del proyecto.

1. Descargar el repositorio e instalar las dependencias:

   ```powershell
   git clone https://github.com/ramirezgabrielap/InformeTitulo.git CENCOmpliance
   cd CENCOmpliance
   npm install
   ```

2. Crear el archivo de secretos. Se copia la plantilla `.env.local.example` como `.env.local` y se completa `NUXT_APP_SECRET` con una clave al azar de al menos 32 caracteres, que se genera con:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

   `.env.local` no se sube al repositorio. `.env` sí se versiona y solo fija el host y el puerto.

3. Crear la base de datos local (`data/cencompliance.db`) con todas las tablas:

   ```powershell
   npx prisma migrate deploy
   ```

4. Crear la primera administradora. El comando pide nombre, correo y contraseña en la terminal, y la contraseña no se muestra al escribirla. Solo funciona si todavía no existe ningún administrador. Los demás usuarios se crean desde **Configuración → Usuarios**.

   ```powershell
   npm run user:create-admin
   ```

## Uso

Se inicia con un doble clic en **`Start CENCOmpliance.bat`**. El acceso directo compila la aplicación, levanta el servidor y abre el navegador en <http://127.0.0.1:3000> apenas responde. La ventana negra debe quedar abierta mientras se usa la plataforma, y al cerrarla el servidor se detiene.

También se puede iniciar desde la terminal con `npm start`.

El servidor escucha solo en `127.0.0.1`, así que no se puede abrir desde otro equipo de la red.

### Archivo de carga de SCCM

Es un .xlsx (primera hoja) o un .csv con 4 columnas:

| Fecha | Producto | Marca | Instalaciones |
| --- | --- | --- | --- |
| 2026-11-21 | Visor de documentos | Orbisoft | 42 |

- La fecha puede venir como `aaaa-mm-dd`, `dd-mm-aaaa` o `dd/mm/aaaa`, y debe ser la misma en todas las filas.
- Los encabezados no distinguen mayúsculas ni acentos, y aceptan otros nombres de la query de SCCM (por ejemplo `Date`, `Software`, `Fabricante` o `Count`).

Si una fila tiene un error, la carga queda como Fallida: no guarda las instalaciones ni crea productos o marcas, y muestra cada error con su fila y su columna.

### Respaldo

Todos los datos están en la carpeta `data/`, que no se versiona. Para respaldarlos hay que cerrar la plataforma y copiar la carpeta completa.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm start` | Compila y levanta la plataforma en <http://127.0.0.1:3000> |
| `npm run dev` | Modo desarrollo: recarga la pantalla al guardar un archivo |
| `npm test` | Ejecuta las pruebas unitarias |
| `npm run test:coverage` | Ejecuta las pruebas y mide la cobertura de `server/services/` (meta: 70 % de líneas) |
| `npm run user:create-admin` | Crea la primera administradora |
| `npm run db:migrate` | Desarrollo: crea una migración nueva después de cambiar `prisma/schema.prisma` |
| `npx prisma migrate deploy` | Aplica a la base local las migraciones pendientes |

## Tecnologías

- **Nuxt 4** (Vue 3) para las pantallas y la API, en un solo servidor Node.js.
- **SQLite** con **Prisma 7** para la base de datos local.
- **Zod** para validar los datos, compartido entre pantallas y servidor.
- **Tailwind CSS 4** y **shadcn-vue** para el diseño.
- **ECharts** para los gráficos.
- **ExcelJS** y **Papa Parse** para leer y exportar las planillas.
- **puppeteer-core** con el Chrome instalado para generar los PDF.
- **nuxt-auth-utils** para la sesión con cookie cifrada y las contraseñas con hash scrypt.
- **Vitest** para las pruebas.

## Estructura

```
app/            Pantallas (páginas, componentes y composables)
server/
  api/          1. Rutas: reciben la petición y responden
  services/     2. Lógica de negocio: cruce, indicadores, reportes y cierres
  repositories/ 3. Acceso a la base con Prisma, uno por entidad
  middleware/   Exige sesión en toda la API, salvo el login
  utils/        Funciones comunes del servidor
shared/         Esquemas Zod, tipos y funciones que usan pantallas y servidor
prisma/         Modelo, migraciones y el comando de la primera administradora
tests/          Pruebas unitarias y la tabla de casos de prueba
data/           Base SQLite local (no se versiona)
```

Las llamadas siempre van ruta → servicio → repositorio: una ruta nunca usa Prisma directamente.

## Pruebas

Las pruebas cubren la lógica de negocio de `server/services/` y usan una base SQLite en memoria con datos simulados, así que no tocan la base local. Cada caso está descrito, con su entrada, acción y resultado esperado, en [`tests/Casos de prueba.md`](tests/Casos%20de%20prueba.md).

## Documentación del desarrollo

- [`Decisiones de arquitectura y stack.md`](Decisiones%20de%20arquitectura%20y%20stack.md): cada decisión técnica, con su fecha y su motivo.
- [`Reglas de desarrollo.md`](Reglas%20de%20desarrollo.md): reglas de código, estructura, pruebas y commits.
