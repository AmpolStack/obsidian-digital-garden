---
status: seed
tags: [type/reference]
created: 2026-11-13
updated: 2026-11-13
icon: lucide-book-key
author: Heyther
---
## 1. Estructura objetivo

```
000 - Inicio/          → dashboard, convenciones, puntos de entrada
010 - Inbox/           → captura rápida sin procesar
        task/YYYY/MM/  → tareas nuevas (TaskNotes, por año/mes)
020 - Diario/          → notas diarias, semanales, metas
        YYYY/MM/YYYY-MM-DD.md → journal (por año/mes; plantilla Diaria)
        Semanas/       → weekly (YYYY-Www), opcional
        Metas.md
030 - Notas/           → conocimiento permanente (el corazón)
040 - Proyectos/       → trabajo activo con un fin
050 - Estudio/         → universidad, cursos, lecturas
060 - Recursos/        → plantillas, utilidades, checklists
        Plantillas/    → plantillas core (Diaria, Semanal, Proyecto, …)
        TaskNotes/     → sistema de TaskNotes (plantilla real + vistas; no es contenido)
                Templates/ → plantilla real de tarea
                Views/     → vistas .base (se recrean solas si faltan)
070 - Media/           → imágenes y adjuntos
080 - Archivo/         → terminado / inactivo
_private/              → privado y temporal (ignorado por git, sincronizado por Syncthing)
```

**Orden:** los prefijos numéricos fijan el orden en el explorador. No son decoración: `000` siempre está arriba (lo que abres), `080` siempre abajo (lo que ya no tocas).

---

## 2. Qué va en cada carpeta

| Carpeta                    | Contenido                                                 | Regla                                             |
| -------------------------- | --------------------------------------------------------- | ------------------------------------------------- |
| `000 - Inicio`             | Dashboard, este documento, MOCs raíz                      | Solo puntos de entrada, no contenido              |
| `010 - Inbox`              | Capturas sin clasificar y tareas nuevas (`task/YYYY/MM/`) | Debe vaciarse cada semana                         |
| `020 - Diario`             | Daily (`YYYY/MM/`), weekly (`Semanas/`), bitácora, metas  | Solo notas con fecha (o metas)                    |
| `030 - Notas`              | Conocimiento de desarrollo y temas                        | Una carpeta por tecnología/tema                   |
| `040 - Proyectos`          | Trabajo activo                                            | Una carpeta por proyecto                          |
| `050 - Estudio`            | Universidad, cursos, lecturas                             | Material académico                                |
| `060 - Recursos`           | Plantillas, utilidades, checklists                        | Herramientas y cómo-se-hace                       |
| `070 - Media`              | Imágenes y adjuntos                                       | Un solo lugar, nombres descriptivos               |
| `080 - Archivo`            | Notas y proyectos inactivos                               | Nunca se borra                                    |
| `060 - Recursos/TaskNotes` | Plantilla y vistas del plugin TaskNotes                   | **Carpeta de sistema**: no meter contenido propio |
| `_private`                 | Personal sensible, credenciales, scratch                  | **Nunca se sube a git**                           |

---

## 3. Zona de conocimiento (`030 - Notas`)

### 3.1 Estructura: plana por tecnología

Cada tecnología/tema con suficiente contenido tiene **una carpeta propia, todas al mismo nivel**. Los **lenguajes y sus frameworks son hermanos**, no anidados (`C#` junto a `ASP.NET`, `Java` junto a `Spring`, `Python` junto a `Django`):

```
030 - Notas/
   Angular/            → framework frontend
   React/              → librería frontend
   Web/                → HTML, CSS, JavaScript, TypeScript
   C#/                 → lenguaje (.NET)
   ASP.NET/            → framework web .NET
   WPF/                → framework de escritorio .NET
   Java/               → lenguaje
   Spring/             → framework Java
   Python/             → lenguaje
   Django/             → framework Python
   Datos/              → MongoDB, Redis, Kafka, Debezium
   DevOps/             → CI/CD, deployment, escalado, modelos, nube
   Observabilidad/     → logs, métricas, trazas, alertas
   Seguridad/
   Arquitectura/
   Licencias/
   Gobernanza/
   Azure/
```

Además, en la **raíz** de `030 - Notas` viven los MOCs de dominio, que cruzan varias tecnologías:

- `Backend.md`, `Frontend.md`, `Infraestructura.md`

### 3.2 El MOC da nombre a su carpeta

El **MOC** (Mapa de Contenido) es la nota índice de la carpeta y **lleva el mismo nombre que la carpeta**. Es la tabla de contenido y el punto de entrada del tema.

- `Angular/Angular.md` enlaza a todas las notas de Angular.
- `Spring/` agrupa Spring Boot, JPA, Security, Testing, Cloud.
- Lleva el tag `#type/moc`.

### 3.3 Por qué NO agrupar por dominio (Backend / Frontend / Infra)

Agrupar por dominio obliga a decidir una y otra vez *"¿JWT va en Backend o en Seguridad?"*, y añade un nivel de profundidad que no aporta. El dominio es una **vista**, no un lugar:

- Se expresa con el tag `#stack/backend`, `#stack/frontend`, `#stack/infra`…
- Y con los MOCs.

Resultado: cada nota tiene **un solo hogar obvio** (su tecnología) y **muchas vistas** (tags + enlaces).

### 3.4 Regla de ubicación

> Una nota vive en la carpeta de su **tecnología o tema principal**. Todo lo demás se conecta con enlaces.

Si dudas entre dos carpetas, la correcta es la que responde a *"¿de qué trata esto?"*, no a *"¿dónde lo usaría?"*.

---

## 4. Propiedades de las notas (frontmatter)

### 4.1 El mínimo obligatorio

Toda nota —incluidas las tareas— lleva estas cuatro propiedades:

```yaml
---
status: seed           # ver [[Convenciones]] § 8.1
tags:
  - stack/backend
  - type/concept
created: 2026-11-13
updated: 2026-11-13
---
```

- **`status`** es la propiedad de estado. Para una nota describe la **madurez**: `seed` (idea), `growing` (en desarrollo), `evergreen` (estable y fiable). Los ADR usan el ciclo de decisión y las tareas su avance, todo en la misma propiedad. Detalle en [[Convenciones]] § 8.1.
- **`tags`** son la **vista transversal** (`stack/*` para el dominio, `type/*` para la naturaleza). Detalle en [[Uso de Tags]].
- **`created` / `updated`** los mantiene el plugin **Linter** al guardar; no se escriben a mano.

### 4.2 `status` es una propiedad, no un tag

`status` **nunca** se escribe como `#seed` o `#evergreen`: es una propiedad del frontmatter. Los tags sirven para *cortar* el vault; `status` para *estados* de la nota. Son cosas distintas y no se mezclan.

> **Una sola propiedad, varios vocabularios.** `status` reúne la madurez de la nota (`seed`/`growing`/`evergreen`), el ciclo de un ADR (`proposed`/`accepted`/`rejected`/`superseded`/`deprecated`) y el avance de una tarea (`none`/`open`/`in-progress`/`done`). No existe `estado`. Ver [[Convenciones]] § 8.1 y [[Tareas y Bitácora]].