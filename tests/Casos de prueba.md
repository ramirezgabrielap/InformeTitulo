# CENCOmpliance – Casos de prueba

Tabla de casos para el informe (Rúbrica C5). Cada caso tiene su prueba en `tests/`, y el nombre de la prueba empieza con su código.

Ejecutar: `npm test`. Cobertura de `server/services/` (meta: 70 %): `npm run test:coverage`.

| Código | Archivo | Entrada | Acción | Resultado esperado |
| --- | --- | --- | --- | --- |
| CP-01 | `database.test.ts` | Base SQLite en memoria | Crear el cliente con `createPrismaClient` | `PRAGMA foreign_keys` = 1 |
| CP-02 | `authService.test.ts` | Usuaria registrada; correo y contraseña correctos | `authenticate` | Devuelve id, nombre, correo e `isAdmin`, sin la contraseña |
| CP-03 | `authService.test.ts` | Usuaria registrada; contraseña incorrecta | `authenticate` | `null` (no autentica) |
| CP-04 | `authService.test.ts` | Correo que no está registrado | `authenticate` | `null` (no autentica) |
| CP-05 | `loginSchema.test.ts` | Correo `"  Usuaria@Example.COM "` | Validar con `loginSchema` | Correo `usuaria@example.com` |
| CP-06 | `loginSchema.test.ts` | Correo y contraseña vacíos | Validar con `loginSchema` | Mensajes "Ingresa tu correo." e "Ingresa tu contraseña." |
| CP-07 | `loginSchema.test.ts` | Correo `usuaria@` | Validar con `loginSchema` | Mensaje "Ingresa un correo válido." |
| CP-08 | `userService.test.ts` | Nombre, correo nuevo y contraseña válida | `createUser` | Crea un usuario básico (`isAdmin` = false) con la contraseña guardada en hash |
| CP-09 | `userService.test.ts` | Correo de un usuario que ya existe | `createUser` | Error `emailInUse`; no crea el usuario |
| CP-10 | `userService.test.ts` | Usuario básico; nombre, correo y contraseña nuevos | `updateUser` | Guarda los cambios y la contraseña nueva |
| CP-11 | `userService.test.ts` | Usuario básico; sin contraseña nueva | `updateUser` | Mantiene la contraseña actual |
| CP-12 | `userService.test.ts` | Administrador | `updateUser` | Error `protected`; no lo edita |
| CP-13 | `userService.test.ts` | Usuario básico con el correo de otro usuario | `updateUser` | Error `emailInUse` |
| CP-14 | `userService.test.ts` | Id que no existe | `updateUser` | Error `notFound` |
| CP-15 | `userService.test.ts` | Usuario básico | `deleteUser` | Lo elimina |
| CP-16 | `userService.test.ts` | Administrador | `deleteUser` | Error `protected`; sigue existiendo |
| CP-17 | `userSchema.test.ts` | Contraseña `abc123` | Validar con `createUserSchema` | "Debe tener al menos 8 caracteres." |
| CP-18 | `userSchema.test.ts` | Contraseña `solotexto` | Validar con `createUserSchema` | "Debe tener al menos un número." |
| CP-19 | `userSchema.test.ts` | Contraseña `12345678` | Validar con `createUserSchema` | "Debe tener al menos una letra." |
| CP-20 | `userSchema.test.ts` | Confirmación distinta de la contraseña | Validar con `createUserSchema` | "Las contraseñas no coinciden." |
| CP-21 | `userSchema.test.ts` | Solo nombre y correo, sin contraseña | Validar con `updateUserSchema` | Válido |
| CP-22 | `formatPersonName.test.ts` | Nombre `juan dinamarca` | `formatPersonName` | `Juan Dinamarca` |
| CP-23 | `formatPersonName.test.ts` | Nombre `  ÁLVARO   ñuñez  ` | `formatPersonName` | `Álvaro Ñuñez` |
| CP-24 | `formatPersonName.test.ts` | `maría DE LA fuente y del río` y `de la cruz` | `formatPersonName` | `María de la Fuente y del Río` y `De la Cruz` |
| CP-25 | `formatPersonName.test.ts` | Usuario nuevo con nombre `juan dinamarca` | Validar con `createUserSchema` | Nombre guardado `Juan Dinamarca` |
| CP-26 | `userService.test.ts` | Usuarios `Zoe Paz`, `Álvaro Soto`, `beatriz Ruiz`, `Admin`, `Básica` | `getUsers` | Orden alfabético en español: Admin, Álvaro Soto, Básica, beatriz Ruiz, Zoe Paz |
| CP-27 | `specialistService.test.ts` | Especialistas `Zoe Paz` (con la marca Nubetec), `Álvaro Soto`, `Ana Rojas` | `getSpecialists` | Orden en español por nombre y apellido: Álvaro, Ana, Zoe; Zoe trae la marca Nubetec |
| CP-28 | `specialistService.test.ts` | Datos válidos; una marca con productos Pago y Free y otra sin productos | `createSpecialist` | Lo crea con las dos marcas a cargo |
| CP-29 | `specialistService.test.ts` | Correo de un especialista que ya existe | `createSpecialist` | Error `emailInUse`; no lo crea |
| CP-30 | `specialistService.test.ts` | Marca con todos sus productos Free (gratuita) | `createSpecialist` | Error `brandNotAssignable`; no lo crea |
| CP-31 | `specialistService.test.ts` | Id de marca que no existe | `createSpecialist` | Error `brandNotAssignable` |
| CP-32 | `specialistService.test.ts` | Especialista con Nubetec y Datamar; nueva lista Nubetec y Cloudia; apellido nuevo | `updateSpecialist` | Guarda el apellido, queda a cargo de Cloudia y Nubetec, y Datamar queda sin especialista |
| CP-33 | `specialistService.test.ts` | Marca a cargo de otro especialista | `updateSpecialist` | La marca pasa al especialista editado |
| CP-34 | `specialistService.test.ts` | Su mismo correo / el correo de otro especialista | `updateSpecialist` | Guarda / error `emailInUse` |
| CP-35 | `specialistService.test.ts` | Id que no existe | `updateSpecialist` | Error `notFound` |
| CP-36 | `specialistService.test.ts` | Especialista a cargo de una marca Administra Licen | `deleteSpecialist` | Lo elimina; la marca sigue siendo Administra Licen, sin especialista |
| CP-37 | `specialistService.test.ts` | Id que no existe | `deleteSpecialist` | Error `notFound` |
| CP-38 | `specialistService.test.ts` | 2 especialistas (uno sin marcas); marcas Pago, Incluido, pendiente y Free | `getSpecialistIndicators` | 2 especialistas, 2 marcas asignadas de 3 no gratuitas, promedio 1, 1 sin marcas |
| CP-39 | `specialistService.test.ts` | Sin especialistas | `getSpecialistIndicators` | Promedio 0 |
| CP-40 | `specialistService.test.ts` | Marcas: todo Free, Free + Pago, sin productos, Free + pendiente | `getAssignableBrands` | Solo las no gratuitas, en orden: Datamar, Ébano, Nubetec |
| CP-41 | `specialistSchema.test.ts` | `  maría josé `, `DE LA fuente`, ` Maria.Fuente@Example.COM `, marcas `[3, 3, 5]` | Validar con `specialistSchema` | `María José`, `De la Fuente`, `maria.fuente@example.com`, marcas `[3, 5]` |
| CP-42 | `specialistSchema.test.ts` | Nombre y apellido vacíos, sin marcas | Validar con `specialistSchema` | "Ingresa el nombre." e "Ingresa el apellido."; sin marcas, lista vacía |
| CP-43 | `listUtils.test.ts` | Página 3 de 5 | `getPageItems` | `1 2 3 4 5`, sin puntos suspensivos |
| CP-44 | `listUtils.test.ts` | Páginas 1, 5 y 10 de 10 | `getPageItems` | `1 2 3 4 5 … 10`, `1 … 4 5 6 … 10` y `1 … 6 7 8 9 10` |
| CP-45 | `listUtils.test.ts` | Búsquedas `alvaro`, `  EXAMPLE `, `pérez` y texto vacío | `matchesSearch` | Encuentra `Álvaro Soto` y el correo `ana@example.com`; `pérez` no coincide; sin texto, todo coincide |
| CP-46 | `brandService.test.ts` | Marcas `Zeta` (2 Free), `Ápice` (Free + Freemium, con especialista) y `Beta` (sin productos) | `getBrands` | Orden `Ápice`, `Beta`, `Zeta`; productos 2, 0 y 2; solo `Zeta` es gratuita; `Ápice` trae su especialista |
| CP-47 | `brandService.test.ts` | Una marca Licen con solo Free, dos Licen de pago o pendiente con el mismo especialista y una Externa de pago | `getBrandIndicators` | 4 marcas, 1 gratuita, 2 Licen, 1 Externa, 1 especialista a cargo |
| CP-48 | `brandService.test.ts` | `Nubetec`, Administra Licen, con especialista | `createBrand` | La crea con esos datos |
| CP-49 | `brandService.test.ts` | `Nubetec`, Marca Externa, sin especialista | `createBrand` | La crea |
| CP-50 | `brandService.test.ts` | `Nubetec`, Administra Licen, sin especialista | `createBrand` | Error `specialistRequired` |
| CP-51 | `brandService.test.ts` | Existe `Nubetéc`; se crea `NUBETEC` | `createBrand` | Error `nameInUse` |
| CP-52 | `brandService.test.ts` | Especialista 999, que no existe | `createBrand` | Error `specialistNotFound` |
| CP-53 | `brandService.test.ts` | Marca de pago que cambia a Licen con especialista y conserva su nombre | `updateBrand` | La actualiza |
| CP-54 | `brandService.test.ts` | Marca con solo productos Free; se envía un especialista | `updateBrand` | La guarda sin especialista |
| CP-55 | `brandService.test.ts` | Marca 999, que no existe | `updateBrand` | Error `notFound` |
| CP-56 | `brandService.test.ts` | Marca sin productos | `deleteBrand` | La elimina |
| CP-57 | `brandService.test.ts` | Marca con un producto | `deleteBrand` | Error `hasProducts` y la marca sigue |
| CP-58 | `brandService.test.ts` | Marca 999, que no existe | `deleteBrand` | Error `notFound` |
| CP-59 | `brandLogoService.test.ts` | Marca sin logo; se sube un PNG | `saveBrandLogo` y `getBrandLogo` | Guarda `<id>.png` y lo entrega como `image/png` |
| CP-60 | `brandLogoService.test.ts` | Marca con logo JPG; se sube un WebP | `saveBrandLogo` | Queda `<id>.webp` y se borra el JPG |
| CP-61 | `brandLogoService.test.ts` | Archivo SVG | `saveBrandLogo` | Error `invalidLogo`; no guarda archivo ni cambia la marca |
| CP-62 | `brandLogoService.test.ts` | PNG de 500 KB + 1 byte | `saveBrandLogo` | Error `invalidLogo` |
| CP-63 | `brandLogoService.test.ts` | Marca 999, que no existe | `saveBrandLogo` | Error `notFound` |
| CP-64 | `brandLogoService.test.ts` | Marca con logo; se quita dos veces | `removeBrandLogo` | Queda sin logo, se borra el archivo y la segunda vez no falla |
| CP-65 | `brandLogoService.test.ts` | Marca sin productos y con logo | `deleteBrand` | Se borra también el archivo del logo |
| CP-66 | `productService.test.ts` | 4 productos, sin filtros | `getProducts` | Total 4, orden `Alfa`, `Bravo`, `Charlie`, `Delta`, cada uno con su marca |
| CP-67 | `productService.test.ts` | 30 productos; página 2 de 25, descendente | `getProducts` | Total 30; `Producto 05` a `Producto 01` |
| CP-68 | `productService.test.ts` | Búsqueda `nube` | `getProducts` | Encuentra `Visor` (marca `Nubetec`) y `Editor NUBE`; no `Planilla` |
| CP-69 | `productService.test.ts` | Marca `Nubetec`, Pago y No autorizado | `getProducts` | Solo `Buscado` |
| CP-70 | `productService.test.ts` | Un producto clasificado, uno sin tipo de pago y uno sin autorización | `getProducts` | Pendientes: `Sin autorización` y `Sin tipo`; clasificados: `Clasificado` |
| CP-71 | `productService.test.ts` | Consulta vacía; tamaño de página 30 | `productListQuerySchema` | Página 1 de 25, ascendente; 30 se rechaza |
| CP-72 | `productService.test.ts` | 2 de pago (100 y 50 instalaciones), 1 Free (30), 1 pendiente (20) | `getProductIndicators` | 4 productos, 2 de pago, 2 autorizados, 1 no autorizado, 200 instalaciones, 150 de pago |
| CP-73 | `productService.test.ts` | `Visor`, Freemium, Autorizado | `createProduct` | Lo crea; como no viene en ninguna carga, muestra 0 instalaciones |
| CP-74 | `productService.test.ts` | Ya existe `Visor` | `createProduct` | Error `nameInUse` |
| CP-75 | `productService.test.ts` | Marca 999, que no existe | `createProduct` | Error `brandNotFound` |
| CP-76 | `productService.test.ts` | Producto pendiente con 75 instalaciones; se clasifica Pago y No autorizado | `updateProduct` | Queda clasificado y sigue mostrando las 75 instalaciones de la última carga |
| CP-77 | `productService.test.ts` | Producto 999, que no existe | `updateProduct` | Error `notFound` |
| CP-78 | `productService.test.ts` | Producto existente; luego el mismo id | `deleteProduct` | Lo elimina; la segunda vez, error `notFound` |
| CP-79 | `productService.test.ts` | Existe `Podman`; se crea `podman` | `createProduct` | Error `nameInUse` |
| CP-80 | `productService.test.ts` | `AWB Host`, `Access 2003`, `adobe Reader`, `AX88772C` | `getProducts` | Orden `Access 2003`, `adobe Reader`, `AWB Host`, `AX88772C` |
| CP-81 | `brandReportService.test.ts` | Licen con especialista, externa con especialista, externa sin especialista, marca sin productos y marca con solo Free | `getBrandReport` | 5 marcas: 1 Licen, 3 externas, 1 gratuita y 2 sin especialista (la gratuita no cuenta) |
| CP-82 | `brandReportService.test.ts` | `Nubetec` con Pago 300 + 200, Free 1.000 y pendiente 1.000; `Planilla` con Pago 700; `Visor` solo Freemium | `getBrandReport` | Top: `Planilla` 700 y `Nubetec` 500; `Visor` no aparece |
| CP-83 | `brandReportService.test.ts` | 12 marcas de Pago; `Ápice` empata con `Marca 11` en 110 | `getBrandReport` | 10 marcas, partiendo por `Ápice`, `Marca 11`, `Marca 10`, y terminando en `Marca 03` |
| CP-84 | `brandReportService.test.ts` | Sin marcas | `getBrandReport` | Todos los totales en 0 y el top vacío |
| CP-85 | `specialistReportService.test.ts` | Ana con `Nubetec` (Pago 100, Free 500, pendiente 50); Bruno con `Planilla` (Pago 40) y `Visor` (Pago 10, Freemium 70); Carla sin marcas | `getSpecialistReport` | Orden Bruno (2 marcas, 50), Ana (1, 100), Carla (0, 0); 1 sin marcas, 3 marcas y 150 instalaciones en total |
| CP-86 | `specialistReportService.test.ts` | Óscar, Pablo y Andrea, todos sin marcas | `getSpecialistReport` | Orden Andrea, Óscar, Pablo |
| CP-87 | `specialistReportService.test.ts` | Sin especialistas | `getSpecialistReport` | Totales en 0 y lista vacía |
| CP-88 | `productService.test.ts` | `Visor`: 40 en la carga del 17-11 y 10 en la del 03-11 (subida después); `Editor` solo en la del 03-11; una carga fallida del 20-11 y una eliminada del 21-11 | `getProducts` y `getProductIndicators` | Usa la del 17-11: `Visor` 40, `Editor` 0; 40 instalaciones, 40 de pago |
| CP-89 | `productService.test.ts` | Solo una carga fallida | `getProducts` y `getProductIndicators` | Instalaciones en 0 |
| CP-90 | `brandReportService.test.ts` | `Nubetec` con Pago 300 el 17-11, 900 el 01-11 y 50 en una carga eliminada del 25-11 | `getBrandReport` | Top: `Nubetec` 300 |
| CP-91 | `uploadFileParser.test.ts` | Encabezados `fecha`, `Software`, `Count`, `Fabricante`; `Podman` 3 y `podman` 2; una fila vacía | `parseUploadTable` | Sin errores; fecha 22-11-2026; `Podman` 5 y `Visor` 10 |
| CP-92 | `uploadFileParser.test.ts` | Fecha como `09-11-2026`, `09/11/2026`, `2026-11-09`, con hora y como celda de fecha | `parseUploadTable` | Siempre 09-11-2026 |
| CP-93 | `uploadFileParser.test.ts` | Encabezados `Producto`, `Marca`, `Total` | `parseUploadTable` | Errores en la fila 1: Fecha, Producto e Instalaciones; sin filas |
| CP-94 | `uploadFileParser.test.ts` | Fila sin producto, fila con cantidad 1.5 y sin marca, fila con 31-02-2026 y cantidad -3 | `parseUploadTable` | Un error por cada dato, con su fila y columna |
| CP-95 | `uploadFileParser.test.ts` | Una fila del 22-11-2026 y otra del 23-11-2026 | `parseUploadTable` | Error en la fila 3: fecha distinta a la del archivo |
| CP-96 | `uploadFileParser.test.ts` | Mismos productos e instalaciones con otra fecha y otro orden; otro archivo con una cantidad distinta | `parseUploadTable` | Misma huella en los dos primeros; distinta en el tercero |
| CP-97 | `uploadFileParser.test.ts` | Solo encabezados | `parseUploadTable` | Error "El archivo no tiene filas." |
| CP-98 | `uploadFileParser.test.ts` | CSV con `;` en Windows-1252 con "Identificación" | `readSpreadsheet` | Lee el acento bien |
| CP-99 | `uploadFileParser.test.ts` | .xlsx con celda de fecha y cantidad numérica | `readSpreadsheet` + `parseUploadTable` | Fecha 22-11-2026; `Visor` 4 |
| CP-100 | `uploadFileParser.test.ts` | Archivo .txt; .xlsx dañado | `readSpreadsheet` | Error `invalidFile` |
| CP-101 | `dataUploadService.test.ts` | Catálogo con `Nubetéc` y `Visor`; archivo con `visor`/`NUBETEC`, `Editor`/`nubetec` y `Podman`/`Red Hat` | `createUpload` | Exitosa; une `visor` y `NUBETEC` con el catálogo; crea `Red Hat` sin administración y `Editor` y `Podman` pendientes, marcados como creados por la carga; 3 filas en la foto |
| CP-102 | `dataUploadService.test.ts` | Archivo con una fila sin producto | `createUpload` | Fallida; guarda el error (fila 3, Producto) y no crea productos ni marcas |
| CP-103 | `dataUploadService.test.ts` | Archivo sin columna Fecha; fecha 24-11-2026 con hoy 23-11-2026; dos archivos del 23-11-2026 | `createUpload` | Error `uploadBlocked` en los tres casos; queda una sola carga |
| CP-104 | `dataUploadService.test.ts` | Carga fallida y carga eliminada del 10-11-2026 | `createUpload` | Se puede cargar de nuevo el 10-11-2026 |
| CP-105 | `dataUploadService.test.ts` | Última carga con `Visor` y `Editor`; archivo nuevo con `VISOR` y `Podman`/`Red Hat` | `previewUpload` | 2 productos, 2 marcas, 15 instalaciones, 1 producto nuevo, 1 marca nueva, 1 ausente, sin bloqueo |
| CP-106 | `dataUploadService.test.ts` | Mismo contenido que una carga anterior, con otra fecha | `previewUpload` | Avisa la carga idéntica y no bloquea |
| CP-107 | `dataUploadService.test.ts` | Fecha futura y una fila con error | `previewUpload` | Informa el bloqueo y 1 error; no guarda nada |
| CP-108 | `dataUploadService.test.ts` | Cargas del 17-11, 28-10 y una fallida del 20-11, subidas en ese orden | `getUploads` y `getUploadMonths` | Orden 20-11, 17-11, 28-10; la fallida sin filas; filtro Exitosa + noviembre deja solo la del 17-11; meses 2026-11 y 2026-10 |
| CP-109 | `dataUploadService.test.ts` | Sin cargas; luego 17-11 y 01-11; luego una fallida del 20-11 | `getLatestUpload` | Nada; luego datos vigentes del 17-11 (2 filas, 2 por clasificar) y como último procesado la del 01-11, más antigua; luego la fallida como último procesado, con 1 error, y los vigentes siguen en la del 17-11 |
| CP-110 | `dataUploadService.test.ts` | Carga del 17-11 y, subida después, una del 03-11 con 3 productos | `getUploadDetail` | La del 17-11 compara con la del 03-11: 2 productos, 2 marcas, 13 instalaciones, 2 nuevos y 2 ausentes |
| CP-111 | `dataUploadService.test.ts` | Carga con 24 productos nuevos y `Visor` del catálogo | `getUploadSnapshot` | 25 en total, 20 por página, de mayor a menor; `Visor` sin íconos y los nuevos con producto y marca nuevos; la búsqueda `nube` deja solo `Visor` |
| CP-112 | `dataUploadService.test.ts` | Carga fallida; carga 999 | `getUploadDetail` y `getUploadSnapshot` | Entrega el error de la fallida; la 999 da `notFound` |
| CP-113 | `dataUploadService.test.ts` | Cargas del 03-11 y del 17-11 (esta crea `Podman` y `Red Hat`) | `deleteUpload` | La del 17-11 queda Eliminada, se borran `Podman` y `Red Hat`, y el reporte Marcas vuelve a la del 03-11 |
| CP-114 | `dataUploadService.test.ts` | `Podman` creado en la carga del 03-11 y presente en la del 17-11 | `deleteUpload` | Error `uploadInUse` al eliminar la del 03-11; tras eliminar la del 17-11, sí se puede |
| CP-115 | `dataUploadService.test.ts` | Carga fallida; carga 999 | `deleteUpload` | Errores `uploadNotDeletable` y `notFound` |
| CP-116 | `uploadFileParser.test.ts` | .xlsx con el formato final: encabezados `Fecha`, `Producto`, `Marca`, `Instalaciones` y la fecha como texto `2026-09-05` | `readSpreadsheet` + `parseUploadTable` | Sin errores; fecha 05-09-2026; `Visor` 3 y `Editor` 45 |
| CP-117 | `dataUploadService.test.ts` | Archivo con la marca nueva escrita `SEIKO EPSON CORPORATION` y `Seiko Epson Corporation` | `createUpload` | Exitosa; crea una sola marca, con los 2 productos |
| CP-118 | `dataUploadService.test.ts` | `Visor` en las cargas del 03-11 y del 17-11; la del 17-11 crea `Podman` y se elimina | `deleteUpload`, `getUploadDetail` y `getUploadSnapshot` | La foto de la carga eliminada queda vacía (también la fila de `Visor`); el detalle viene sin resumen; `Visor` sigue en el catálogo |
| CP-119 | `dataUploadService.test.ts` | Carga del 10-11; luego 21-11 y 03-11 (subida al final); luego se elimina la del 03-11 | `getLatestUpload` | Primero la del 10-11 es vigente y último procesado a la vez; luego vigente 21-11 y último procesado 03-11, más antigua; al eliminarla, el último procesado vuelve a ser la del 21-11, que es la vigente |
| CP-120 | `dashboardService.test.ts` | 4 productos: uno clasificado, uno sin tipo de pago ni autorización, uno sin autorización y uno sin tipo de pago | `getDashboardAlerts` | `pendingProducts` = 3 |
| CP-121 | `dashboardService.test.ts` | Base sin productos, marcas ni especialistas | `getDashboardAlerts` | Las 3 alertas en 0 |
| CP-122 | `dashboardService.test.ts` | Marca de pago con especialista, marca de pago sin especialista y marca gratuita sin especialista | `getDashboardAlerts` | `brandsWithoutSpecialist` = 1 (la gratuita no cuenta) |
| CP-123 | `dashboardService.test.ts` | 3 especialistas; solo uno tiene una marca | `getDashboardAlerts` | `specialistsWithoutBrands` = 2 |
| CP-124 | `dashboardService.test.ts` | Cargas exitosas del 21-11 y del 03-11 (subida después) y una fallida del 24-11 | `getLatestDataDate` | 21-11-2026 (la foto más nueva, no la última subida ni la fallida) |
| CP-125 | `dashboardService.test.ts` | Sin cargas | `getLatestDataDate` | `dataDate` = `null` |
| CP-126 | `formatRelativeDate.test.ts` | Hoy 24-11-2026; datos del 24-11 y del 23-11 | `formatRelativeDate` | "hoy" y "ayer" |
| CP-127 | `formatRelativeDate.test.ts` | Hoy 24-11-2026; datos del 21-11-2026, 05-09-2026 y 01-10-2025 | `formatRelativeDate` | "hace 3 días", "hace 2 meses" y "el año pasado" |
| CP-128 | `productReportService.test.ts` | Sin cargas | `getProductReport` | Fechas `null`, totales en 0, Top 15 vacío y `changes` = `null` |
| CP-129 | `productReportService.test.ts` | Última foto (17-11) con un Pago autorizado (100), un Free (50), un Pago sin autorización (30) y uno sin tipo de pago (20); carga anterior y una eliminada más nueva | `getProductReport` | Productos 4 / 1 de Pago; instalaciones 200 / 100 de Pago (los pendientes no cuentan como Pago; la eliminada no se usa) |
| CP-130 | `productReportService.test.ts` | 17 productos de Pago (10 a 170 instalaciones) y un Free con 5.000 | `getProductReport` | Top 15 solo de Pago, de mayor a menor: primero "Producto 17" (Nubetec, 170), último "Producto 3" |
| CP-131 | `productReportService.test.ts` | Una sola carga exitosa | `getProductReport` | `previousDate` y `changes` = `null` (tablas vacías con aviso) |
| CP-132 | `productReportService.test.ts` | Cargas 03-11 y 17-11: suben 100→500 y 100→110, nuevo 300, baja 100→90, ausente 400, iguales 800 y 50 | `getProductReport` | Al alza: Sube mucho, Nuevo (0→300), Sube poco; A la baja: Ausente (400→0), Baja poco; Sin cambios: Igual grande, Igual chico |
| CP-133 | `productReportService.test.ts` | 12 productos de Pago al alza y un Free al alza | `getProductReport` | Al alza: 10 filas, total 12 (el Free no cuenta), primero "Sube 12" |
| CP-134 | `productReportService.test.ts` | Cargas exitosas 01-11 y 17-11 y una eliminada del 10-11 | `getProductReport` | La anterior es la del 01-11; el producto queda Sin cambios |
| CP-135 | `dashboardService.test.ts` | Cargas 03-11 y 17-11: 6 productos Pago no autorizado de Administra Licen que suben 1 a 6, uno nuevo con 50, y que suben mucho: uno autorizado, uno de Marca Externa y uno Free | `getUnauthorizedChanges` | Al alza: total 7 y top 5 Nuevo, Sube 6, Sube 5, Sube 4, Sube 3 (los otros 3 no cuentan) |
| CP-136 | `dashboardService.test.ts` | 7 productos sin cambios (10 a 70) y uno a la baja | `getUnauthorizedChanges` | Sin cambios: total 7 y top 5 con 70, 60, 50, 40 y 30; no entrega A la baja |
| CP-137 | `dashboardService.test.ts` | Una sola carga exitosa | `getUnauthorizedChanges` | `null` (tablas con aviso de carga anterior) |
| CP-138 | `settingService.test.ts` | Base recién creada con las migraciones | `getSettings` y `getSettingValue('complianceMinimum')` | `[{ key: 'complianceMinimum', value: 90 }]` y 90 |
| CP-139 | `settingService.test.ts` | Compliance mínimo en 90 | `updateSetting('complianceMinimum', 85)` | El valor vigente pasa a 85 |
| CP-140 | `settingService.test.ts` | Tabla de parámetros vacía | `updateSetting('complianceMinimum', 80)` | Error `notFound` ("El parámetro no existe.") |
| CP-141 | `settingService.test.ts` | Valores 0, 90 y 100 | `settingValueSchema` | Válidos |
| CP-142 | `settingService.test.ts` | Valores 92,5; −1; 101 y "90" (texto) | `settingValueSchema` | Inválidos, con "Debe ser un número entero entre 0 y 100." |
| CP-143 | `dashboardService.test.ts` | Última carga: Pago no autorizado de Marca Externa (30) y de Administra Licen (20), Pago autorizado (150), Pago sin autorización (500) y Free no autorizado (900) | `getUnauthorizedIndicator` | 50 no autorizadas de 200 de Pago, compliance mínimo 90 (todas las marcas; Free y pendientes no cuentan) |
| CP-144 | `dashboardService.test.ts` | Compliance mínimo cambiado a 80 en Parámetros | `getUnauthorizedIndicator` | `complianceMinimum` = 80 |
| CP-145 | `dashboardService.test.ts` | Sin cargas | `getUnauthorizedIndicator` | 0 de 0, compliance mínimo 90 |
| CP-146 | `dashboardService.test.ts` | Carga exitosa subida el 22-11 y carga fallida (3 errores) subida el 24-11 | `getFailedUpload` | La fallida, con fecha de datos, fecha de subida y 3 errores |
| CP-147 | `dashboardService.test.ts` | Carga fallida y, después, una exitosa (aunque con fecha de datos anterior) | `getFailedUpload` | `null` (no hay aviso) |
| CP-148 | `dashboardService.test.ts` | Sin cargas; luego una fallida y una eliminada subida después | `getFailedUpload` | `null` sin cargas; con la eliminada más nueva, entrega la fallida |
| CP-149 | `brandReportService.test.ts` | Marca Licen, marca externa, marca gratuita y marca pendiente (sin administración) con Pago 30 | `getBrandReport` | 3 marcas, 1 sin especialista; la pendiente no aparece en el Top |
| CP-150 | `userService.test.ts` | Usuario básico con una carga a su nombre | `deleteUser` | Error "tiene cargas"; el usuario se mantiene |
| CP-151 | `monthlyCloseService.test.ts` | Solo una carga fallida | `listMonthlyCloses` y `findMonthlyClose('2026-11')` | Sin cierres y `null` |
| CP-152 | `monthlyCloseService.test.ts` | Cargas exitosas del 17-11, 28-10, 03-11 y 05-10, subidas en ese orden | `listMonthlyCloses` y `findMonthlyClose('2026-11')` | Cierres de noviembre (17-11) y octubre (28-10), del más nuevo al más antiguo |
| CP-153 | `monthlyCloseService.test.ts` | Noviembre con una exitosa (03-11), una fallida (20-11) y una eliminada (25-11) | `listMonthlyCloses` | El cierre de noviembre es la del 03-11 |
| CP-154 | `monthlyCloseService.test.ts` | Cierres de diciembre 2025 y enero 2026 | `findPreviousMonthlyClose('2026-01')` | Cierre de diciembre 2025 |
| CP-155 | `monthlyCloseService.test.ts` | Cierres de septiembre y noviembre, sin cargas en octubre | `findPreviousMonthlyClose('2026-11')` | `null` (deltas "—") |
| CP-156 | `monthlyCloseService.test.ts` | Cierres de noviembre 2025, septiembre 2026 y noviembre 2026 | `listMonthlyCloseSeries('2026-11')` | 12 meses de diciembre 2025 a noviembre 2026; solo septiembre y noviembre con cierre |
| CP-157 | `monthlyCloseService.test.ts` | Hoy 09-12-2026 | `isPreliminaryMonth` | Diciembre 2026 es preliminar; noviembre 2026 no |
| CP-158 | `committeeReportService.test.ts` | Cierres de noviembre y diciembre 2026; hoy 09-12-2026 | `getCommitteeMonths` | Diciembre (preliminar) y noviembre (no preliminar), en ese orden |
| CP-159 | `committeeReportService.test.ts` | Sin cargas; luego un cierre de noviembre | `getCommitteeReport()` y `getCommitteeReport('2026-08')` | `null` sin cierres; error `notFound` para un mes sin cierre |
| CP-160 | `committeeReportService.test.ts` | Cierres de octubre (28-10) y noviembre (27-11) | `getCommitteeReport()` sin mes | Usa noviembre, no preliminar, y lo compara con octubre |
| CP-161 | `committeeReportService.test.ts` | Pago no autorizado 100→150, Pago autorizado 900→850, un ausente (50), un nuevo (50), Free 300 y un pendiente 999 | `getCommitteeReport('2026-11')` | No autorizadas 200 (antes 150), Pago 1.050 (antes 1.050), 2 marcas, % 19,05 (antes 14,29); Free y pendientes no cuentan |
| CP-162 | `committeeReportService.test.ts` | Mismos datos de CP-161 | `getCommitteeReport('2026-11')` | 2 productos no autorizados en el cierre; Top marcas: Nubetec 150 (75 %, antes 100) y Orbisoft 50 (25 %, antes 50); Top productos: Visor 150 (75 %) y Orbis Sync 50 (25 %, nuevo) |
| CP-163 | `committeeReportService.test.ts` | Mismos datos de CP-161 | `getCommitteeReport('2026-11')` | Alzas: Visor 100→150; bajas: Orbis Studio 50→0; nuevos: Orbis Sync (50), total 1 |
| CP-164 | `committeeReportService.test.ts` | Cierres de septiembre y noviembre, sin cargas en octubre | `getCommitteeReport('2026-11')` | Sin fecha anterior, indicadores con `previous` `null`, productos sin valor anterior y sin movimientos |
| CP-165 | `committeeReportService.test.ts` | Cierre de diciembre (mes en curso) con un pendiente de 40 instalaciones | `getCommitteeReport('2026-12')` y `('2026-11')` | Diciembre preliminar con 1 pendiente (40 instalaciones); noviembre sin aviso de pendientes |
| CP-166 | `committeeReportService.test.ts` | Mismos datos de CP-161 | `getCommitteeReport('2026-11')` | Contexto: Pago 1.050, Free 300, Freemium 0, Incluido 0, no autorizado 200 y autorizado 850 |
| CP-167 | `committeeReportService.test.ts` | Cierres de octubre y noviembre | `getCommitteeReport('2026-11')` | Evolución de 12 meses (diciembre 2025 a noviembre 2026); solo octubre (14,29 %) y noviembre (19,05 %) con valor |
| CP-168 | `committeeReportService.test.ts` | 11 productos no autorizados de 10 instalaciones, de la misma marca | `getCommitteeReport('2026-11')` | Top 10 por nombre en español (Álgebra primero, sin Kilo), cada uno 9,09 %; la marca suma 110 (100 %) |
| CP-169 | `managementReportService.test.ts` | Sin cargas exitosas | `getManagementReport()` | `null` |
| CP-170 | `managementReportService.test.ts` | Cierre de noviembre y carga del 05-12: marca Licen y externa de Ana con y sin instalaciones, externa sin especialista nueva del mes, marca gratuita y marca sin administración | `getManagementReport()` | 4 marcas no gratuitas (1 Licen, 3 externas); Pago 1.055 (externas 50); no autorizadas 205 (externas 50); 1 externa sin especialista con 20 no autorizadas; compara con noviembre 2026 |
| CP-171 | `managementReportService.test.ts` | Mismos datos de CP-170 | `getManagementReport()` | Ana Pérez primera (1 Licen, 2 externas, 1.030 Pago, 150 + 30 = 180 no autorizadas) y Beto Soto en cero; fila "Sin especialista": 1 externa (20) y 1 pendiente (5), 25 y 25 |
| CP-172 | `managementReportService.test.ts` | Mismos datos de CP-170 | `getManagementReport()` | Orbisoft 30 (antes 40) y Sombra 20 sin valor anterior (Nuevo) y Quieta sin instalaciones ni antes ni ahora (variación 0, no Nueva); brechas: Sombra sin especialista y nueva del mes; Beto Soto sin marcas |
| CP-173 | `managementReportService.test.ts` | Cargas del 28-10, 02-12 y 05-12, sin cargas en noviembre | `getManagementReport()` | Sin cierre anterior ni variación (no compara con la carga del 02-12); la marca creada en octubre no es nueva del mes |
| CP-174 | `managementReportService.test.ts` | 6 marcas externas sin especialista, dos empatadas en 10 | `getManagementReport()` | Top 5: Beta, Álamo, Zeta, Delta, Gama (sin Omega); indicador con las 6 |
| CP-175 | `committeeMatrixService.test.ts` | Sin cargas | `getCommitteeMatrix()` | Sin matriz (`null`) |
| CP-176 | `committeeMatrixService.test.ts` | Cierre de noviembre, carga del 02-12 y última carga del 05-12 con productos de Pago, Free, sin clasificar, nuevos y uno que ya no viene | `getCommitteeMatrix()` | 5 filas ordenadas por marca y producto (Álamo primero); valor anterior del cierre del 27-11 (no de la carga del 02-12); nuevos sin valor anterior; sin clasificar dice "Pendiente"; el producto que ya no viene no aparece |
| CP-177 | `committeeMatrixService.test.ts` | Mismos datos de CP-176 | `getCommitteeMatrix()` | Totales: 180 instalaciones, 165 de Pago, 45 Pago no autorizadas |
| CP-178 | `committeeMatrixService.test.ts` | Cargas del 28-10, 02-12 y 05-12, sin cargas en noviembre | `getCommitteeMatrix()` | Sin cierre anterior ni valor anterior |
| CP-179 | `committeeMatrixService.test.ts` | Mismos datos de CP-176 | `buildCommitteeMatrixWorkbook()` | XLSX con corte 05-12-2026, cierre 27-11-2026, totales 180 / 165 / 45 y % 45/165; deltas Nuevo, 0, Nuevo, +20 y -10; fila Total 180 |
| CP-180 | `committeeMatrixService.test.ts` | Una sola carga | `buildCommitteeMatrixWorkbook()` | Cierre anterior "—" y delta "—" |
| CP-181 | `auditLogService.test.ts` | Dos acciones registradas por usuarios distintos | `recordAction()` + `getAuditLog()` | 2 registros con usuario, sección, acción y fecha; el más nuevo primero |
| CP-182 | `auditLogService.test.ts` | Registros del 01-12 08:00, 02-12 00:00, 03-12 23:59 y 04-12 00:00 | `getAuditLog()` | Desde 02-12 Hasta 03-12: Fin e Inicio (incluye el día Hasta completo); Desde 03-12 con sección Productos: solo Después |
| CP-183 | `auditLogService.test.ts` | 30 registros | `getAuditLog()` página 2 | Total 30; la página 2 trae los 5 más antiguos |
| CP-184 | `auditLogService.test.ts` | Producto pendiente y luego clasificado | `describeProductUpdate()` / `describeProductCreation()` | "Clasificó «Visor»: Pago · No autorizado"; edición con nombre, marca y clasificación en una frase; guardar sin cambios dice "sin cambios"; creación con su marca y clasificación |
| CP-185 | `auditLogService.test.ts` | Marca externa sin especialista y luego con Ana Pérez | `describeBrandUpdate()` | "Asignó a Ana Pérez a la marca «Orbisoft»"; después, cambio de administración y de especialista Ana Pérez → Beto Soto |
| CP-186 | `auditLogService.test.ts` | Especialista con Orbisoft, usuario básico y parámetro en 90 | `describeSpecialistUpdate()`, `describeUserUpdate()`, `describeSettingUpdate()` | "asignó «Nubetec»; quitó «Orbisoft»"; "cambió la contraseña" (sin mostrarla); "de 90 % a 95 %" |
| CP-187 | `auditLogService.test.ts` | Carga exitosa de 1 fila, carga fallida con 2 errores y la exitosa eliminada | `describeUpload()`, `describePdfExport()`, `describeMatrixExport()` | "Realizó la carga … 1 fila", "falló … 2 errores", "Eliminó la carga …"; PDF del Comité con el mes y de Gestión sin mes; XLSX con la fecha del corte |
| CP-188 | `formatPersonName.test.ts` | "temporal QA", "soporte TI de la sede" y "ANA PÉREZ" | `formatPersonName()` | Conserva las siglas de 2 o 3 letras ("Temporal QA", "Soporte TI de la Sede"); si todo el nombre viene en mayúsculas, lo ordena igual que antes ("Ana Pérez") |
| CP-189 | `brandReportService.test.ts` | Sin cargas; luego cargas exitosas del 01-11 y 17-11 y una eliminada del 25-11 | `getBrandReport()` | `latestDate` null sin cargas; con cargas, 17-11-2026 (la eliminada no cuenta) |
| CP-190 | `specialistReportService.test.ts` | Sin cargas; luego una exitosa del 01-11 y una fallida del 01-12 | `getSpecialistReport()` | `latestDate` null sin cargas; con cargas, 01-11-2026 (la fallida no cuenta) |
| CP-191 | `specialistReportService.test.ts` | Ana con Nubetec (Pago 100); 2 externas sin especialista (una con Pago 60); pendiente con Pago 25; pendiente sin clasificar; gratuita | `getSpecialistReport()` | Sin especialista: 2 externas + 1 pendiente, 60 + 25 instalaciones; totales 4 marcas y 185 instalaciones (la pendiente sin Pago y la gratuita no cuentan) |
| CP-192 | `parseWholeNumber.test.ts` | Textos "85", " 100 ", "1e2", "0x64", "85.5", "-5", "+5", vacío, espacios y "8 5" | `parseWholeNumber()` | 85 y 100; el resto queda inválido (NaN), así el campo Valor (%) muestra el error en vez de guardar 100 % |
| CP-193 | `getErrorMessage.test.ts` | Error 409 con mensaje propio; error 500 con "Server Error"; error de red sin datos | `getErrorMessage()` | El 409 muestra su mensaje; el 500 y el de red muestran "Ocurrió un error. Intenta de nuevo." (CPE-278) |
| CP-194 | Manual (curl, servidor de desarrollo) | POST a `/api/catalogs/brands` sin cookie de sesión, como lo envía un formulario de otro sitio | `curl -s -D - -X POST http://localhost:3000/api/catalogs/brands -d "name=X"` | 401 sin encabezado `Set-Cookie`: la sesión abierta en el navegador no se reemplaza (CPE-269) |
| CP-195 | `parseInput.test.ts` | Login válido; login con correo "x" y contraseña vacía | `parseInput(loginSchema, …)` | Válido: devuelve los datos. Inválido: 400 con "Ingresa un correo válido." y los campos email y password con su mensaje, sin `pattern`, `origin` ni `code` (CPE-264) |
| CP-196 | `userService.test.ts` | Base sin usuarios; nombre, correo y contraseña válidos | `createFirstAdmin` (comando `npm run user:create-admin`) | Crea la administradora con `isAdmin` y la contraseña en hash |
| CP-197 | `userService.test.ts` | Base que ya tiene un administrador | `createFirstAdmin` | Error `adminExists`; no crea otro usuario |
| CP-198 | `specialistReportService.test.ts` | Ana a cargo de Nubetec (Administra Licen, Pago 180); se elimina a Ana | `deleteSpecialist()` y `getSpecialistReport()` | Sin especialista: 1 marca Administra Licen y 180 instalaciones; los totales siguen en 1 marca y 180 (INC-04) |
| CP-199 | `managementReportService.test.ts` | Nubetec (Administra Licen, 180 no autorizadas) de Ana y Sombra (externa, 60) sin especialista; se elimina a Ana | `deleteSpecialist()` y `getManagementReport()` | Fila "Sin especialista": 1 Licen + 1 externa, 180 + 60 = 240 no autorizadas, igual que el indicador (INC-04) |
| CP-200 | `managementReportService.test.ts` | Marca pendiente sin especialista (Pago 10), otra a cargo de Ana (Pago 7) y otra sin productos Pago | `getManagementReport()` | Sin especialista: 1 pendiente con 10; Ana: 1 pendiente con 7 y no aparece como sin marcas; la tabla suma 17, igual que los indicadores; la pendiente sin Pago no cuenta |
| CP-201 | `specialistService.test.ts` | Ana con Nubetec (Pago) y Librecod, que quedó con todos sus productos Free | `getSpecialists()`, `updateSpecialist()` con esas marcas y `getSpecialistIndicators()` | Ana solo tiene Nubetec; se guarda el apellido nuevo sin error; 1 marca asignada de 1 no gratuita |
| CP-202 | `specialistService.test.ts` | Librecod gratuita, asignada a Ana; después su producto pasa a Pago | `getSpecialists()` | Gratuita: Ana sin marcas. Con Pago: Librecod vuelve a estar a cargo de Ana |
| CP-203 | Manual (curl, con sesión iniciada) | POST, PUT, PATCH y DELETE a `/api/tools/audit-log`, y GET a `/api/no-existe` | `curl -s -b <cookie de sesión> -X DELETE http://localhost:3000/api/tools/audit-log` | 404 en todos; antes respondían 200 con la página web. GET a la bitácora sigue en 200 (INC-06, CPE-258) |
| CP-204 | `authService.test.ts` | Usuario registrado que después se elimina | `isExistingUser()` | Verdadero mientras existe; falso después de eliminarlo (CPE-226) |
| CP-205 | Manual (build de producción, peticiones a la API) | Carla inicia sesión y el administrador la elimina | GET y POST a `/api/catalogs/brands` con la cookie de Carla | Antes de eliminarla, 200; después, 401 en ambas, la cookie se borra y no se crea la marca. La sesión del administrador sigue funcionando (CPE-226) |
| CP-206 | `brandReportService.test.ts` | Licen con especialista; externas sin especialista: una con Free y Pago, una solo Freemium y una con Pago fuera de la carga; marca pendiente con Pago | `getBrandReport()` | 3 sin especialista, 2 de ellas con productos de Pago (la pendiente no cuenta) |
