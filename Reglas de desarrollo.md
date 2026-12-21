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
**Cada sección tiene su propia carpeta** en las pantallas, los componentes, la API y los servicios. Las secciones son las del menú del diseño: `dashboard`, `reports` (Reportes), `catalogs` (Mantenedores), `tools` (Herramientas), más `login` y `settings` (Configuración, a la que se entra desde el menú de usuario; su primera subsección es `users`, decidido 20-11-2026). Los nombres van en inglés (ver §5).

```
CENCOmpliance/
├── app/                         ← pantallas (Vue)
│   ├── pages/
│   │   ├── index.vue            ← Dashboard
│   │   ├── login.vue
│   │   ├── reports/             ← products.vue, brands.vue, specialists.vue, management.vue, committee.vue
│   │   ├── catalogs/            ← products.vue, brands.vue, specialists.vue
│   │   ├── tools/               ← data-upload.vue
│   │   ├── settings.vue         ← Configuración: encabezado + submenú
│   │   └── settings/            ← index.vue (lleva a users), users.vue
│   ├── components/
│   │   ├── common/              ← piezas reutilizables: tablas, botones, modales, filtros, indicadores
│   │   ├── ui/                  ← componentes de shadcn-vue (ajustados al mockup)
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── reports/
│   │   ├── catalogs/
│   │   ├── tools/
│   │   └── settings/
│   ├── composables/             ← lógica de pantalla reutilizable (useXxx.ts)
│   ├── layouts/                 ← default (menú y hoja) y auth (login)
│   ├── middleware/              ← protección de pantallas (sesión)
│   ├── utils/                   ← funciones chicas de pantalla (getInitials, getRoleLabel)
│   └── assets/css/
├── server/                      ← API (Nitro), en capas
│   ├── api/<section>/           ← 1. rutas: reciben la petición y responden
│   ├── services/<section>/      ← 2. lógica de negocio (cruce, indicadores, cierres)
│   ├── repositories/            ← 3. acceso a datos con Prisma (uno por entidad)
│   ├── middleware/              ← protección de la API (sesión)
│   └── utils/                   ← funciones comunes del servidor (requireAdmin, getIdParam…)
├── shared/schemas/              ← esquemas Zod usados por pantallas y servidor
├── shared/types/                ← tipos compartidos (usuario de la sesión)
├── prisma/                      ← schema.prisma, migraciones, seed (datos simulados) y createAdmin.ts (primera administradora)
├── tests/                       ← pruebas de la lógica de negocio
└── data/                        ← base SQLite local (no se versiona)
```

- **[Rúbrica C4] El código sigue la arquitectura documentada:** las llamadas van siempre ruta → service → repository. Una ruta nunca usa Prisma directamente, y un componente nunca tiene lógica de negocio.
- Si la estructura cambia, se actualizan este archivo y los diagramas C4 **[Rúbrica C1]**.

## 4. Componentes
- **Todo elemento de pantalla se crea como componente** para poder reutilizarlo. Las páginas (`pages/`) solo arman componentes, no tienen HTML largo.
- Si un componente sirve en más de una sección, va en `components/common/`. Si es propio de una sección, va en la carpeta de esa sección.
- Un componente recibe datos por `props` y avisa cambios con `emits`. No lee la API por su cuenta, salvo que sea el componente principal de la página.

## 5. Nombres **[Rúbrica C4: nomenclatura consistente]**
- **Todo el código se nombra en inglés (decidido 19-11-2026):** archivos, carpetas, variables, funciones, tipos, componentes, páginas (y por lo tanto las URL), rutas de la API, modelos de Prisma y scripts de npm. ~~Nombres del dominio en español.~~
- **Siguen en español:** los textos que se ven en pantalla, los comentarios (los pocos que haya, ver §5.1), las descripciones de las pruebas y la documentación (.md).
- Los nombres del dominio siguen siempre esta tabla, para que el código calce con el informe y el diseño:

| Informe / diseño | Código |
| --- | --- |
| Producto | `Product` |
| Marca | `Brand` |
| Especialista | `Specialist` |
| Carga (de datos SCCM) | `DataUpload` |
| Cierre mensual | `MonthlyClose` |
| Indicador | `Indicator` |
| Tipo de pago (Pago, Free, Freemium, Incluido) | `PaymentType` |
| Autorización (Autorizado / No autorizado) | `Authorization` |
| Administración (Administra Licen, Marca Externa, Gratuita) | `Administration` |
| Usuario | `User` |
| Bitácora | `AuditLog` |
| Reportes / Mantenedores / Herramientas | `reports` / `catalogs` / `tools` |
| Reporte Gestión / Comité | `management` / `committee` |
| Carga de datos (vista) | `data-upload` |

- Componentes en PascalCase: `ProductTable.vue`, `BrandFilter.vue`.
- Composables con prefijo `use`: `useFilters.ts`.
- Servicios y repositorios por entidad: `productService.ts`, `productRepository.ts`.
- Páginas y rutas de la API en minúsculas con guion: `data-upload.vue`, `server/api/reports/committee.get.ts`.

### 5.1 Comentarios (decidido 19-11-2026)
- **Nunca se agregan comentarios en el código, salvo que sean estrictamente necesarios o complementen el código. El código debe hablar por sí solo.**
- Si hace falta un comentario para entender qué hace algo, primero se mejora el nombre o se separa en una función con un nombre claro.
- **Se permite** un comentario corto cuando explica un *porqué* que el código no puede decir. Por ejemplo, una restricción de un requisito (RNF-05: solo 127.0.0.1) o un comportamiento no evidente de una librería.
- **No se permiten** comentarios que repiten lo que dice el código, separadores de secciones, JSDoc obvios ni referencias al mockup o a la rúbrica. Eso va en los .md.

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
