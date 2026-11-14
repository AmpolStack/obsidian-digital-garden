---
estado: seed
tags: [type/reference]
created: 2026-11-13
updated: 2026-11-13
icon: lucide-book-audio
author: Heyther
---
## Cómo hacer cada cosa

### Crear una tarea

1. `Ctrl+P` → **TaskNotes: Crear nueva tarea**.
2. Rellena título, estado de la tarea (`status`), prioridad y fecha (*Due* o *Scheduled*).
3. Guardar. La nota aparece en `010 - Inbox/task/YYYY/MM/` y en las vistas.

> Rápido: en el campo de entrada escribe `Pagar el hosting el viernes @finanzas #urgente high` y TaskNotes extrae los datos.

### Convertir algo ya escrito en tarea

1. Coloca el cursor en la línea (checkbox, viñeta o texto).
2. `Ctrl+P` → **TaskNotes: Convertir en tarea**.
3. La línea se vuelve un enlace a la nueva nota de tarea.

### Ver y mover las tareas (*kanban*)

1. `Ctrl+P` → **TaskNotes: Abrir vista kanban**.
2. Arrastra tarjetas entre columnas (cada columna es un `status`).
3. Clic derecho en una tarjeta para cambiar estado, prioridad, fechas o archivar.

### Ver el calendario de tareas

1. `Ctrl+P` → **TaskNotes: Abrir vista de calendario**.
2. Clic en un día/franja → crea una tarea con esa fecha.
3. **TaskNotes: Abrir agenda** da la lista cronológica de próximos vencimientos.

### Crear la nota diaria (bitácora)

1. `Ctrl+P` → **Abrir la nota diaria de hoy**.
2. Se crea `020 - Diario/YYYY/MM/YYYY-MM-DD.md` a partir de `Plantilla Diaria`.
3. Al cerrar el día, rellena la bitácora.

### Insertar cualquier plantilla

1. Abre una nota.
2. `Ctrl+P` → **Insertar plantilla** (plugin *Templates*).
3. Elige entre las de `060 - Recursos/Plantillas/` (Proyecto, Reunión, Concepto, Semanal…).

### Incrustar tareas dentro de una nota

```markdown
![[060 - Recursos/TaskNotes/Views/tasks-default.base]]
```

Añade un filtro por proyecto para que la nota muestre solo *sus* tareas.

### Regenerar las vistas de TaskNotes

Si borras `060 - Recursos/TaskNotes/Views/`, se recrean solas al reiniciar. También en *Ajustes → TaskNotes → Vistas → Crear archivos*.
