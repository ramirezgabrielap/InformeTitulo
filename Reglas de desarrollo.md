# CENCOmpliance – Reglas de desarrollo (aprobadas 19-11-2026)

Reglas para escribir el código del proyecto. Complementan `Decisiones de arquitectura y stack.md`. Las marcadas con **[Rúbrica]** salen de la Rúbrica EA2 (Avance 2) del Taller de Integración.

## 1. Filosofía
- **KISS y YAGNI son las reglas principales.** Se programa lo que pide un RF o una vista, de la forma más simple que funcione. No se agregan capas, abstracciones, configuraciones ni librerías "por si acaso".
- **Estructura clásica y entendible** para un estudiante de Ingeniería en Informática. Nada de estructuras demasiado modernas ni sobre-ingeniería.
- **Reutilizar antes de reescribir.** Antes de crear algo nuevo, se revisa si ya existe un componente, composable, servicio o esquema que sirva. Si existe algo parecido, se adapta en vez de duplicarlo.
- **[Rúbrica C4] Sin duplicación significativa:** si el mismo código aparece en dos lugares, se extrae a un componente o función común.

## 2. SOLID (lo básico, no de libro)
Se aplican los dos principios que se miden en la universidad, y se documentan en el informe con un ejemplo del código **[Rúbrica C4]**:
- **S – Responsabilidad única:** cada archivo hace una sola cosa. Una ruta de la API solo recibe y responde, un servicio solo tiene la lógica de negocio, un repositorio solo lee y escribe en la base, y un componente solo dibuja una pieza de la pantalla.
- **I – Segregación de interfaces:** las interfaces y tipos son chicos y específicos. Por ejemplo, un `ProductoResumen` para una tabla en vez de pasar el `Producto` completo a todos lados.
- Los demás principios (O, L, D) no se fuerzan. Solo se usan si salen naturalmente.

## 3. Estructura de carpetas
**Cada sección tiene su propia carpeta** en las pantallas, los componentes, la API y los servicios. Las secciones son las del menú del diseño: `dashboard`, `reportes`, `mantenedores`, `herramientas` (carga de datos), más `login` y `usuarios`.

```
CENCOmpliance/
├── app/                         ← pantallas (Vue)
│   ├── pages/
│   │   ├── index.vue            ← Dashboard
│   │   ├── login.vue
│   │   ├── reportes/            ← productos.vue, marcas.vue, especialistas.vue, gestion.vue, comite.vue
│   │   ├── mantenedores/        ← productos.vue, marcas.vue, especialistas.vue
│   │   ├── herramientas/        ← carga-datos.vue
│   │   └── usuarios/
│   ├── components/
│   │   ├── comunes/             ← piezas reutilizables: tablas, botones, modales, filtros, indicadores
│   │   ├── dashboard/
│   │   ├── reportes/
│   │   ├── mantenedores/
│   │   └── herramientas/
│   ├── composables/             ← lógica de pantalla reutilizable (useXxx.ts)
│   ├── layouts/                 ← menú y estructura general
│   └── assets/css/
├── server/                      ← API (Nitro), en capas
│   ├── api/<seccion>/           ← 1. rutas: reciben la petición y responden
│   ├── services/<seccion>/      ← 2. lógica de negocio (cruce, indicadores, cierres)
│   ├── repositories/            ← 3. acceso a datos con Prisma (uno por entidad)
│   └── utils/                   ← funciones comunes del servidor
├── shared/schemas/              ← esquemas Zod usados por pantallas y servidor
├── prisma/                      ← schema.prisma, migraciones y seed (datos simulados)
├── tests/                       ← pruebas de la lógica de negocio
└── data/                        ← base SQLite local (no se versiona)
```

- **[Rúbrica C4] El código sigue la arquitectura documentada:** las llamadas van siempre ruta → service → repository. Una ruta nunca usa Prisma directamente, y un componente nunca tiene lógica de negocio.
- Si la estructura cambia, se actualizan este archivo y los diagramas C4 **[Rúbrica C1]**.

## 4. Componentes
- **Todo elemento de pantalla se crea como componente** para poder reutilizarlo. Las páginas (`pages/`) solo arman componentes, no tienen HTML largo.
- Si un componente sirve en más de una sección, va en `components/comunes/`. Si es propio de una sección, va en la carpeta de esa sección.
- Un componente recibe datos por `props` y avisa cambios con `emits`. No lee la API por su cuenta, salvo que sea el componente principal de la página.

## 5. Nombres **[Rúbrica C4: nomenclatura consistente]**
- Nombres del dominio en español, iguales al informe y al diseño: `Producto`, `Marca`, `Especialista`, `Carga`, `CierreMensual`, `Indicador`.
- Componentes en PascalCase: `TablaProductos.vue`, `FiltroMarca.vue`.
- Composables con prefijo `use`: `useFiltros.ts`.
- Servicios y repositorios por entidad: `productoService.ts`, `productoRepository.ts`.
- Páginas y rutas de la API en minúsculas con guion: `carga-datos.vue`, `server/api/reportes/comite.get.ts`.

## 6. Base de datos **[Rúbrica C2]**
- El modelo (`prisma/schema.prisma`) queda normalizado hasta **3FN**, con claves primarias y foráneas explícitas.
- Cada tabla nueva o cambio de modelo se refleja en el MER y en el esquema físico del informe.

## 7. Pruebas
- **Solo se prueba la lógica de negocio y de la aplicación**: servicios (cruce con el catálogo, normalización, cálculo del indicador, cierres mensuales, validación de cargas) y composables con lógica propia.
- **No se prueban librerías ni herramientas** (Nuxt, Prisma, Zod, ECharts, TanStack, etc.).
- **[Rúbrica C5] Meta: al menos 60 % de cobertura en `server/services/`.**
- **[Rúbrica C5] Cada caso de prueba se documenta con entrada, acción y resultado esperado.** El nombre de cada prueba lo describe, y se lleva una tabla de casos en `tests/Casos de prueba.md` para el informe.
- Las pruebas del servidor usan SQLite en memoria y datos simulados.

## 8. Commits **[Rúbrica C4: commits frecuentes con mensajes descriptivos]**
- **Nunca se hace un commit sin autorización explícita de la alumna.** Al terminar una funcionalidad se propone el commit (archivos y mensaje) y se espera su aprobación.
- Un commit por funcionalidad, sección o lote de cambios relacionados. Nunca commits gigantes (ver `CLAUDE.md`).
- Mensajes en español que dicen qué cambió: "Mantenedor de marcas: crear y editar", no "cambios" ni "fix".

## 9. Siempre ejecutable **[Rúbrica C3]**
- La rama `main` siempre debe levantar con `npm start` sin errores críticos, porque el prototipo se revisa corriendo en la sesión de evaluación.
- No se sube a `main` una funcionalidad a medias que rompa algo que ya funcionaba.
