# Empieza aquí con TaskNotes

Esta nota es un breve recorrido por TaskNotes dentro de tu propia bóveda. Sigue los pasos aquí mismo; después, consérvala como referencia o elimínala cuando ya no la necesites.

TaskNotes funciona mejor cuando estas tres cosas están conectadas:

1. Captura una tarea rápidamente.
2. Guarda la tarea como una nota Markdown normal.
3. Revisa las tareas mediante vistas de Bases.

## Antes de empezar

- [ ] Activa el plugin principal **Bases** de Obsidian.
- [ ] Comprueba que TaskNotes haya creado los archivos `.base` predeterminados en `060 - Recursos/TaskNotes/Views/`.
- [ ] Abre la paleta de comandos y ejecuta **TaskNotes: Abrir vista de tareas**.

TaskNotes crea automáticamente los archivos `.base` predeterminados que faltan al iniciarse si está activada la opción **Crear automáticamente archivos predeterminados**. Si faltan, usa **Ajustes -> TaskNotes -> General -> Vistas y archivos base -> Crear archivos**.

## 1. Crea una tarea desde la paleta de comandos

Ejecuta **TaskNotes: Crear nueva tarea** y crea una tarea real que quieras hacer pronto.

Prueba un título como:

```text
Review my TaskNotes setup tomorrow #admin
```

Al guardarla, TaskNotes crea una nota Markdown para esa tarea. Abre la nota y observa las propiedades YAML de la parte superior. Bases lee esas propiedades para filtrar, ordenar, agrupar y ubicar las tareas en el calendario.

## 2. Convierte tareas en línea a TaskNotes

Las casillas siguientes son tareas Markdown normales. Convierte cada una en una nota de tarea desde la acción en línea o la paleta de comandos.

- [ ] Crear una tarea de la bandeja de entrada de TaskNotes que venza mañana #admin
- [ ] Programar una tarea de planificación de 20 minutos para el próximo lunes #planning
- [ ] Crear una tarea vinculada a la nota de un proyecto activo

Después de convertirlas, observa lo siguiente:

- La línea de origen puede permanecer en esta nota como contexto.
- La tarea real ahora tiene su propia nota Markdown, por lo que puede aparecer en las vistas de TaskNotes.
- La línea convertida enlaza a la nota de tarea. Haz clic derecho en ese enlace para abrir el menú de la tarea y prueba a cambiar una propiedad como el estado, la prioridad, la fecha de vencimiento, la fecha programada o el proyecto.

## 3. Revisa tus tareas

Las vistas incrustadas a continuación usan los archivos Bases predeterminados de TaskNotes.

### Lista de tareas

![[060 - Recursos/TaskNotes/Views/tasks-default.base]]

Úsala cuando quieras una lista sencilla de todas las tareas abiertas.

### Agenda

![[060 - Recursos/TaskNotes/Views/agenda-default.base]]

Úsala para consultar fechas de vencimiento, fechas programadas y lo que requiere atención pronto.

### Minicalendario

![[060 - Recursos/TaskNotes/Views/mini-calendar-default.base]]

Úsalo cuando quieras un calendario compacto junto a tus notas.

### Calendario

![[060 - Recursos/TaskNotes/Views/calendar-default.base]]

Úsalo cuando quieras un calendario más grande para el trabajo programado, los vencimientos, los bloques de tiempo y los eventos.

### Kanban

![[060 - Recursos/TaskNotes/Views/kanban-default.base]]

Úsalo para mover tareas entre estados como abiertas, en curso y completadas.

## 4. Ajusta solo lo que te estorbe

Los valores predeterminados bastan para empezar. Vuelve a los ajustes cuando sepas qué quieres cambiar:

- Si los archivos de tarea se guardan en el lugar equivocado, revisa **Ajustes -> TaskNotes -> General**.
- Si las tareas convertidas en línea deberían crearse en otro lugar, revisa **Ajustes -> TaskNotes -> Ajustes de tareas en línea**.
- Si el modal de tareas muestra demasiado o muy poco, revisa **Ajustes -> TaskNotes -> Campos del modal**.
- Si tu bóveda usa otros nombres de propiedades, estados, prioridades o campos personalizados, revisa **Ajustes -> TaskNotes -> Propiedades de tareas**.

## 5. Adáptalo a tus necesidades

Prueba a añadir una propiedad personalizada a una tarea, como `energy`, `client` o `area`. Como las tareas son notas Markdown, puedes usar sus propiedades personalizadas en Bases sin quedar atado a otra base de datos de tareas.

## 6. Vistas contextuales

Puedes incrustar vistas de Bases en notas diarias, de proyectos, de reuniones o de tareas. Los filtros avanzados de Bases pueden usar la nota actual como contexto, de modo que una vista muestre las tareas relacionadas con la nota que la contiene.

TaskNotes usa este patrón en el widget Relaciones de las notas de tarea. Cuando quieras personalizar las vistas, consulta ejemplos en la documentación de TaskNotes.

Otras cosas que puedes probar:

- Duplica `060 - Recursos/TaskNotes/Views/tasks-default.base` y crea una vista para un proyecto.
- Añade una agrupación a una vista de Bases, por ejemplo por estado o prioridad.
- Añade un filtro para las tareas que vencen esta semana.
- Vincula una tarea a la nota de un proyecto y usa los enlaces entrantes para ver dónde se menciona.

## Más ayuda y extensiones

- Documentación: [tasknotes.dev](https://tasknotes.dev/)
- Problemas o errores: [abre una incidencia en GitHub](https://github.com/callumalpass/tasknotes/issues)
- Plugins complementarios:
  - [Canvas Bases](https://tasknotes.dev/companion-plugins/canvas-bases/) añade tableros de estilo lienzo e instantáneas JSON Canvas para vistas de Bases, con insignias, acciones y enlaces de relaciones de TaskNotes opcionales.
  - [TaskNotes Workflows](https://tasknotes.dev/companion-plugins/tasknotes-workflows/) añade automatizaciones definidas en Markdown para eventos, programaciones, comandos manuales y acciones de tareas de TaskNotes.

## Para terminar

Ya conoces la idea central: las tareas son notas, sus propiedades permiten consultarlas y Bases las convierte en vistas.
