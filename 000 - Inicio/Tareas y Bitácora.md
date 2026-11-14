---
created: 2026-11-13
updated: 2026-11-13
estado: seed
author: Heyther
icon: lucide-book-key
tags:
  - type/reference
---
## 1. Tareas (TaskNotes)

> Plugin: **TaskNotes 4.18.2**. Una tarea = una nota Markdown. Las vistas son **Bases** (`.base`) y filtran por el tag `task`.

### 1.1 Modelo

**Una tarea = una nota.** Cada tarea es un archivo `.md` con frontmatter. Como las vistas filtran por el tag `task`, **da igual en qué carpeta esté**: mientras tenga el tag, aparece en todas las vistas (lista, kanban, calendario, agenda).

### 1.2 Frontmatter de una tarea

TaskNotes escribe este frontmatter por ti; no lo teclees a mano:

```yaml
---
estado: seed            # madurez de la nota (se escribe solo; ver abajo)
tags:
  - task
status: open            # none | open | in-progress | done
priority: normal        # none | low | normal | high
due: 2026-11-20         # opcional (vencimiento)
scheduled: 2026-11-18   # opcional (cuándo la trabajarás)
projects:
  - "[[Jobby]]"         # enlaces a notas de proyecto
contexts:
  - "#stack/backend"    # dónde / sobre qué
timeEstimate: 90        # minutos (opcional)
created: 2026-11-13
updated: 2026-11-13
---
```

- **`status`** y **`priority`** usan los valores por defecto de TaskNotes. Si prefieres `todo/doing/done`, se renombran en *Ajustes → TaskNotes → Propiedades de tareas*.
- **`estado`** lo añade TaskNotes automáticamente con valor `seed` (configurado como campo de usuario *Estado de la nota*). Así las tareas cumplen la regla "toda nota lleva `estado`". No lo confundas con `status`: `status` es el avance de la tarea; `estado` es la madurez de la nota.
- **`created` / `updated`** los escribe TaskNotes (sus campos *Date Created / Date Modified* están remapeados a esas claves). Coinciden con los del resto del vault, así que el Linter no los pisa.
- **`projects`** son **enlaces** a notas reales del vault: cualquier nota puede ser proyecto.
- Las tareas llevan el tag `task`; el resto de tags del vault (`stack/*`, `type/*`) siguen aplicando.

### 1.3 Dónde viven

| Momento                          | Ubicación                                              |
| -------------------------------- | ------------------------------------------------------ |
| Tarea nueva (modal / calendario) | `010 - Inbox/task/YYYY/MM/` (se crea sola por año/mes) |
| Tarea de proyecto (al procesar)  | `040 - Proyectos/<proyecto>/`                          |
| Convertida desde una nota        | Junto a la nota de origen                              |
| Terminada / inactiva (archivar)  | `080 - Archivo/`                                       |

> **Todo entra por `010 - Inbox`.** Las tareas nuevas caen en `010 - Inbox/task/YYYY/MM/` (TaskNotes usa la plantilla de carpeta `010 - Inbox/task/YYYY/MM` y crea las subcarpetas de año/mes solo). Al procesarla la mueves a su proyecto. Su ubicación no afecta a las vistas (filtran por tag).

### 1.4 Cómo crear y usar tareas

1. **Crear (rápido):** paleta de comandos → **TaskNotes: Crear nueva tarea**.
2. **Desde el calendario:** en la vista de calendario de TaskNotes, haz clic en un día o franja horaria → se abre el modal con esa fecha.
3. **Lenguaje natural:** `Llamar al cliente mañana 3pm @casa #urgente high` → TaskNotes extrae fecha, contexto, tag y prioridad.
4. **Convertir un checkbox:** pon el cursor en una línea (`- [ ] algo`) y usa **TaskNotes: Convertir en tarea**. La línea queda enlazada a la nueva nota.
5. **Gestionar:** clic derecho sobre una tarjeta/enlace → menú de tarea (estado, prioridad, fechas, archivar, temporizador).
6. **Mover en el kanban:** arrastra la tarjeta entre columnas (columnas = valores de `status`).

### 1.5 Vistas

TaskNotes gestiona sus vistas en **`060 - Recursos/TaskNotes/Views/`** y las recrea solo si faltan. Comandos:

- **TaskNotes: Abrir vista de tareas** → `tasks-default.base`
- **TaskNotes: Abrir vista kanban** → `kanban-default.base`
- **TaskNotes: Abrir vista de calendario** → `calendar-default.base`
- **TaskNotes: Abrir agenda** → `agenda-default.base`
- **TaskNotes: Abrir minicalendario** → `mini-calendar-default.base`

Para incrustar una vista en cualquier nota (journal, proyecto…):

```markdown
![[060 - Recursos/TaskNotes/Views/tasks-default.base]]
```

### 1.6 Plantilla de tarea

La plantilla de tarea **es un archivo real** del vault:

```
060 - Recursos/TaskNotes/Templates/Task.md
```

TaskNotes lo usa al crear cada tarea (lo apunta en *Ajustes → TaskNotes → Valores por defecto de tareas → Plantilla del cuerpo*). Contenido:

```markdown
---
estado: seed
tags:
  - task
---

{{details}}

## Pasos
- [ ]

## Notas
```

- **`{{details}}`** inserta lo que escribiste en *Detalles*. Otras variables: `{{title}}`, `{{date}}`, `{{dueDate}}`, `{{scheduledDate}}`, `{{priority}}`, `{{status}}`, `{{tags}}`, `{{hashtags}}`, `{{timeEstimate}}`, `{{parentNote}}`.
- **`tags: [task]`** asegura que toda tarea nazca con el tag que usan las vistas. La carpeta `060 - Recursos/TaskNotes/Templates/` está en *carpetas excluidas*, así que la plantilla **no** aparece como tarea.
- El frontmatter de la plantilla son **valores por defecto**: si en el modal escribes un tag o cambias el estado, lo tuyo manda.
- Para cambiar la plantilla, **edita ese archivo** (no el texto en ajustes). Si algún día usas varias, apunta `bodyTemplate` a otro `.md`.

### 1.7 Reglas

1. Toda tarea nace con `status` y `priority`; añade `due` **o** `scheduled` para que entre en la agenda.
2. Las vistas (lista, kanban, calendario, agenda) son el centro de operaciones; no las dupliques a mano.
3. **Un solo sistema.** No crear checkboxes sueltos para cosas que son tareas reales: conviértelos.
4. **No edites el frontmatter de tareas a mano** salvo casos puntuales; usa el menú de tarea.

---

## 2. Diario, calendario y bitácora

### 2.1 Configuración

- **Periodic Notes (comunitario, 0.0.17):** gestiona la bitácora periódica. Daily habilitado → carpeta `020 - Diario`, formato `YYYY/MM/YYYY-MM-DD` (el `/` crea subcarpetas año/mes), plantilla **`060 - Recursos/Plantillas/Plantilla Diaria`**. Weekly habilitado → carpeta `020 - Diario/Semanas`, formato `gggg-[W]ww`, plantilla **`060 - Recursos/Plantillas/Plantilla Semanal`**. Monthly/quarterly/yearly deshabilitados.
- **Daily Notes (core):** se mantiene con la misma carpeta/formato/plantilla (`YYYY/MM/YYYY-MM-DD`), para que el comando *Abrir la nota diaria de hoy* siga funcionando. Periodic Notes toma el relevo cuando está habilitado.
- **Crear la nota de hoy:** paleta de comandos → **Abrir la nota diaria de hoy** (o **Periodic Notes: Abrir la nota diaria de hoy**). Se crea `020 - Diario/2026/11/2026-11-13.md` con la bitácora.
- **Semanal:** **Periodic Notes: Abrir la nota semanal** crea `020 - Diario/Semanas/2026-W46.md` con la plantilla `Plantilla Semanal` (tag `weekly`).

> **Ojo con el calendario de TaskNotes.** Ese calendario **solo crea tareas** (con fecha *Due*/*Scheduled*), no notas de bitácora. Para la bitácora usa **Abrir la nota diaria de hoy** o el calendario de **Periodic Notes**, que sí abre/crea la nota del día.

### 2.2 La bitácora *es* la nota diaria

La nota diaria no es un diario de texto libre: es la **bitácora de cierre**. Contiene:

- Tareas completadas
- Puntaje de energía (1-5)
- Puntaje de satisfacción (1-5)
- Qué funcionó / qué no funcionó
- Pendiente para mañana
- Observaciones (opcional)
- Comentario del día (opcional)

### 2.3 Reglas

1. **Al empezar el día:** abres `README` (homepage) o `000 - Inicio` y ves las tareas de hoy y los proyectos activos.
2. **Al cerrar el día:** llenas la bitácora en la nota diaria. Cinco minutos, siempre.
3. `Metas.md` es una nota de referencia permanente, no una nota diaria.
4. El plan de vida/horario (el antiguo "Daily Plan") es una **nota de referencia**, no una nota diaria.