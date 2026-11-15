---
status: evergreen
tags: [type/reference]
created: 2026-11-12
updated: 2026-11-13
author: Heyther
icon: lucide-book-key
---
# Convenciones del Vault

> Documento maestro de organización. Define **dónde va cada cosa**, **cómo se nombra**, **qué tags y propiedades se usan** y **cómo se trabaja día a día**. Si dudas al crear una nota, la respuesta está aquí.

## Índice
- [[#0. Para qué existe este documento|0. Para qué existe este documento]]
- [[#1. Principios|1. Principios]]
- [[#2. Estructura de Archivos]]
- [[#3. Uso de Tags]]
- [[#4. Tareas y Bitácora]]
- [[#5. Imágenes y adjuntos|5. Imágenes y adjuntos]]
- [[#6. Privacidad y secretos|6. Privacidad y secretos]]
	- [[#6. Privacidad y secretos#6.1 Tres naturalezas distintas|6.1 Tres naturalezas distintas]]
	- [[#6. Privacidad y secretos#6.2 La carpeta `_private/`|6.2 La carpeta `_private/`]]
	- [[#6. Privacidad y secretos#6.3 Cuidados obligatorios|6.3 Cuidados obligatorios]]
	- [[#6. Privacidad y secretos#6.4 Si un secreto tiene que vivir en la parte versionada|6.4 Si un secreto tiene que vivir en la parte versionada]]
	- [[#6. Privacidad y secretos#6.5 Detalle|6.5 Detalle]]
- [[#7. Reglas de oro|7. Reglas de oro]]
- [[#8. Convenciones de escritura|8. Convenciones de escritura]]
	- [[#8. Convenciones de escritura#8.1 Frontmatter estándar (nota normal)|8.1 Frontmatter estándar (nota normal)]]
	- [[#8. Convenciones de escritura#8.2 Frontmatter de una tarea|8.2 Frontmatter de una tarea]]
	- [[#8. Convenciones de escritura#8.3 Títulos|8.3 Títulos]]
	- [[#8. Convenciones de escritura#8.4 Enlaces|8.4 Enlaces]]
- [[#9. Flujo de trabajo|9. Flujo de trabajo]]
	- [[#9. Flujo de trabajo#9.1 Diario|9.1 Diario]]
	- [[#9. Flujo de trabajo#9.2 Semanal|9.2 Semanal]]
- [[#10. Operaciones]]
- [[#11. Checklist de arranque|11. Checklist de arranque]]


---

## 0. Para qué existe este documento

El vault no se desordena por falta de espacio, sino por falta de decisiones tomadas de antemano. Este documento toma esas decisiones una sola vez para que, al momento de escribir, no tengas que pensar en la estructura: solo en el contenido.

Regla fundacional:

> **Las carpetas agrupan. Los enlaces y los tags organizan.**

---

## 1. Principios

1. **Las carpetas agrupan; los enlaces y tags organizan.** La clasificación fina nunca vive en la ruta del archivo.
2. **Máximo 3 niveles de carpeta.** Si necesitas un cuarto, usa un enlace o un tag.
3. **Una nota = una idea.** Título descriptivo y autosuficiente.
4. **Todo entra por `010 - Inbox`.** Al capturar no decides destino; decides al procesar.
5. **Un solo sistema de tareas.** TaskNotes, una tarea por nota. No mezclar con checkboxes sueltos.
6. **Nada se borra: se archiva.** Lo terminado o inactivo va a `080 - Archivo`.
7. **Los secretos no entran al vault.** Si un secreto debe quedarse, va a `_private/` (fuera de git).

--- 
## 2. [[Estructura de Archivos]]

## 3. [[Uso de Tags]]

## 4. [[Tareas y Bitácora]]

---
## 5. Imágenes y adjuntos

- **Una sola carpeta:** `070 - Media/`.
- **Nombres descriptivos.** Renombrar al pegar: `health-check-ui-estados.png`, no `Pasted image 20260826022401.png`.
- **Banners y avatares:** `070 - Media/banners/`.
- **Nada de subcarpetas por nota.** Te devuelve a la profundidad que queremos evitar.
- Configuración de Obsidian → *Files & Links → Attachment folder path* = `070 - Media`.

---
## 6. Privacidad y secretos

### 6.1 Tres naturalezas distintas

| Tipo                   | Ejemplo                        | Solución                                    |
| ---------------------- | ------------------------------ | ------------------------------------------- |
| **Secretos**           | semillas, contraseñas          | **Fuera del vault** (gestor de contraseñas) |
| **Privado pero útil**  | diario íntimo, salud, finanzas | `_private/personal/` (ignorado por git)     |
| **Temporal / scratch** | borradores, pegas rápidas      | `_private/scratch/` (ignorado por git)      |
### 6.2 La carpeta `_private/`

```
_private/                 ← en .gitignore, sincronizada por Syncthing
   personal/
   scratch/
   credenciales/          ← idealmente vacía: usa un gestor de contraseñas
```

- Vive dentro del vault → búsqueda, enlaces, tags.
- Git la ignora → nunca sube a GitHub.
- Syncthing la sincroniza → disponible en tus otros equipos.

En `.gitignore`:

```
_private/
```

### 6.3 Cuidados obligatorios

1. **`.gitignore` no destrackea lo ya commiteado.** Hay que ejecutar una vez:
   ```
   git rm --cached "004 - Utilities/Credenciales.md"
   ```
   El archivo se queda en disco, deja de subirse.
2. **El historial ya lo contiene.** Para un secreto real, **rótalo** (genera uno nuevo). Rotar es más barato que limpiar historial.
3. **Respaldo propio.** Lo que no está en git no está en git. Syncthing replica borrados, no es backup. Ideal: Obsidian Sync o copia periódica.

### 6.4 Si un secreto tiene que vivir en la parte versionada

Última opción: plugin **Meld Encrypt** (cifra notas individuales con contraseña). Solo para casos puntuales; para secretos, gestor de contraseñas siempre gana.

### 6.5 Detalle

En *Files & Links → Excluded files* puedes añadir `_private` para sacarlo del grafo. **Ojo:** si lo excluyes, tampoco lo encontrarás buscando. Recomendado: **no excluirlo**, con el `.gitignore` basta.

---

## 7. Reglas de oro

1. Todo entra por `010 - Inbox`.
2. Máximo 3 niveles de carpeta.
3. Una nota = una idea.
4. Cada carpeta grande tiene su MOC.
5. Los enlaces son la estructura real; una nota huérfana es una nota perdida.
6. Frontmatter mínimo y consistente.
7. Un solo sistema de tareas.
8. Revisión semanal para vaciar Inbox, archivar y actualizar metas.
9. Lo terminado/inactivo va a `080 - Archivo`, nunca se borra.
10. Los secretos no entran al vault (o van a `_private/`).

---

## 8. Convenciones de escritura

### 8.1 Frontmatter estándar (nota normal)

```yaml
---
status: seed           # ver la tabla de valores (§ 8.1)
tags:
  - stack/backend
  - type/concept
created: 2026-11-13
updated: 2026-11-13
---
```

- `status` y `tags` son **manuales**: el estado se elige, los tags se infieren de la carpeta y del tipo de nota.
- `created` / `updated` se pueden **automatizar**: el plugin **Linter** (regla `yaml-timestamp`, con *Lint on save*) o **Update time on edit** los mantienen al guardar. Obsidian, por sí solo, no los rellena.

#### La propiedad `status`: una sola, con todos los valores

Existe **una única propiedad `status`**. Todos los valores conviven en ella; lo que cambia según el dominio (nota, ADR o tarea) es el conjunto de valores que le aplican:

| Dominio | Valores | Significado | Color |
| --- | --- | --- | --- |
| **Nota** (madurez) | `seed` → `growing` → `evergreen` | idea → en desarrollo → estable y fiable | blanco/neutro |
| **ADR** (decisión) | `proposed`, `accepted`, `rejected`, `superseded`, `deprecated` | ciclo de vida de una decisión arquitectónica | morado |
| **Tarea** (avance) | `none`, `open`, `in-progress`, `done` | pendiente → en curso → hecha | amarillo |

Cómo se distingue el dominio de cada valor:

- **Por tag y carpeta:** las tareas llevan el tag `task` (carpetas `010 - Inbox/task` y `040 - Proyectos`); los ADR llevan `type/adr` y viven en `030 - Notas/Arquitectura/ADRs`; el resto de notas usan su `type/*` normal.
- **Por color (plugin *pretty-properties*):** **un color por dominio**. Notas = blanco/neutro, ADR = morado, tareas = amarillo. Además, los **botones de selección** de la propiedad muestran solo los valores del dominio de la carpeta (p. ej. en `010 - Inbox/task` solo `none/open/in-progress/done`).

> Una sola propiedad, varios vocabularios. No crear `estado`, `taskStatus` ni variantes: **todo va en `status`**.

### 8.2 Frontmatter de una tarea

Ver [[Tareas y Bitácora]].

### 8.3 Títulos

- Descriptivos y autosuficientes: `Configuración de Application Insights en ASP.NET`, no `Config`.
- Sin fechas en el nombre (excepto journal/weekly).
- Sin numeración manual dentro del título.

### 8.4 Enlaces

- Usar `[[enlaces]]` entre notas siempre que exista relación.
- Cada MOC debe enlazar a todo el contenido de su carpeta.
- Evitar notas huérfanas: si una nota no la enlaza nadie, conéctala o archívala.

---

## 9. Flujo de trabajo

### 9.1 Diario

1. **Inicio:** abrir el `README` (homepage) o `000 - Inicio` → ver tareas de hoy y proyectos activos.
2. **Durante el día:** capturar cualquier cosa en `010 - Inbox` (no clasificar).
3. **Cierre:** bitácora en la nota diaria.

### 9.2 Semanal

1. Vaciar `010 - Inbox` (cada captura a su carpeta).
2. Revisar las notas con `status: seed` y madurar una o dos.
3. Archivar lo terminado en `080 - Archivo`.
4. Actualizar `Metas.md`.
5. Revisar que las tareas tengan fecha y proyecto.

---

## 10. [[Operaciones]]

--- 
## 11. Checklist de arranque

- [x] Propiedades añadidas a todas las notas: `status`, `tags`, `created`, `updated`.
- [x] Estructura numerada (`000`–`080`) y `_private/` creadas.
- [x] `_private/` añadida al `.gitignore`.
- [x] `attachmentFolderPath` = `070 - Media`; nuevas notas en `010 - Inbox`.
- [x] **Daily Notes** configurado (carpeta `020 - Diario`, formato `YYYY/MM/YYYY-MM-DD`, plantilla Diaria).
- [x] **Periodic Notes 0.0.17** instalado y activado (daily + weekly, misma carpeta/formato/plantillas).
- [x] **Templates (core)** apuntando a `060 - Recursos/Plantillas/`.
- [x] **TaskNotes 4.18.2** instalado; tareas nuevas en `010 - Inbox/task/YYYY/MM`, plantilla de cuerpo configurada.
- [x] **Plantilla de tarea real** creada en `060 - Recursos/TaskNotes/Templates/Task.md` (con `tags: [task]`; es la que usa TaskNotes al crear cada tarea).
- [x] **Tags migrados a inglés**: `tipo/*` → `type/*`, `semanal` → `weekly`, `daily` → `journal`, y todos los heredados a la taxonomía.
- [x] **`status` unificado**: `estado` → `status`. Una sola propiedad con todos los valores (madurez + ADR + tareas); colores y botones por dominio con *pretty-properties*.
- [ ] `010 - Inbox/` con su nota índice y vaciada.
- [ ] **Rotar la semilla de MetaMask** (sigue en el historial de git) y limpiar credenciales.
- [x] Vistas duplicadas de `060 - Recursos/Vistas/` eliminadas (TaskNotes usa `060 - Recursos/TaskNotes/Views/`).
- [ ] Crear una tarea real y probar las vistas (lista, kanban, calendario).
- [ ] Decidir: `_private/` dentro del vault vs segundo vault · renombrar `template____.md`.
