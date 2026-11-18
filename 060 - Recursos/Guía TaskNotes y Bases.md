---
status: seed
tags: [type/reference]
created: 2026-11-15
updated: 2026-11-17
author: Heyther
icon: lucide-layout-dashboard
---

# Guía: TaskNotes y Bases

> Guía práctica para **usar TaskNotes** y para **crear vistas** (listas, tarjetas con portada y resúmenes numéricos) en los archivos `.base` que incrustas en tus plantillas. Todo con funciones nativas de Obsidian: **sin CSS ni código**.
>
> Complementa a [[Tareas y Bitácora]] (el modelo) y a [[Start Here]] (el recorrido inicial). Aquí está el *cómo se hace*.

## Índice

- [[#1. La idea en una línea]]
- [[#2. TaskNotes en este vault]]
- [[#3. Qué es un .base y cómo se incrusta]]
- [[#4. Anatomía de un .base]]
- [[#5. Tipos de vista (layouts)]]
- [[#6. La vista gráfica: Cards con portada]]
- [[#7. Recetas para copiar]]
- [[#8. Resúmenes y gráficos]]
- [[#9. El panel del día]]
- [[#10. Trampas comunes]]
- [[#11. Referencias]]

---

## 1. La idea en una línea

**Una tarea = una nota Markdown.** TaskNotes la crea y la mantiene; **Bases** la lee por sus propiedades y la muestra. Una **vista** es un archivo `.base` (texto YAML) que decide *qué* notas mostrar y *cómo* mostrarlas.

```
TaskNotes  →  escribe la nota + frontmatter  →  Bases la consulta  →  tú la ves en una vista
```

Todo lo demás de esta guía sale de esas dos piezas.

---

## 2. TaskNotes en este vault

- **Plugin:** TaskNotes 4.18.x. Una tarea es una nota `.md` con el tag `task`.
- **Dónde viven:** las nuevas caen en `010 - Inbox/task/YYYY/MM/`. Al procesarlas se mueven al proyecto. La ubicación **no** importa para las vistas: filtran por tag.
- **Plantilla real:** `060 - Recursos/TaskNotes/Templates/Task.md` (con `tags: [task]`).
- **Vistas:** `060 - Recursos/TaskNotes/Views/` (`.base`).

### 2.1 Frontmatter de una tarea

TaskNotes lo escribe por ti. Lo relevante para las vistas:

| Propiedad | Para qué |
| --- | --- |
| `status` | `none` · `open` · `in-progress` · `done` |
| `priority` | `none` · `low` · `normal` · `high` |
| `due` | vencimiento (fecha) |
| `scheduled` | cuándo la trabajarás (fecha) |
| `projects` / `contexts` | enlaces a proyectos / contextos |
| `timeEstimate` | minutos estimados |
| `completedDate` | fecha en que se marcó `done` |
| `recurrence` / `complete_instances` | tareas recurrentes y sus ocurrencias hechas |
| `created` / `updated` | fechas del vault |
| `banner` | imagen de portada (ver §6) |

### 2.2 Crear y gestionar

1. **Rápido:** paleta de comandos → **TaskNotes: Crear nueva tarea**.
2. **Lenguaje natural:** `Llamar al cliente mañana 3pm @casa #urgente high`.
3. **Desde un checkbox:** pon el cursor en `- [ ] algo` → **TaskNotes: Convertir en tarea**.
4. **Gestionar:** clic derecho sobre la tarea → menú (estado, prioridad, fechas, temporizador, archivar).

> **Regla de oro:** no edites el frontmatter de una tarea a mano. Usa el menú de tarea; así `completedDate`, `complete_instances`, etc. quedan consistentes.

---

## 3. Qué es un .base y cómo se incrusta

Un `.base` es un archivo de texto con YAML. Vive en la bóveda como cualquier nota. Hay dos formas de usarlo:

**a) Incrustar el archivo completo** (usa su primera vista):

```markdown
![[060 - Recursos/TaskNotes/Views/tasks-default.base]]
```

**b) Incrustar una vista concreta por su nombre** (lo que hacen tus plantillas):

```markdown
![[060 - Recursos/TaskNotes/Views/daily-dashboard.base#Completadas hoy]]
```

El `#Nombre de la vista` debe coincidir **exactamente** con el `name:` de esa vista dentro del `.base`.

**c) Como bloque dentro de una nota** (sin archivo aparte):

````markdown
```base
filters:
  and:
    - file.hasTag("task")
views:
  - type: table
    name: Tareas
```
````

> Para tus plantillas conviene la opción **(b)**: un solo `.base` compartido, incrustado por vistas. Si editas el `.base`, **todas** las notas que lo incrustan se actualizan solas.

Para crear uno: paleta → **Bases: Create new base**, o crea a mano un archivo `algo.base`.

---

## 4. Anatomía de un .base

Un `.base` tiene hasta cinco bloques. Todos son opcionales salvo `views`.

```yaml
filters:        # qué notas entran (global)
formulas:       # propiedades calculadas (formula.algo)
properties:     # nombres para mostrar (displayName)
summaries:      # resúmenes personalizados
views:          # cómo se ve; puede haber varias
```

### 4.1 `filters` — qué entra

Se combinan con `and`, `or` y `not`:

```yaml
filters:
  and:
    - file.hasTag("task")
    - or:
        - status == "open"
        - status == "in-progress"
```

Funciones útiles: `file.hasTag("x")`, `file.inFolder("x")`, `file.hasLink(this.file)`, `file.ext == "md"`, `file.hasProperty("x")`. Los valores de texto van **entre comillas**.

### 4.2 `formulas` — propiedades calculadas

Se referencian como `formula.nombre`. Ejemplos reales de tus vistas:

```yaml
formulas:
  dueIn: 'if(due.isEmpty(), "", date(due).format("MMM D"))'
  isDueToday: '(due.isEmpty() == false) && date(due).format("YYYY-MM-DD") == today().format("YYYY-MM-DD")'
```

Fechas: `date(x)`, `today()`, `now()`, `.format("YYYY-MM-DD")`, `.isEmpty()`. Listas: `list(x)`, `.map(...)`, `.filter(...)`, `.contains(...)`, `.length`.

> Si la vista se va a incrustar en notas diarias, **no uses `today()`** en los filtros de fecha: usa `formula.refDay` / `formula.refDate` (§4.6).

### 4.3 `properties` — nombres para mostrar

```yaml
properties:
  status:
    displayName: Estado
  formula.dueIn:
    displayName: Vence en
```

> Los `displayName` solo afectan a la **presentación** (cabeceras, etiquetas). En filtros y fórmulas se sigue usando el nombre real.

### 4.4 `summaries` — resúmenes propios

Ver §8. Se definen aquí y se asignan por vista.

### 4.5 `views` — las vistas

Cada vista es un elemento de la lista:

```yaml
views:
  - type: table
    name: Mi vista
    limit: 20
    filters:            # filtro solo para esta vista
      and:
        - status != "done"
    order:              # columnas / propiedades a mostrar
      - file.name
      - status
      - priority
    sort:               # orden de las filas
      - property: due
        direction: ASC
    groupBy:            # agrupar por una propiedad
      property: status
      direction: ASC
    summaries:          # resúmenes al pie / por grupo
      timeEstimate: Sum
```

- `name` es el nombre con el que la incrustas (`#Nombre`).
- `order` = columnas de una tabla o propiedades de una tarjeta.
- `sort` = lista de `{property, direction}` (`ASC`/`DESC`).
- `groupBy` + `groupOrder` = agrupar y elegir el orden/visibilidad de los grupos.

### 4.6 `this` y fechas relativas: el "hoy" de cada nota

`today()` devuelve **el día en que se lee la vista**, no el día de la nota. Por eso, si incrustas una vista con `today()` en una nota diaria antigua, "hoy" sigue siendo la fecha actual y los resultados se ven mal (p. ej. "Notas creadas hoy" o "Completadas hoy" dejan de coincidir con ese día).

La solución es usar **`this`** (la nota que contiene el `.base`) para sacar **su** fecha, con reserva a `today()` cuando el `.base` se abre suelto o en una nota que no es diaria. Se define una vez, al inicio del `.base`:

```yaml
formulas:
  refDay: 'if(/^\d{4}-\d{2}-\d{2}$/.matches(this.file.basename), this.file.basename, today().format("YYYY-MM-DD"))'
  refDate: 'date(formula.refDay)'
```

- **`refDay`** → la fecha como texto (`"2026-11-16"`). Úsalo al comparar con `.format("YYYY-MM-DD")` y en `.contains(...)`.
- **`refDate`** → la misma fecha como objeto fecha. Úsalo en aritmética y comparaciones de fecha (`date(x) < formula.refDate`, `formula.refDate + "7 days"`).

Claves del patrón:

- `this.file.basename` es el nombre **sin** extensión (`"2026-11-16"`); ojo: `this.file.name` **sí** incluye `.md` (`"2026-11-16.md"`). De ahí el regex.
- Si el `.base` se abre **suelto**, `this` es el propio archivo `.base` → el regex no casa → cae a `today()`. Nada se rompe.
- En una nota que **no** se llama como una fecha (p. ej. `Start Here`), también cae a `today()`.

> En resumen: **donde antes escribías `today()`, escribe `formula.refDay` / `formula.refDate`** en las vistas que incrustes en notas diarias. Los `.base` de este vault ya están actualizados así.

---

## 5. Tipos de vista (layouts)

| `type` | Layout | Para qué |
| --- | --- | --- |
| `table` | Tabla | Comparar valores; admite `summaries` |
| `list` | Lista | Viñetas compactas de una línea |
| `cards` | Tarjetas | Cuadrícula **visual** con portada (§6) |
| `kanban` | Kanban | Columnas por una propiedad agrupada |
| `map` | Mapa | Requiere el plugin oficial **Maps** |
| `tasknotesTaskList` | Lista de tareas | Lista con checkbox y metadatos (la tuya de siempre) |
| `tasknotesKanban` | Kanban de tareas | Kanban con acciones de TaskNotes |
| `tasknotesCalendar` | Calendario | Calendario de tareas (semana/día) |
| `tasknotesMiniCalendar` | Minicalendario | Calendario compacto |

> Los `tasknotes*` son los que ya usan `tasks-default.base`, `kanban-default.base`, etc. Los `table`/`list`/`cards`/`kanban` son **núcleo de Obsidian** y no necesitan nada extra.

---

## 6. La vista gráfica: Cards con portada

`cards` es el layout más visual de Bases. Muestra cada nota como una tarjeta y, opcionalmente, una **imagen de portada**.

```yaml
views:
  - type: cards
    name: Mis tarjetas
    filters:
      and:
        - file.hasTag("task")
    order:
      - file.name
      - status
      - priority
    image: note.banner          # propiedad que contiene la imagen
    imageAspectRatio: 0.6       # alto/ancho de la portada (1 = cuadrada)
    cardSize: 200               # ancho de la tarjeta en px
```

Opciones:

- **`image`**: la propiedad con la imagen. Puede ser:
  - un enlace a un adjunto: `banner: "[[Pasted image 20261113171856.png]]"`;
  - una URL externa: `banner: https://...`;
  - un color hex (se pinta como fondo).
- **`imageFit`**: se **omite** para *Cover* (rellena y recorta) o `contain` para *Contain* (escala sin recortar).
- **`imageAspectRatio`**: `0.6` ≈ franja ancha; `1` = cuadrada.
- **`cardSize`**: ancho en px (por defecto 200).

**Cómo conseguir la portada:** añade `banner` al frontmatter de la nota. Tus tareas ya la traen (`banner: "[[Pasted image 20261113171856.png]]"`), así que aparecen con imagen. Las notas sin `banner` muestran un hueco: no es un error.

> Esto es lo más "gráfico" que ofrece Bases hoy **sin plugins ni CSS**. No hay un layout de gráfico de barras nativo; para eso mira §8.

---

## 7. Recetas para copiar

Añade cada bloque dentro de `views:` de tu `.base`. Están probadas con la sintaxis de tus vistas actuales.

> Estas recetas usan `formula.refDay` / `formula.refDate` (§4.6) para que "hoy" sea **el día de la nota** cuando el `.base` se incrusta en una nota diaria. Define estas dos fórmulas una vez al inicio de tu `.base`:
>
> ```yaml
> formulas:
>   refDay: 'if(/^\d{4}-\d{2}-\d{2}$/.matches(this.file.basename), this.file.basename, today().format("YYYY-MM-DD"))'
>   refDate: 'date(formula.refDay)'
> ```
>
> Si prefieres el comportamiento clásico (siempre la fecha actual), cambia `formula.refDay` por `today().format("YYYY-MM-DD")` y `formula.refDate` por `today()`.

### 7.1 Tareas de hoy

```yaml
- type: tasknotesTaskList
  name: Hoy
  filters:
    and:
      - file.hasTag("task")
      - or:
          - and:
              - due.isEmpty() == false
              - date(due).format("YYYY-MM-DD") == formula.refDay
          - and:
              - scheduled.isEmpty() == false
              - date(scheduled).format("YYYY-MM-DD") == formula.refDay
  sort:
    - property: due
      direction: ASC
```

### 7.2 Tareas completadas hoy

```yaml
- type: tasknotesTaskList
  name: Completadas hoy
  filters:
    and:
      - file.hasTag("task")
      - completedDate.isEmpty() == false
      - date(completedDate).format("YYYY-MM-DD") == formula.refDay
  sort:
    - property: completedDate
      direction: DESC
```

### 7.3 Tareas pendientes (incluye recurrentes)

```yaml
- type: tasknotesTaskList
  name: Pendientes
  filters:
    and:
      - file.hasTag("task")
      - or:
          - and:
              - recurrence.isEmpty()
              - status != "done"
          - and:
              - recurrence.isEmpty() == false
              - complete_instances.map(date(value).format("YYYY-MM-DD")).contains(formula.refDay) != true
  sort:
    - property: due
      direction: ASC
```

### 7.4 Tareas vencidas

```yaml
- type: tasknotesTaskList
  name: Vencidas
  filters:
    and:
      - file.hasTag("task")
      - status != "done"
      - due.isEmpty() == false
      - date(due) < formula.refDate
  sort:
    - property: due
      direction: ASC
```

### 7.5 Tareas de esta semana

```yaml
- type: tasknotesTaskList
  name: Esta semana
  filters:
    and:
      - file.hasTag("task")
      - status != "done"
      - due.isEmpty() == false
      - date(due).format("YYYY-MM-DD") >= formula.refDay
      - date(due).format("YYYY-MM-DD") <= (formula.refDate + "7 days").format("YYYY-MM-DD")
  sort:
    - property: due
      direction: ASC
```

### 7.6 Notas creadas hoy (sin tareas ni el diario)

```yaml
- type: list
  name: Notas creadas hoy
  filters:
    and:
      - file.ext == "md"
      - '!file.hasTag("task")'
      - '!file.hasTag("journal")'
      - file.ctime.format("YYYY-MM-DD") == formula.refDay
  order:
    - file.name
    - file.folder
  sort:
    - property: file.ctime
      direction: DESC
```

### 7.7 Tareas relacionadas con la nota actual

Cuando el `.base` se incrusta en una nota, `this.file` es **esa** nota. Ideal para notas de proyecto:

```yaml
- type: tasknotesTaskList
  name: Tareas de este proyecto
  filters:
    and:
      - file.hasTag("task")
      - file.hasLink(this.file)
  sort:
    - property: due
      direction: ASC
```

### 7.8 Resumen numérico (tabla con totales)

Cuenta y suma por estado; el total sale al pie o por grupo:

```yaml
- type: table
  name: Resumen de tareas
  filters:
    and:
      - file.hasTag("task")
  groupBy:
    property: status
    direction: ASC
  order:
    - file.name
    - status
    - priority
    - timeEstimate
  summaries:
    timeEstimate: Sum
```

---

## 8. Resúmenes y gráficos

Bases **no** dibuja gráficos de barras, pero sí resume números. Hay tres niveles:

### 8.1 Resúmenes integrados (`summaries`)

Se asignan por vista: `propiedad: NombreDelResumen`.

| Tipo de dato | Resúmenes disponibles |
| --- | --- |
| Número | `Average`, `Min`, `Max`, `Sum`, `Range`, `Median`, `Stddev` |
| Fecha | `Earliest`, `Latest`, `Range` |
| Booleano | `Checked`, `Unchecked` |
| Cualquiera | `Empty`, `Filled`, `Unique` |

```yaml
summaries:
  timeEstimate: Sum
  completedDate: Latest
```

### 8.2 Resúmenes personalizados

En el bloque `summaries` del `.base`, con `values` (la lista de valores de esa columna):

```yaml
summaries:
  promedio: 'values.filter(value.isType("number")).mean().round(2)'
```

Luego se asigna igual: `timeEstimate: promedio`.

> Ojo: el `Average` integrado cuenta los vacíos como 0. Si tienes muchos huecos, usa un resumen personalizado con `filter(value.isType("number"))`.

### 8.3 "Gráficos" de verdad

- **`groupBy`** en `table`/`kanban`: la forma nativa de ver una distribución (p. ej. tareas por estado).
- **Plugin `contribution-graph`** (ya instalado): mapa de calor para hábitos o constancia diaria.
- **Plugin `dataview`** (instalado pero **desactivado**): tablas y bloques `dataviewjs` para gráficos a medida (más potente, pero más pesado y ya no es Bases). En este vault no se usa, así que está apagado para acelerar el arranque.
- **Ejemplo en tu vault:** `060 - Recursos/TaskNotes/Views/pomodoro-stats.base` resume pomodoros con `summaries` (`Sum`) agrupados por día y mes. Es el patrón a copiar para "cuántas X por periodo".

---

## 9. El panel del día

La plantilla [[Plantilla Diaria]] incrusta tres vistas de `060 - Recursos/TaskNotes/Views/daily-dashboard.base`:

```markdown
## Panel del día

### Terminadas hoy
![[060 - Recursos/TaskNotes/Views/daily-dashboard.base#Completadas hoy]]

### Pendientes
![[060 - Recursos/TaskNotes/Views/daily-dashboard.base#Pendientes]]

### Notas creadas hoy
![[060 - Recursos/TaskNotes/Views/daily-dashboard.base#Notas creadas hoy]]
```

- **Completadas hoy:** tareas con `completedDate` = la fecha de la nota. Tarjetas con `banner`.
- **Pendientes:** tareas abiertas (incluye recurrentes aún no hechas ese día).
- **Notas creadas hoy:** notas `.md` creadas ese día, sin tareas ni el propio diario (`!file.hasTag("journal")`).

El "hoy" de estas vistas es **el día de la propia nota diaria**, no el día en que la abres (§4.6): al abrir la nota del 15 ves lo del 15, aunque hoy sea otra fecha. Se logra con la fórmula `refDay` de `daily-dashboard.base`.

Todas usan el layout `cards` con portada `note.banner`. Para cambiarlas, edita `daily-dashboard.base` y se actualizan en todas las notas diarias.

---

## 10. Trampas comunes

| Síntoma | Causa | Solución |
| --- | --- | --- |
| "Unable to parse your base file" | Una expresión con `:` sin comillas | Envuelve toda la expresión en comillas simples: `'if(a, "x: y", "")'` |
| La vista muestra todo, sin filtrar | Texto sin comillas: `status != reading` | Pon comillas al valor: `status != "reading"` |
| Error al empezar una línea con `!` | YAML lee `!` como una etiqueta | Entrecomilla: `'!file.hasTag("task")'` |
| Falla al usar `date(x)` con campos vacíos | El campo no existe en esa nota | Guarda antes: `x.isEmpty() == false` |
| `this` no encuentra nada | No hay nota contenedora (vista abierta suelta) | Úsalo solo en `.base` incrustados en una nota |
| "Hoy" muestra el día actual aunque abras una nota antigua | La vista usa `today()` en vez de la fecha de la nota | Usa `formula.refDay` / `formula.refDate` (§4.6) |
| Mis cambios en los `.base` de TaskNotes desaparecen | TaskNotes recrea las vistas por defecto **si el archivo falta** (o al regenerarlas) | No borres esos archivos y, si se regeneran, vuelve a aplicar el patrón `refDay` (§4.6); para algo propio y estable, **crea tu propio `.base`** |
| El `Average` sale muy bajo | Los vacíos cuentan como 0 | Resumen personalizado con `filter(value.isType("number"))` |

---

## 11. Referencias

- Documentación de TaskNotes: [tasknotes.dev](https://tasknotes.dev/)
- Bases (Obsidian): [Sintaxis](https://help.obsidian.md/bases/syntax) · [Vistas](https://help.obsidian.md/bases/views) · [Funciones](https://help.obsidian.md/bases/functions)
- Notas del vault: [[Tareas y Bitácora]] · [[Convenciones]] · [[Estructura de Archivos]] · [[Start Here]]
- Vistas de ejemplo: `060 - Recursos/TaskNotes/Views/` (`tasks-default.base`, `agenda-default.base`, `pomodoro-stats.base`, `relationships.base`, `daily-dashboard.base`).
