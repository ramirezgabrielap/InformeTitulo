# CENCOmpliance – Casos de prueba

Tabla de casos para el informe (Rúbrica C5). Cada caso tiene su prueba en `tests/`, y el nombre de la prueba empieza con su código.

Ejecutar: `npm test`. Cobertura de `server/services/` (meta: 60 %): `npm run test:coverage`.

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
