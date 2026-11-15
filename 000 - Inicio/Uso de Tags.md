---
status: seed
tags: [type/reference]
created: 2026-11-13
updated: 2026-11-13
author: Heyther
icon: lucide-book-key
---
Basado en las [[Convenciones]] del contenedor, se definen las siguientes reglas sobre los *tags*.
## Tags

### 1. Para qué sirven

> Los **enlaces** dicen *"con qué se relaciona esto"*. Los **tags** dicen *"cómo quiero cortar el vault por encima de las carpetas"*.

Un tag **no** es una segunda jerarquía de carpetas. Son **pocos, transversales y estables**. Si empiezas a crear `#backend/java/spring/seguridad`, volviste al problema original.

### 2. Taxonomía

**Familia 1: `#stack/*` (la vista por dominio; reemplaza Backend/Frontend):**

| Tag                     | Significado                     |
| ----------------------- | ------------------------------- |
| `#stack/backend`        | Lógica de servidor, APIs, datos |
| `#stack/frontend`       | Cliente, UI, navegador          |
| `#stack/infra`          | Despliegue, nube, CI/CD         |
| `#stack/datos`          | Bases de datos, mensajería, ORM |
| `#stack/observabilidad` | Logs, métricas, trazas, alertas |
| `#stack/seguridad`      | Auth, cifrado, permisos         |

**Familia 2: `#type/*` (qué clase de nota es):**

| Tag                    | Significado                       |
| ---------------------- | --------------------------------- |
| `#type/moc`            | Índice de una carpeta/tema        |
| `#type/concept`        | Explicación teórica               |
| `#type/command`        | Cheatsheet, CLI                   |
| `#type/config`         | Configuración, settings, snippets |
| `#type/checklist`      | Lista de pasos/verificación reutilizable |
| `#type/troubleshooting`| Resolución de problemas           |
| `#type/reference`      | Enlaces y docs externas           |
| `#type/project`        | Nota de proyecto (`040 - Proyectos`) |
| `#type/meeting`        | Nota de reunión                   |
| `#type/adr`            | Architecture Decision Record (decisión arquitectónica) |

> **Tags especiales (sin familia).** Algunos tags no llevan prefijo porque identifican un *mecanismo*, no un tema:
> - **`task`** → lo usa TaskNotes para identificar tareas. Toda nota con `tags: [task]` aparece en las vistas de tareas.
> - **`journal`** → nota de bitácora / diaria (plantilla Diaria). Sirve para listar/consultar el diario.
> - **`digital-garden`** → marca notas publicables del jardín digital (hoy: `README`).
> - **`weekly`** → nota semanal (plantilla Semanal).
>
> El vault **ya no usa tags heredados**: todo está en `stack/*`, `type/*` o en los especiales de arriba.

**Familia 3: el estado es una *propiedad* (`status`), no un tag.**

El estado vive en la propiedad `status`. Es **una sola propiedad** con todos los valores estandarizados, agrupados por tipo de nota. El **color** identifica el tipo: blanco/neutro = nota, morado = ADR, amarillo = tarea.

**Notas (madurez)** — color blanco/neutro:

| Valor       | Significado               |
| ----------- | ------------------------- |
| `seed`      | Captura rápida, sin pulir |
| `growing`   | Útil pero incompleta      |
| `evergreen` | Terminada y confiable     |

**ADR (ciclo de decisión)** — color morado:

| Valor        | Significado                            |
| ------------ | -------------------------------------- |
| `proposed`   | Propuesta, aún no decidida             |
| `accepted`   | Aceptada y vigente                     |
| `rejected`   | Descartada                             |
| `superseded` | Reemplazada por un ADR posterior       |
| `deprecated` | Ya no se recomienda, sin sustituto aún |

**Tareas (avance)** — color amarillo:

| Valor         | Significado |
| ------------- | ----------- |
| `none`        | Sin estado  |
| `open`        | Pendiente   |
| `in-progress` | En curso    |
| `done`        | Completada  |

Así el estado aparece en el panel de Propiedades (con su selector) sin ensuciar la lista de tags. Filtrar por `status: seed` te dice exactamente qué falta madurar; los **botones de selección** muestran solo los valores del dominio de la carpeta (p. ej. en `010 - Inbox/task` solo `none/open/in-progress/done`).

**Familia 4: `#tech/*` (opcional):** `#tech/angular`, `#tech/spring`, `#tech/azure`. Solo si de verdad vas a filtrar por tecnología. Como la carpeta ya te la da, suele ser redundante: **empezar sin esta familia**.

### 3 Reglas de tags

1. **Siempre en el frontmatter**, nunca sueltos en el texto.
2. **Minúsculas y kebab-case**, sin espacios ni tildes: `stack/observabilidad`.
3. **Máximo 3 niveles.** Un 4º nivel es señal de que quieres un enlace, no un tag.
4. **No etiquetes lo obvio.** Una nota en `Angular/` no necesita `#angular`.
5. **No crees un tag para algo que ya es una carpeta.**
6. **Prefijo por familia** (`stack/`, `type/`) para que el panel de tags quede agrupado. El estado no es un tag: es la propiedad `status`.

### 4. Ejemplo aplicado

Antes:

```
003 - Desarrollo/Backend/Lenguajes/C#/ASP.NET/HealthChecks/Health Check.md
```

Después:

```
030 - Notas/ASP.NET/Health Check.md
---
status: growing
tags:
  - stack/observabilidad
  - type/concept
created: 2026-02-09
updated: 2026-08-14
---
```

- **Hogar:** `ASP.NET/` (su tecnología).
- **Vistas:** aparece en `#stack/observabilidad`, en `#type/concept` y en `status: growing`.
- **Enlaces:** lo enlazan `Health Checks.md` y `Observabilidad.md`.
