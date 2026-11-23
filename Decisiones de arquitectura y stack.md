# CENCOmpliance – Decisiones de arquitectura y stack (08-11-2026)

Resumen de lo acordado al definir el stack tecnológico. Documento completo con justificaciones y alternativas descartadas: https://claude.ai/artifact/XjJrjLfswFygERcen17wpB (versión del 08-11-2026, desactualizada: todavía dice NestJS y PM2. Lo vigente es este archivo).

## Contexto de uso (decidido)
- Uso local: por ahora la plataforma la usa solo la alumna, en su propio PC Windows. No hay otros usuarios ni acceso remoto por VPN en este alcance.
- **PC personal (confirmado 19-11-2026):** la demo corre siempre en el PC personal de la alumna (Windows 11). No hay PC corporativo en este proyecto, así que no aplican restricciones de TI de Cencosud.
- **Solo local (confirmado 19-11-2026):** la plataforma se usa solo desde el PC de la alumna. En este desarrollo no se considera instalarla en otro lugar (servidor, red de Cencosud ni VPN). Se mantiene que el servidor escuche solo en 127.0.0.1 (RNF-05).
- ~~Sin login: la sesión se toma del usuario de Windows con `os.userInfo()` de Node. Si a futuro la usan otros analistas por VPN, se cambiaría a autenticación integrada de Windows (Negotiate/NTLM con node-expose-sspi).~~ Reemplazada el 19-11-2026.
- ~~Sin roles ni administración de usuarios. Se registra una bitácora de uso con el usuario de Windows (RF-12).~~ Reemplazada el 19-11-2026.
- **Login (decidido 19-11-2026):** la plataforma tiene inicio de sesión, construido con el sistema de autenticación del framework (Nuxt, desde el 19-11-2026; antes NestJS). ~~Hay un solo tipo de usuario (sin roles).~~ Desde el 20-11-2026 hay dos roles, Administrador y Usuario básico (ver "Roles"). Al principio, la única usuaria es la alumna.
- **Mecanismo del login: sesión con cookie (decidido 19-11-2026).** ~~Librerías: `@nestjs/passport` + `passport-local` + `express-session`, con sesiones en SQLite.~~ **Con Nuxt (19-11-2026):** se usa `nuxt-auth-utils`. Al iniciar sesión, el servidor entrega una cookie httpOnly sellada (cifrada con una clave secreta del servidor). Cerrar sesión borra esa cookie. Las contraseñas se guardan con hash scrypt (`@adonisjs/hash`, la librería que usa el módulo; ver "Login implementado"). Diferencia con lo anterior: la sesión vive cifrada en la cookie y no en una tabla de SQLite, así que el servidor no puede invalidar una sesión abierta en otro navegador. Con una sola usuaria local es aceptable; si a futuro hiciera falta, se agrega una tabla de sesiones. Motivo: el frontend y la API salen del mismo origen (127.0.0.1, un puerto), así que no hace falta un token. La cookie httpOnly no la puede leer un script de la página, y cerrar sesión es inmediato. JWT quedó descartado: sirve para apps móviles o varias APIs, cuesta revocarlo y es expuesto si se guarda en el navegador.
- **Sección Usuarios (decidido 19-11-2026):** se creará más adelante, para administrar los usuarios de la plataforma. **Creada el 20-11-2026** dentro de Configuración (ver "Configuración → Usuarios").
- La bitácora de uso (RF-12) registra al usuario que inició sesión, no al usuario de Windows (consecuencia del login, 19-11-2026).
- **Datos simulados (confirmado 19-11-2026):** en este desarrollo todos los datos son simulados: archivos SCCM, catálogo, especialistas y usuarios. No se permite usar datos reales de Cencosud para estas pruebas. Los volúmenes de abajo sirven para dimensionar los datos de prueba.
- **Sin semilla (decidido 20-11-2026, decisión de la alumna):** la base de la plataforma parte vacía y los datos se crean desde las pantallas. Los datos simulados solo se inyectan dentro de las pruebas (base en memoria), cuando una prueba los necesita. `prisma/seed.ts` queda vacío.
- **Ubicación de la base de datos (decidido 19-11-2026):** el archivo SQLite y sus archivos WAL van en `CENCOmpliance/data/`. Esa carpeta se excluye en el `.gitignore`. ~~Los datos simulados se generan con un script de semilla (`prisma db seed`), que sí se versiona, para recrear la base desde cero.~~ Sin semilla desde el 20-11-2026 (ver "Sin semilla"). El respaldo con `VACUUM INTO` es opcional: si la base se daña, se recrea vacía con las migraciones. Si a futuro se usan datos reales, la base se movería a `%LOCALAPPDATA%\CENCOmpliance\` con respaldo obligatorio. El proyecto no debe quedar en una carpeta sincronizada por OneDrive mientras el servidor escribe en la base (en el PC actual OneDrive no está activo).
- Volumen (corregido 08-11-2026): cada archivo de la query SCCM trae una fila por producto (producto, marca, cantidad de instalaciones), con un máximo de ~15.000 filas por carga; la suma de instalaciones es ~1.200.000. ~~El historial guarda solo cierres mensuales (última carga de cada mes), al menos 12, es decir ~180.000 filas.~~ Desde el 23-11-2026 se guardan las fotos de todas las cargas (ver "Modelo de las cargas").

## Stack definido
| Componente | Tecnología | Versión |
| --- | --- | --- |
| Framework full-stack | Nuxt en modo SPA (`ssr: false`) (Vue 3 + TypeScript + Vite + servidor Nitro en un solo proyecto); rutas por archivos en `app/pages`, Pinia con `@pinia/nuxt` | Nuxt 4.x (verificar última estable al iniciar) / Vue 3.5.x / TS 6.x |
| UI / estilos | Tailwind CSS + shadcn-vue (Reka UI) + Lucide (`@lucide/vue`) | Tailwind 4.x |
| Tablas y datos | TanStack Table + TanStack Query (adaptadores Vue) | 8.x / 5.x |
| Gráficos | Apache ECharts (vue-echarts) | 6.x |
| Formularios | VeeValidate + Zod (esquemas en la carpeta `shared/` de Nuxt, usados por las pantallas y por el servidor) | 4.x / 4.x |
| Backend / API | Node.js LTS + rutas de servidor de Nuxt (`server/api`), con capas armadas a mano: ruta → service (`server/services`) → repository (`server/repositories`) | Node 26 LTS |
| Autenticación | Sesión con cookie httpOnly sellada: nuxt-auth-utils; hash scrypt con @adonisjs/hash | 0.6.x |
| Ingesta y exportación | ExcelJS (XLSX en streaming), Papa Parse (CSV); PDF: puppeteer-core con el Google Chrome instalado en el PC | última estable |
| Base de datos | SQLite embebida vía better-sqlite3 (archivo local, modo WAL, foreign_keys ON) | 3.53.x |
| ORM | Prisma ORM 7 con @prisma/adapter-better-sqlite3 (instalar explícitamente prisma@7) | 7.x |
| Servidor / despliegue | Ejecución nativa en Windows: el build de Nuxt (`node .output/server/index.mjs`) sirve API + pantallas en un solo puerto, escuchando solo en 127.0.0.1 (RNF-05); se levanta a mano con `npm start` (acceso directo .bat que también abre el navegador) | — |
| Testing | Vitest + @nuxt/test-utils + Vue Test Utils (pantallas y servidor; SQLite en memoria para las pruebas del servidor) | Vitest 4.x |
| Control de versiones | Git + GitHub privado, sin datos reales de Cencosud en el repositorio | Git 2.x |

## Decisiones que cambiaron respecto al borrador inicial
- React → Vue (componentes de archivo único, reactividad integrada, menos código para una sola desarrolladora).
- PostgreSQL → SQLite (una sola usuaria local: sin servidor que instalar ni administrar; PostgreSQL queda como alternativa descartada y como salida futura si hay más usuarios).
- ~~"NestJS o Express" → NestJS.~~ Reemplazada el 19-11-2026.
- **Vue + NestJS → Nuxt (decidido 19-11-2026):** se usa un solo framework full-stack en vez de dos proyectos separados. Las pantallas siguen en Vue 3, y la API se escribe en el mismo proyecto (`server/api`, servidor Nitro). Consecuencias:
  - los esquemas Zod se comparten con la carpeta `shared/` de Nuxt, sin monorepo ni `nestjs-zod`;
  - el login pasa a `nuxt-auth-utils` (sigue siendo sesión con cookie);
  - las pruebas usan solo Vitest (salen Jest y Supertest);
  - Vue Router lo reemplazan las rutas por archivos de Nuxt;
  - la estructura en capas (ruta → service → repository) no viene de fábrica como en NestJS: se mantiene por convención de carpetas.
- **Nuxt en modo SPA (decidido 19-11-2026):** `ssr: false` en `nuxt.config.ts`. El servidor entrega la app y las pantallas piden los datos a la API (`server/api`), igual que en la arquitectura original. Se descartó el SSR porque en una herramienta local con login no aporta (no hay indexación y en 127.0.0.1 la carga es inmediata), y suma complejidad con ECharts, TanStack Table y shadcn-vue (`<ClientOnly>`, `window`, errores de hidratación).
- Node 20 → 26 LTS; Prisma 5 → 7; SheetJS → ExcelJS + Papa Parse; Chart.js/Recharts → ECharts.
- **Tablas STRICT descartadas (decidido 19-11-2026):** Prisma no genera tablas STRICT en SQLite, y además usa tipos (DATETIME, DECIMAL) que STRICT no acepta. Para usarlas habría que editar a mano cada migración. Los tipos ya se validan con Prisma al escribir y con Zod al cargar cada fila. Se mantienen el modo WAL y `foreign_keys ON`.
- **PM2 descartado (decidido 19-11-2026):** el servidor se levanta a mano solo cuando se trabaja con la plataforma. No arranca al prender el PC ni corre 24/7. Se inicia con `npm start` desde un acceso directo `.bat` que también abre el navegador en `http://127.0.0.1:<puerto>`. Motivos: con una sola usuaria frente al PC, si el servidor se cae se nota y se vuelve a abrir, y además `pm2 startup` no funciona en Windows sin herramientas extra.
- **Puerto y arranque (decidido 19-11-2026):** la app usa el puerto **3000** (`http://127.0.0.1:3000`). `npm start` compila (`nuxt build`) y luego levanta el servidor con `node --env-file=.env --env-file=.env.local .output/server/index.mjs`. Compilar en cada inicio tarda unos segundos, pero asegura que siempre corre el código actual (Rúbrica C3: `main` siempre levanta con `npm start`). El host y el puerto están en `.env` (`NITRO_HOST=127.0.0.1`, `NITRO_PORT=3000`; antes `server.env`), que sí se versiona porque no tiene secretos. `npm run dev` usa el mismo host y puerto. El acceso directo es `Start CENCOmpliance.bat`: abre el navegador apenas el servidor responde.
- **Versión inicial (19-11-2026):** Nuxt 4.6.4, Vue 3.5.45 y vue-router 5.5.1, creados con la plantilla `minimal` de `nuxi init`. `@pinia/nuxt` se instala cuando una pantalla necesite estado compartido (YAGNI).
- **Estilos (decidido 19-11-2026):** Tailwind 4.3.5 (plugin `@tailwindcss/vite`), shadcn-vue 2.9 (módulo `shadcn-nuxt`, componentes en `app/components/ui`) y Lucide con el paquete **`@lucide/vue`**, porque `lucide-vue-next` quedó deprecado. shadcn-vue usa el paquete `cn` (de los mismos autores de shadcn) en vez de `clsx` + `tailwind-merge`. Los colores y medidas de `Diseño/css/tokens.css` están en `app/assets/css/main.css` como clases de Tailwind (`bg-surface`, `border-line`, `text-text-2`, `text-blue`...) y las variables de shadcn-vue apuntan a ellos (primary = azul). **Sin modo oscuro**, porque el mockup no lo tiene. Los componentes de shadcn se ajustan a las medidas del mockup al agregarlos (por ejemplo, el botón: 28 px de alto, radio 6, letra 12,5 px).
- **Tipografía desde Google Fonts (decidido 19-11-2026):** Inter y JetBrains Mono se cargan desde Google Fonts, igual que el mockup. Sin internet, la app usa Segoe UI y Consolas.
- **Base de datos (decidido 19-11-2026):**
  - **Versiones:** Prisma 7.10.1 (`prisma`, `@prisma/client` y `@prisma/adapter-better-sqlite3`). npm ya ofrece Prisma 8 como versión candidata (8.0.0-rc), pero se mantiene Prisma 7, como dice el stack.
  - **better-sqlite3:** no se instala aparte. Se usa la copia que trae el adaptador (12.11.1, SQLite 3.53.2), que también funciona con Node 26. Así queda una sola copia.
  - **Archivo:** `data/cencompliance.db`. La ruta está en `server/utils/databaseUrl.ts` y la usan `prisma.config.ts` y el servidor.
  - **Cliente:** el cliente generado va en `server/generated/prisma`. No se versiona: se crea con `npm install` (postinstall) o con `npm run db:generate`.
  - **Pragmas:** `createPrismaClient()` (`server/utils/database.ts`) crea la carpeta `data/` si falta y activa el modo WAL y `foreign_keys ON`. Está probado en desarrollo y en el build de producción.
  - **Scripts:** `db:generate`, `db:migrate` (`prisma migrate dev`) y `db:seed` (`prisma db seed`, con `tsx prisma/seed.ts`).
  - **Sin migraciones todavía:** la primera se crea con el primer modelo (YAGNI).
- **Pruebas (decidido 19-11-2026):**
  - **Versión:** Vitest 4.1.12, con `@vitest/coverage-v8` para la cobertura.
  - **Configuración** (`vitest.config.ts`): las pruebas están en `tests/**/*.test.ts` y corren en entorno Node. La cobertura solo mide `server/services/`, con un umbral de 60 % de líneas (Rúbrica C5).
  - **Comandos:** `npm test` y `npm run test:coverage`.
  - **Base en memoria:** las pruebas del servidor usan `createPrismaClient(':memory:')`.
  - **Pendiente para más adelante:** `@nuxt/test-utils` y Vue Test Utils se instalan cuando haya un composable o un componente con lógica propia que probar (YAGNI).
  - **Casos de prueba:** la tabla está en `tests/Casos de prueba.md`.
- **Layout y páginas (decidido 19-11-2026):**
  - **Layout:** `app/layouts/default.vue` reproduce la estructura del mockup: menú gris fijo de 240 px y el contenido en una hoja blanca con radio 10. ~~Ancho mínimo de 1280 px~~: se quitó el 19-11-2026, porque en ventanas más angostas generaba barras de desplazamiento horizontal y vertical. Ahora la hoja se ajusta al ancho de la ventana.
  - **Componentes comunes** (`app/components/common/`): el menú (`SideMenu.vue`), cada opción del menú (`SideMenuItem.vue`) y el encabezado de página con título y espacio para acciones (`PageHeader.vue`).
  - **Opción activa:** se marca con `aria-current="page"`, que pone NuxtLink.
  - **Íconos:** son equivalentes de Lucide a los SVG del mockup.
  - **Nombres de componentes:** se usan por su nombre, sin la carpeta como prefijo (`components: [{ path: '~/components', pathPrefix: false }]`). Así se escribe `<SideMenu />` y no `<CommonSideMenu />`.
  - **Páginas:** hay una página por opción del menú (10), por ahora solo con el encabezado. Sus URL están en inglés: `/reports/products`, `/catalogs/brands`, `/tools/data-upload`, etc. Las páginas `login` y `users` se crean cuando se diseñen (YAGNI).
  - **Menú sin buscador:** "Buscar… Ctrl K" se eliminó (19-11-2026, decisión de la alumna). El bloque de usuario se programa junto con el login.
- **Login implementado (19-11-2026):** diseño en `../Diseño/specs/spec-login.md`.
  - **Componentes de shadcn-vue:** se agregaron el campo de texto (`ui/input`, que trae la dependencia `@vueuse/core`) y el menú desplegable (`ui/dropdown-menu`, solo las piezas que se usan), ajustados al mockup.
  - **Versiones:** nuxt-auth-utils 0.6.2 y Zod 4.6.7.
  - **Clave de la sesión:** está en `NUXT_APP_SECRET`. La versión actual del módulo ya no usa `NUXT_SESSION_PASSWORD`.
  - **Modelo:** `User` (`id`, `name`, `email` único, `passwordHash`, `isAdmin`, `createdAt`, `updatedAt`). Es la primera migración, `create_user`.
  - **Flujo en capas:**
    - `POST /api/auth/login` (`server/api/auth/login.post.ts`) valida con `shared/schemas/loginSchema.ts`;
    - llama a `authenticate()` (`server/services/auth/authService.ts`), que usa `findUserByEmail()` (`server/repositories/userRepository.ts`);
    - si las credenciales son correctas, guarda en la sesión el id, el nombre, el correo e `isAdmin`. Si no, responde 401.
  - **Cerrar sesión:** usa la ruta del módulo, `DELETE /api/_auth/session`, con `useUserSession().clear()`.
  - **Protección:**
    - de pantallas: `app/middleware/auth.global.ts` manda a `/login` si no hay sesión y, con sesión, saca de `/login`;
    - de la API: `server/middleware/auth.ts` exige sesión en todo `/api/`, salvo el login y las rutas del módulo.
  - **El mismo esquema Zod valida en las dos capas:** en el formulario con `safeParse` y en el servidor. No se instaló VeeValidate, porque con dos campos no hace falta (YAGNI). Se agregará cuando un formulario lo justifique.
  - **Hash de contraseñas:** `server/utils/passwordHasher.ts` usa directamente `@adonisjs/hash` (scrypt), la misma librería y configuración que usa nuxt-auth-utils por dentro. Se usa en vez de `hashPassword`/`verifyPassword` del módulo porque esas funciones solo existen dentro de Nuxt, y las pruebas corren fuera de Nuxt. Así hay un solo hasher para todo.
  - **Conexión compartida:** `getPrisma()` (`server/utils/database.ts`) crea una sola conexión para todo el servidor.
  - **Pruebas:** usan `tests/helpers/createTestDatabase.ts`, que crea una base en memoria y le aplica las migraciones.
  - **Variables de entorno (estándar de seguridad, decidido 19-11-2026):** `.env` se versiona y solo guarda valores fijos que no son secretos (host y puerto). `.env.local` no se versiona y guarda los secretos de esta máquina (`NUXT_APP_SECRET`). La plantilla es `.env.local.example`. `npm start` carga `.env` y luego `.env.local`, y `npm run dev` hace lo mismo con `--dotenv`. El archivo que se carga después tiene prioridad. El `.gitignore` ignora `.env.local` y `.env.*.local`. **Nunca se guardan usuarios ni contraseñas en ningún `.env`** (regla de la alumna, 19-11-2026): los usuarios solo existen en la base de datos.
  - **`npm run db:migrate`:** ahora ejecuta también `prisma generate`, porque Prisma 7 ya no lo hace solo.
- **Usuaria administradora protegida (decidido 19-11-2026):**
  - **Quién es:** la primera usuaria (la alumna) se insertó una sola vez, directo en la base local, con `isAdmin = true` y una contraseña generada al azar que se le entregó. No hay script ni semilla que la cree, y la semilla sigue cargando solo datos simulados.
  - **Qué significa:** nadie puede borrarla ni editarla, y no se le puede cambiar la contraseña desde la plataforma. ~~No es un rol.~~ Desde el 20-11-2026 es el rol Administrador (ver "Roles").
  - **Datos fuera del repositorio:** su correo y su contraseña no quedan en el código, en los `.env` ni en el repositorio.
  - **Si la base se regenera desde cero:** hay que volver a insertarla.
  - ~~Pendiente: aplicar la regla en el servicio de usuarios.~~ Aplicada el 20-11-2026 en `userService.ts` (casos CP-12 y CP-16).
- **Roles (decidido 20-11-2026):** hay dos roles. Reemplaza a "un solo tipo de usuario, sin roles".
  - **Administrador** (`isAdmin = true`): edita la configuración. **Es también una cuenta protegida**: no se puede editar ni borrar, y no se le puede cambiar la contraseña desde la plataforma.
  - **Usuario básico** (`isAdmin = false`): solo puede leer la configuración.
  - **Mantenedores (decidido 20-11-2026):** los dos roles pueden crear, editar y eliminar productos, marcas y especialistas. La restricción de solo lectura del Usuario básico aplica únicamente a Configuración. Por eso las rutas de los mantenedores no usan `requireAdmin()`: les basta la sesión.

  Se mantiene el campo booleano `isAdmin`, sin enum ni tabla de roles (YAGNI con dos roles), así que no hizo falta una migración nueva. El administrador crea **solo usuarios básicos**: ningún formulario crea administradores. Hoy la única administradora es la alumna.
- **Configuración → Usuarios (decidido 20-11-2026):** diseño en `../Diseño/specs/spec-configuracion.md`.
  - **API** (`server/api/settings/users/`):
    - `GET` lista los usuarios (cualquier sesión);
    - `POST` crea, `PUT /:id` edita y `DELETE /:id` borra. Estas tres exigen administrador, con `requireAdmin()`.
  - **Servicio** (`server/services/users/userService.ts`): aplica las reglas. Un administrador no se edita ni se borra, y el correo no se repite. ~~Lanza `UserError` con un motivo (`notFound`, `protected`, `emailInUse`), y `toUserHttpError()` lo traduce a 404, 403 o 409.~~ Desde el 20-11-2026 lanza `ServiceError` (ver "Errores de los servicios").
  - **Esquemas compartidos** (`shared/schemas/userSchema.ts`):
    - la contraseña tiene mínimo 8 caracteres, con al menos una letra y un número;
    - siempre se escribe dos veces, y la confirmación debe coincidir;
    - al editar, la contraseña es opcional.
  - **Nombres y orden (20-11-2026):**
    - `shared/utils/formatPersonName.ts` guarda los nombres con mayúscula inicial y deja en minúscula las partículas (de, del, la, las, los, y). Se aplica en el esquema, así que vale igual en la pantalla y en el servidor.
    - `getUsers()` ordena con `localeCompare` en español, porque SQLite ordena por código de carácter y dejaba al final los nombres en minúscula o con acento.
    - Los nombres que ya estaban guardados se corrigieron una vez ("juan Dinamarca" → "Juan Dinamarca").
  - **Pantallas:** el listado se pide con `useFetch`. TanStack Query se agregará cuando una pantalla lo necesite (YAGNI).
  - **Componentes:**
    - de shadcn-vue se agregó el modal (`ui/dialog`, solo las piezas que se usan), ajustado a la §3.5 de la spec de mantenedores;
    - componentes comunes nuevos: `ConfirmDialog` (confirmación de eliminar), `AppToast` con `useToast` (aviso "Cambios guardados") y `RoleBadge`.
  - **Limitación aceptada:** si se borra un usuario que tiene la sesión abierta en otro navegador, esa sesión sigue activa hasta que la cierre o venza la cookie, porque la sesión vive en la cookie (ver "Mecanismo del login").
- **Parámetros configurables (decidido 20-11-2026, para más adelante):** los valores que puedan cambiar (máximos, umbrales, por ejemplo el 90 % de compliance del Dashboard) **no van fijos en el código**. Van en Configuración, guardados en la base, y solo un administrador los edita. Cuando aparezca el primero se crea su modelo (por ejemplo, una tabla `Setting`) y su subsección en Configuración.
- **Modelo de los mantenedores (decidido 20-11-2026):** diseño en `../Diseño/specs/spec-estructura-mantenedores.md`. Normalizado a 3FN:
  - `Specialist`: `id`, `name`, `lastName`, `email` (único). ~~`networkUser`~~ se quitó (decisión de la alumna).
  - `Brand`: `id`, `name` (único), `administration` (enum `Administration`: Administra Licen / Marca Externa), `specialistId` (FK opcional a `Specialist`) y `logo` (opcional).
  - `Product`: `id`, `name` (único), `brandId` (FK obligatoria a `Brand`), `paymentType` (enum `PaymentType`: Free / Freemium / Pago / Incluido), `authorization` (enum `Authorization`: Autorizado / No autorizado) e `installations`. El tipo de pago y la autorización quedan vacíos mientras el producto está pendiente de clasificación.
  - **Todas las tablas** llevan `createdAt` y `updatedAt`, igual que `User`.
  - **No se guarda lo que se puede calcular**, porque se podría contradecir y rompería la 3FN: la administración "Gratuita" (todos los productos de la marca son Free), la cantidad de productos por marca, las marcas de cada especialista y el estado "pendiente de clasificación".
  - **Listas fijas como enums de Prisma** y no como tablas aparte, porque son valores cortos que no cambian (YAGNI).
  - **Eliminar un especialista (20-11-2026, decisión de la alumna):** sus marcas quedan sin especialista, aunque sean de Administra Licen. Lo hace la base con `ON DELETE SET NULL`. Esas marcas se ven en la alerta "Marcas sin especialista" del Dashboard.
  - **Eliminar una marca con productos (20-11-2026, decisión de la alumna):** no se puede. El servicio responde 409 con "La marca tiene productos. Elimínalos o muévelos a otra marca antes de eliminarla." y la base también lo impide (`ON DELETE RESTRICT`).
  - **`installations` queda en el producto por ahora.** Al construir la Carga de datos se decide si pasa a calcularse desde la última carga.
- **Modelo de las cargas (aprobado 23-11-2026, decisión de la alumna):** lo necesitan los reportes Productos, Gestión y Comité, que comparan cargas. Reglas de negocio en `../Diseño/specs/spec-carga-datos.md`, sección "Fecha de los datos".
  - `DataUpload` (Carga): `id`, `dataDate` (fecha de los datos; ~~leída del nombre del archivo~~ desde el 23-11-2026, leída de la columna Fecha del archivo), `uploadedAt` (fecha y hora de subida, solo para Ver detalle), `fileName`, `fileHash` (para avisar si el archivo es idéntico a otra carga), `status` (enum `DataUploadStatus`: Exitosa / Fallida / Eliminada), `userId` (FK a `User`, quién la cargó) y `createdAt`.
  - `UploadedInstallation` (foto de la carga): `id`, `dataUploadId` (FK), `productId` (FK) e `installations`, con único (`dataUploadId`, `productId`). Unas 15.000 filas por carga.
  - **Fecha repetida:** el servicio impide dos cargas **exitosas** con la misma `dataDate`. No es un índice único en la base, porque una carga Eliminada puede compartir la fecha con una nueva.
  - **El cierre mensual se calcula y no se guarda** (3FN): es la carga exitosa con la `dataDate` más reciente de cada mes. "Última carga" y "carga anterior" se ordenan siempre por `dataDate`.
  - **Clasificación actual:** el tipo de pago y la autorización siguen en `Product`, y los reportes los aplican a las instalaciones de cada foto. Si se reclasifica un producto, también cambian los cierres pasados. Se acepta por simplicidad (KISS).
  - **Se guardan las fotos de todas las cargas**, no solo las de los cierres, porque Productos compara las 2 últimas aunque sean del mismo mes. Reemplaza a "el historial guarda solo cierres mensuales (~180.000 filas)" del contexto de uso.
  - **Migración:** `20261123150947_create_data_uploads` (enum `DataUploadStatus`: `SUCCEEDED`, `FAILED`, `DELETED`). No vuelve a crear `Product`, así que su nombre conserva `COLLATE NOCASE`. Al eliminar un producto desde el mantenedor también se borran sus filas en las fotos (`ON DELETE CASCADE`), para que eliminar siga funcionando como antes.
  - **Sin cargas simuladas (23-11-2026, decisión de la alumna):** con la Carga de datos terminada, se borraron de la base local las 14 cargas simuladas, sus 4.510 productos y sus 15 marcas (quedan usuarios y especialistas; respaldo en `data/respaldos/`), y se eliminaron `prisma/seedUploads.ts` y `npm run db:seed-uploads`. Los datos entran solo por la Carga de datos.
  - ~~**Cargas simuladas (23-11-2026, pedido de la alumna):**~~ mientras no exista la Carga de datos, `npm run db:seed-uploads` (`prisma/seedUploads.ts`) crea 14 cargas a partir de los productos de la base local: un cierre por mes del 28-11-2025 al 28-10-2026 y dos cargas en noviembre de 2026 (03-11 y 17-11). La última coincide con `Product.installations`. Hacia atrás, las instalaciones varían hasta ±6 % (35 % de los productos sin cambios), las de Pago no autorizado eran algo mayores (para que el indicador baje con el tiempo) y ~3 % de los productos aparecen recién en alguna carga. Si hay poco Pago no autorizado, marca algunos productos de Pago como No autorizados hasta llegar a ~5 % de sus instalaciones. Usa una semilla fija, así que siempre genera lo mismo, y al volver a correrlo reemplaza solo las cargas simuladas (archivo "Simulado Reporte Comité …"). Solo escribe en la base local (`data/`).
  - **Columnas del archivo SCCM (23-11-2026, decisión de la alumna):** el archivo trae 4 columnas: **Fecha** primero (ajuste del 23-11-2026) y las otras 3, cuyos encabezados dependen de cómo se arme la query en SCCM. Se acepta cualquiera de estos nombres por columna, mezclados entre sí y en cualquier orden:
    - producto: `Software`, `Product` o `Producto`;
    - marca: `Fabricante`, `Brand` o `Marca`;
    - instalaciones: `Cantidad` o `Count`.
  - ~~**Marca que no existe en el catálogo:** se crea como Marca Externa y sin especialista.~~ Ajustado el mismo día (ver "Ajustes a la Carga de datos").
  - **Ajustes a la Carga de datos (23-11-2026, decisión de la alumna):**
    - **sin carga inicial:** todas las cargas son fotos de un día; se suben en cualquier orden y los cálculos tienen que dar lo mismo. Todo lo que depende del orden (última, anterior, nuevos/ausentes, cierre mensual) se calcula por `dataDate` al leer;
    - **la fecha va en la columna Fecha**, primera columna del archivo; ya no se lee del nombre. El nombre del archivo deja de mostrarse;
    - **marca nueva = pendiente de clasificación:** la carga la crea sin administración ni especialista. Requiere que `Brand.administration` acepte vacío (migración);
    - **qué creó cada carga:** Ver detalle marca con un ícono los productos y las marcas que creó esa carga. Hay que guardar en `Product` y `Brand` la carga que los creó;
    - **modal de producto nuevo** sin el campo Instalaciones;
    - **formato de la columna Fecha:** encabezado `Fecha` o `Date`; valores `dd-mm-aaaa`, `dd/mm/aaaa` o `aaaa-mm-dd`, con o sin hora (se ignora), o celda de fecha en .xlsx;
    - **una sola fecha por archivo:** todas las filas traen la misma; otra fecha en una fila es un error;
    - **carga fallida = al menos un error** en cualquier fila (una fila sin producto también hace fallar la carga, confirmado el 23-11-2026). No guarda foto ni crea productos ni marcas; se guardan sus errores (fila, columna, problema) para Ver detalle;
    - **eliminar una carga** borra también los productos y marcas que creó; se bloquea si alguno viene en otra carga exitosa (el modal dice cuál y en qué carga). Una carga que no creó nada se elimina siempre;
    - **`fileName` se mantiene** en `DataUpload`, pero no se muestra en la plataforma;
    - **clasificación uno a uno** en los mantenedores; sin clasificación masiva por ahora;
    - **las cargas simuladas y los productos de prueba de la base local se mantienen** hasta que la alumna pida borrarlos;
    - **marcas pendientes en Marcas y en el reporte Marcas:** se definen después; por ahora solo se asegura que esas pantallas no fallen con una marca sin administración.
  - ~~**`Product.installations`:** queda igual a la última foto, así que se quitará al programar la Carga de datos.~~ Quitado el 23-11-2026 (ver la línea siguiente).
  - **Lectura de la última foto (23-11-2026):** migración `20261123200000_products_and_brands_from_uploads`: quita `Product.installations`, deja `Brand.administration` opcional y agrega `createdInUploadId` (la carga que creó el producto o la marca, `ON DELETE SET NULL`) a `Product` y `Brand`. Vuelve a crear `Product` conservando `COLLATE NOCASE`. `dataUploadRepository.findLatestSucceededUploadId()` entrega la carga exitosa con la `dataDate` más reciente (a igual fecha, la de mayor id), y `uploadedInstallationRepository` suma las instalaciones de esa foto (total, por marca y por producto). Sin cargas exitosas, todo da 0. Desde ahí leen los reportes Marcas y Especialistas y el mantenedor de Productos (indicadores y columna Instalaciones). Una marca sin administración se ve con la pastilla gris "Pendiente" (cómo se clasifica se define después). Pruebas: helper `tests/helpers/addUploadedInstallations.ts`.
- **Carga de datos: servidor (23-11-2026):**
  - **Lectura del archivo** (`server/utils/readSpreadsheet.ts`): .csv con Papa Parse (separador detectado solo; se lee como UTF-8 y, si no lo es, como Windows-1252, que es como guarda Excel en español) y .xlsx con ExcelJS (primera hoja; celdas de fecha, número, fórmula o texto enriquecido). Otro formato o un .xlsx dañado da `invalidFile`.
  - **Validación** (`server/services/dataUploads/uploadFileParser.ts`): encabezados sin distinguir mayúsculas ni acentos; errores por fila y columna (fila 1 = encabezados); los productos que solo cambian en mayúsculas se unen sumando instalaciones (se queda la marca de la primera fila). La huella (`fileHash`) es un SHA-256 de las filas ya unidas y ordenadas, **sin la fecha**, para avisar "idéntico" aunque cambie la fecha o el orden.
  - **Servicio** (`dataUploadService.ts`): los productos se unen con el catálogo sin distinguir mayúsculas y las marcas sin distinguir mayúsculas ni acentos (igual que el mantenedor de Marcas). Una carga con errores se guarda **Fallida** con sus errores en la tabla `DataUploadError` (migración `20261123210000_create_data_upload_errors`) y sin foto. Una exitosa se guarda en una sola transacción: crea las marcas y productos nuevos (con `createdInUploadId`) y la foto, en lotes de 500. Los bloqueos (sin fecha, fecha futura, fecha con carga exitosa) se revisan antes de guardar y no dejan registro.
  - **Eliminar:** marca la carga como Eliminada y borra los productos que creó y las marcas que creó y quedaron sin productos. Se rechaza si una carga que no es esa (y es exitosa) trae alguno de esos productos o un producto de esas marcas.
  - **API** (`server/api/tools/data-uploads/`): `GET` historial por páginas (`status`, `month` aaaa-mm), `GET months`, `GET latest` (bloque Última carga), `POST preview` (revisión previa, no guarda), `POST` (guarda), `GET /:id` (detalle), `GET /:id/installations` (foto de a 20, con búsqueda) y `DELETE /:id`. El archivo llega como `multipart/form-data` en el campo `file`.
- **Carga de datos: pantalla (23-11-2026):** `DataUploadManager` (en `app/components/tools/`) arma la vista con `LatestUploadCard` (variantes exitosa, fallida y sin cargas), `UploadsTable` (ícono de ojo para Ver detalle; Filas "—" en cargas fallidas o eliminadas), `NewUploadDialog` (arrastrar o elegir el archivo; la revisión previa llama a `POST preview` y Cargar datos queda deshabilitado si hay bloqueo) y `UploadDetailDialog` (780 px; foto de a 20 con búsqueda, íconos de producto o marca creados por la carga y botón Eliminar solo en cargas exitosas, que abre el `ConfirmDialog` común). `UploadStatusBadge`: Exitosa azul, Fallida naranja, Eliminada gris sin punto. `ListToolbar` acepta ahora un título y la búsqueda es opcional; `TablePagination` acepta un tamaño de página fijo (`is-page-size-fixed`).
- **Errores de los servicios (decidido 20-11-2026):** todos los servicios lanzan `ServiceError` (`server/services/serviceError.ts`) con un motivo, y `toHttpError()` (`server/utils/toHttpError.ts`) lo traduce: `notFound` → 404, `protected` → 403, `emailInUse` → 409 y `brandNotAssignable` → 400. Reemplaza a `UserError` y `toUserHttpError()`, para no repetir una clase y un traductor por cada entidad (Rúbrica C4, sin duplicación). Por la misma razón se extrajeron `compareSpanish()` (`server/services/compareSpanish.ts`, el orden en español que usan todos los listados) y los campos de persona (`shared/schemas/personFields.ts`: nombre con `formatPersonName` y correo), que comparten usuarios y especialistas.
- **Especialistas: servidor (decidido 20-11-2026):**
  - **API** (`server/api/catalogs/specialists/`): `GET` lista, `GET indicators` entrega los 4 indicadores, `POST` crea, `PUT /:id` edita y `DELETE /:id` elimina. Todas piden solo la sesión (ver "Roles").
  - **Esquema** (`shared/schemas/specialistSchema.ts`): nombre y apellido con `formatPersonName`, correo y `brandIds`, la lista de marcas a cargo.
  - **Servicio** (`server/services/specialists/specialistService.ts`):
    - el correo no se repite entre especialistas;
    - solo se asignan marcas que existen y no son gratuitas;
    - al guardar, la lista de marcas reemplaza a la anterior: las que se quitan quedan sin especialista y las que eran de otro especialista pasan a este;
    - la lista se ordena en español por nombre y apellido.
  - **Marcas no gratuitas:** la regla vive en un solo lugar, `brandRepository.ts`. Una marca es no gratuita si no tiene productos, o si tiene alguno que no sea Free, incluidos los pendientes de clasificación. `GET /api/catalogs/brands/assignable` entrega esas marcas para el selector del modal.
- **Marcas: servidor (decidido 20-11-2026):**
  - **API** (`server/api/catalogs/brands/`): `GET` lista, `GET indicators` entrega los 4 indicadores, `POST` crea, `PUT /:id` edita, `DELETE /:id` elimina y `GET assignable` entrega las marcas no gratuitas para el modal de Especialistas. Todas piden solo la sesión.
  - **Esquema** (`shared/schemas/brandSchema.ts`): nombre, administración (Administra Licen o Marca Externa) y `specialistId`, que puede ir vacío. El logo se sube aparte.
  - **Servicio** (`server/services/brands/brandService.ts`):
    - el nombre no se repite, sin importar mayúsculas ni acentos ("NUBETEC" choca con "Nubetéc");
    - Administra Licen exige especialista y Marca Externa no; el especialista tiene que existir;
    - "Gratuita" se calcula: la marca tiene productos y todos son Free. A una marca gratuita no se le guarda especialista;
    - indicadores: marcas registradas, gratuitas, Administra Licen y Marca Externa (estas dos sin contar las gratuitas) y especialistas a cargo (distintos);
    - la lista se ordena en español y trae la cantidad de productos de cada marca.
  - **Pantalla (20-11-2026):** `BrandsCatalog` con `AdministrationBadge` (punto azul para Administra Licen, gris para Marca Externa y pastilla gris sin punto para Gratuita). El filtro Administración trata "Gratuita" como una opción más, y "Sin especialista" solo muestra marcas no gratuitas. La cifra de Productos lleva a `/catalogs/products?brand=<id>`; Productos leerá ese filtro cuando se construya.
  - **Modal (20-11-2026):** `BrandFormDialog` usa `SegmentedControl` (`app/components/common/`, botones con `role="radio"`) para Administración y un select nativo para Especialista. La pantalla avisa "Elige un especialista." en Administra Licen antes de enviar, y el servidor vuelve a validarlo. En una marca gratuita, Administración es de solo lectura y Especialista queda desactivado.
- **Productos: servidor (decidido 20-11-2026):**
  - **API** (`server/api/catalogs/products/`): `GET` lista por páginas, `GET indicators` entrega los 4 indicadores, `POST` crea, `PUT /:id` edita y `DELETE /:id` elimina. Todas piden solo la sesión.
  - **Paginación, búsqueda, filtros y orden se hacen en la base**, no en el navegador, porque el catálogo llega a ~15.000 productos. `GET` recibe `page`, `pageSize` (25, 50 o 100), `search`, `brandId`, `paymentType`, `authorization`, `classification` (`classified` o `pending`) e `isDescending`, y responde `{ rows, total }`. El esquema es `productListQuerySchema`.
  - **Búsqueda:** por nombre del producto o de la marca. SQLite ignora mayúsculas solo en letras sin acento, y el orden por nombre es el de la base: con acentos puede diferir del orden en español que usan Marcas y Especialistas. Se acepta porque los nombres de software casi nunca llevan acentos.
  - **Pendiente de clasificación:** al producto le falta el tipo de pago o la autorización. Crear o editar desde el modal exige los dos.
  - ~~**Nombre único exacto:** coincide con el nombre que trae SCCM, así que no se comparan mayúsculas ni acentos como en Marcas.~~
  - **Nombre sin distinguir mayúsculas (20-11-2026, decisión de la alumna):** con datos reales, el orden de la base ponía "AWB" y "AX88772C" antes que "Access". La migración `20261120190000_product_name_nocase` define `Product.name` con `COLLATE NOCASE`. Así se ordena y se compara sin distinguir mayúsculas, y "podman" choca con "Podman" (los acentos sí se siguen distinguiendo). Prisma no modela la intercalación en SQLite: si una migración futura vuelve a crear la tabla `Product`, tiene que conservar `COLLATE NOCASE`.
  - **Para la Carga de datos:** el archivo SCCM sin procesar trae nombres que solo cambian en mayúsculas ("Podman" y "podman", "EPSON Scan PDF EXtensions" y "EPSON Scan PDF Extensions"). La carga debe unirlos en un solo producto y sumar sus instalaciones.
  - **Instalaciones:** no se editan desde el mantenedor. Un producto nuevo parte con 0 y al editar se conservan.
  - **Pantalla (20-11-2026):** `ProductsCatalog` pide cada página al servidor, y cualquier cambio de búsqueda, filtro, orden o tamaño de página vuelve a la página 1. La búsqueda espera 300 ms después de la última tecla antes de consultar. El filtro Marca parte con `?brand=<id>`, que es el link que viene desde la cifra de Productos en Marcas. `AuthorizationBadge`: Autorizado en azul, No autorizado en naranja y Pendiente en gris. Las etiquetas Free, Freemium, Pago, Incluido, Autorizado y No autorizado están en `app/utils/productLabels.ts`.
  - **Modal (20-11-2026):** `ProductFormDialog` usa `NativeSelect` (`app/components/common/`, que ahora usa también el modal de Marca) para Marca y `SegmentedControl` para Tipo de pago y Autorización. Instalaciones es de solo lectura. Un producto nuevo parte sin tipo de pago ni autorización elegidos, para que se elijan a propósito; el mockup los traía marcados como Pago y Autorizado.
- **Mantenedores: piezas comunes de pantalla (20-11-2026):** `StatsStrip` (franja de indicadores), `ListToolbar` (buscador, filtros, "Limpiar filtros" y "N coincidencias"), `FilterSelect` (filtro con borde punteado) y `TablePagination`, todas en `app/components/common/`. Las apoyan `usePagination` (corta la lista en páginas de 25, 50 o 100), `getPageItems` (los números del paginador, con … en los saltos), `matchesSearch` (busca sin distinguir mayúsculas ni acentos) y `formatNumber` (formato chileno: 1.234 y 1,5). En Especialistas la búsqueda, el filtro, el orden y la paginación se hacen en la pantalla, porque son pocos registros. En Productos se harán en el servidor (spec §10). Los tipos de las filas están en `shared/types/catalogs.ts`.
  - **Modales (20-11-2026):** `ChipMultiSelect` (`app/components/common/`) es la selección múltiple en chips: muestra una lista de sugerencias que se filtra al escribir, se maneja con las flechas y Enter, y Retroceso quita el último chip. La lista va dentro del modal y no flotando, porque el modal recorta lo que sobresale. `useFormActions` (`app/composables/`) reúne lo que repetían los mantenedores: abrir el formulario, guardar, refrescar la lista, mostrar el error del servidor y el aviso "Cambios guardados". Configuración → Usuarios también pasó a usarlo.
  - **Llamadas a `runAction` (20-11-2026):** la petición se guarda primero en una constante (`const request = () => $fetch(...)`) y después se pasa a `runAction`. Si el `$fetch` se escribe directo dentro de `runAction(() => $fetch(...))`, TypeScript intenta calzar la ruta tipada de Nitro con el tipo que espera `runAction` y falla con "Excessive stack depth" (pasaba con los DELETE de Usuarios y Especialistas). La aplicación funcionaba igual; el error solo aparecía en `vue-tsc`.
- **Logos de las marcas (decidido 20-11-2026):**
  - Se suben desde el modal de Marca y se guardan en `app/assets/logos/`, carpeta que **sí se versiona** en git (decisión de la alumna).
  - En `Brand.logo` se guarda solo el nombre del archivo: `<id de la marca>.<extensión>`.
  - Se muestran con la ruta `GET /api/catalogs/brands/:id/logo`, que lee el archivo cada vez que se pide. Motivo: Nuxt solo incluye en la compilación los archivos de `assets` que el código importa al compilar, así que un logo subido después no se vería sin volver a compilar.
  - Se aceptan PNG, JPG y WebP de hasta 500 KB. SVG no, porque puede traer scripts.
  - Al reemplazar el logo se borra el archivo anterior, y al eliminar la marca se borra su archivo.
  - **Implementación (20-11-2026):** `brandLogoService.ts` reconoce el tipo por los primeros bytes del archivo y no por su nombre ni por lo que declara el navegador. Rutas: `PUT /api/catalogs/brands/:id/logo` (multipart, campo `logo`), `DELETE` para quitarlo y `GET` para verlo, con `Cache-Control: no-store`. Los archivos se leen y escriben solo en `server/utils/logoStorage.ts`, y las pruebas usan una carpeta temporal.
  - **En el modal:** el logo elegido se sube después de guardar la marca, porque una marca nueva todavía no tiene id. La pantalla revisa el tipo y el peso antes de enviarlo. En la tabla y en el modal, `BrandLogo` muestra el logo o el cuadrado gris con la inicial.
- **Nombres en inglés (decidido 19-11-2026, regla de la alumna):** todo archivo, carpeta, variable, función, tipo y componente del código va en inglés. También las páginas y sus URL, las rutas de la API, los modelos de Prisma y los scripts de npm. Siguen en español los textos de pantalla, los comentarios, las descripciones de las pruebas y los .md. La tabla de equivalencias del dominio (Producto → `Product`, Marca → `Brand`, Mantenedores → `catalogs`…) está en `Reglas de desarrollo.md` §5. Se renombró lo ya hecho:
  - `servidor.env` → `server.env` (luego pasó a `.env`, 19-11-2026);
  - `Iniciar CENCOmpliance.bat` → `Start CENCOmpliance.bat`;
  - `baseDatos.ts` / `urlBaseDatos.ts` → `database.ts` / `databaseUrl.ts`;
  - los scripts `db:generar`, `db:migrar`, `db:semilla` y `test:cobertura` → `db:generate`, `db:migrate`, `db:seed` y `test:coverage`.
- **Scripts de instalación autorizados (19-11-2026):** npm 11 pide autorizar los paquetes que ejecutan scripts al instalarse. Quedaron autorizados en `allowScripts` de `package.json`: better-sqlite3, prisma, @prisma/engines y esbuild. Están fijados por versión, así que al actualizarlos hay que volver a autorizarlos (`npm install-scripts approve <paquete>`).
- Docker descartado: Docker Desktop requiere suscripción pagada en empresas de más de 250 empleados (argumento coherente con un área de licenciamiento).
- ~~Exportación solo en XLSX (decidido 08-11-2026): el PDF ya no es necesario, por lo que PDFKit sale del stack.~~ Reemplazada el 19-11-2026.
- **Exportación a PDF en todos los reportes (decidido 19-11-2026):** los 5 reportes de la sección Reportes (Productos, Marcas, Especialistas, Gestión y Comité) deben poder exportarse a PDF. El XLSX se mantiene y se exporta desde otra sección. ~~La herramienta para generar el PDF está por definir.~~
- **Herramienta de PDF: puppeteer-core + Google Chrome (decidido 19-11-2026).** El backend abre el Chrome instalado en el PC en modo headless (`channel: 'chrome'`), carga la vista del reporte y la imprime a PDF. Así el PDF queda igual a la pantalla, con los gráficos ECharts, la paleta y la tipografía. Se usa `puppeteer-core`, que no descarga su propio Chromium (~170 MB). Cada reporte necesita una versión para imprimir (CSS `@media print`) que reutiliza sus componentes. Se descartaron Edge (decisión de la alumna) y pdfmake, porque obliga a armar cada reporte dos veces, en pantalla y en código, y a generar los gráficos aparte.
- **Librería de gráficos: Apache ECharts 6 con el wrapper `vue-echarts` (confirmado 20-11-2026, decisión de la alumna).** Se eligió después de ver los mismos gráficos (el donut del reporte Marcas y la línea de 12 cierres del reporte Comité) dibujados con ECharts, Chart.js y Unovis. Motivos:
  - **Licencia:** Apache 2.0, proyecto de la Apache Software Foundation. Se puede usar en una empresa sin pagar. Para un área de Licenciamiento sería incoherente depender de una librería mal licenciada (el mismo argumento con el que se descartó Docker Desktop).
  - **Trae listo lo que piden los reportes:** donut con realce del segmento al pasar el mouse y texto al centro, línea con ejes y puntos, tooltips y leyendas, sin programarlos a mano (KISS).
  - **PDF:** puede dibujar en SVG, así el PDF que imprime Chrome con puppeteer queda vectorial e igual a la pantalla.
  - **Encaja con el stack:** `vue-echarts` lo usa como componente de Vue 3, tiene tipos de TypeScript propios y permite importar solo los gráficos que se usan (`echarts/core`), lo que reduce su peso, que es el mayor de las opciones.
  - **Alternativas descartadas:**
    - Chart.js (MIT): más simple, pero dibuja solo en canvas, así que en el PDF el gráfico queda como imagen. Además, el texto del centro del donut y los ejes a medida se programan a mano.
    - Unovis (Apache 2.0, usado por los gráficos de shadcn-vue): trae menos tipos de gráfico, tiene una comunidad más chica y pide más código para tooltips y estilos.
    - ApexCharts: desde la versión 5 dejó la licencia MIT, y las empresas con más de USD 2 millones de ingresos pagan una licencia comercial por desarrollador cada año. Cencosud cae en ese caso.
    - Highcharts: licencia comercial pagada para uso en empresas.
    - D3: de bajo nivel, cada gráfico se programa desde cero.
    - Recharts: solo funciona con React.
  - **Uso (20-11-2026):** ECharts 6.1.0 y vue-echarts 8.3.2. `app/plugins/echarts.client.ts` registra solo los gráficos que se usan (hoy el de torta), el tooltip y el dibujo en SVG, y deja el componente `<VChart>` disponible en toda la app. El estilo oscuro del tooltip, igual al del mockup, está en `app/utils/chartTooltip.ts`.
- **Reporte Marcas (20-11-2026):** diseño en `../Diseño/specs/spec-reportes-marcas-especialistas.md` §2.
  - **API:** `GET /api/reports/brands` → `getBrandReport()` (`server/services/reports/brandReportService.ts`). Entrega el total de marcas; las de Administra Licen, Marca Externa y Gratuita (las dos primeras sin contar las gratuitas); las no gratuitas sin especialista, y el Top 10 de marcas por instalaciones de productos de Pago.
  - **Reglas:** reutiliza `listBrands()`, que ya calcula si una marca es gratuita. Las instalaciones de Pago por marca salen de `sumInstallationsByBrand()` (`productRepository.ts`), que agrupa en la base. Los productos pendientes de clasificación no cuentan como Pago. En el Top 10 no entran marcas sin instalaciones de Pago, y un empate se ordena por nombre en español.
  - **Pantalla:** `BrandsReport` arma la página con `StatsStrip`, `ReportCard` (marco de cada sección), `BrandAdministrationChart` (donut de ECharts con el % de Licenciamiento al centro y la leyenda al lado) y `TopPaidBrandsTable` (con `ProportionBar`, la barra de proporción respecto de la marca #1).
  - **Piezas comunes ajustadas:** `StatsStrip` ahora acepta un ícono por indicador, cifras más grandes (`is-large`, 28 px, para los reportes), un texto antes de la cifra destacada (`lead`) y tantas columnas como indicadores. `formatPercent` pasó de `ProductsCatalog` a `app/utils/formatNumber.ts` para reutilizarlo.
  - **Pendiente:** el botón Exportar PDF se agrega después, junto para los 5 reportes.
- **Barras horizontales en HTML/CSS (decidido 20-11-2026, decisión de la alumna):** las barras de los reportes (Carga por especialista, Top 15 de Productos y barras de proporción de las tablas) se hacen en HTML/CSS y no con ECharts. Son filas de tabla con nombre, barra, cifra y %, así que se alinean con las tablas, se ven igual que el mockup y salen nítidas en el PDF. ECharts queda para el donut y la línea de Comité. El tooltip de estas barras es `ChartTooltip` (`app/components/common/`) con `useChartTooltip`, del mismo estilo que el de ECharts.
- **Reporte Especialistas (20-11-2026):** diseño en `../Diseño/specs/spec-reportes-marcas-especialistas.md` §1.
  - **API:** `GET /api/reports/specialists` → `getSpecialistReport()` (`server/services/reports/specialistReportService.ts`). Por especialista entrega nombre, correo, cantidad de marcas e instalaciones de Pago de esas marcas. También entrega los especialistas sin marcas, el total de marcas asignadas y el total de instalaciones de Pago.
  - **Reglas:** reutiliza `getSpecialists()`, que ya ordena por nombre en español, y `sumInstallationsByBrand()`. Ordena de más a menos marcas; en un empate se mantiene el orden por nombre.
  - **Pantalla:** `SpecialistsReport` arma la página con `StatsStrip`, `SpecialistLoadChart` (barras pareadas: marcas asignadas en azul e instalaciones "Pago" en azul oscuro, cada columna con su escala) y `SpecialistsDetailTable`. `SpecialistName` (avatar con iniciales y la etiqueta "Sin marcas") se usará también en Gestión.

## Pendientes técnicos
- ~~Definir la implementación del login con el sistema de autenticación de NestJS.~~ Resuelto el 19-11-2026: sesión con cookie con nuxt-auth-utils (ver Contexto de uso).
- ~~Definir si Nuxt corre con SSR o en modo SPA.~~ Resuelto el 19-11-2026: modo SPA.
- Actualizar los diagramas C4 al cambio a Nuxt: en el nivel 2, la app Vue y la API quedan como partes de una aplicación Nuxt; en el nivel 3, los componentes pasan de "NestJS Controller" a rutas de servidor de Nuxt (19-11-2026). Además: en el nivel 2 sacar `os.userInfo()` y el sistema externo Windows; en el nivel 3, `BitacoraService` registra al usuario que inició sesión, no al de Windows; en el nivel 2, la API genera XLSX y PDF (puppeteer-core + Chrome) y se quita "gestionado por PM2" (19-11-2026).
- ~~Elegir la herramienta para exportar los reportes a PDF.~~ Resuelto el 19-11-2026: puppeteer-core + Google Chrome.
- ~~Confirmar que el PC corporativo tiene Google Chrome y permite el modo headless.~~ Resuelto el 19-11-2026: no hay PC corporativo. El PC personal tiene Google Chrome 157 instalado (`C:\Program Files\Google\Chrome\Application\chrome.exe`).
- ~~Verificar que better-sqlite3 tenga binario precompilado para Node 26 en Windows; si no, usar Node 24 LTS.~~ Resuelto el 19-11-2026: better-sqlite3 13.2.0 se instala con binario precompilado en Node 26.13.1 (ABI 147), sin compilar. Probado: modo WAL, `foreign_keys ON` y lectura/escritura (SQLite 3.54.1). Se mantiene Node 26. La copia que usa el proyecto (12.11.1, la que trae el adaptador de Prisma) también funciona con Node 26.
- ~~Confirmar que el PC corporativo permite instalar Node.js.~~ Resuelto el 19-11-2026: no hay PC corporativo. Node.js 26.13.1 LTS (npm 11.20.0) quedó instalado en el PC personal el 19-11-2026, con winget (`OpenJS.NodeJS.LTS`), en `C:\Program Files\nodejs`.

Los ajustes que el stack exige en el informe (5.1 / 5.5) están en `../Informe/Pendientes del informe.md`.
