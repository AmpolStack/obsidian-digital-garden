---
estado: evergreen
tags:
- tipo/referencia
created: 2026-11-12
updated: 2026-11-13
---

# Convenciones del Vault

> Documento maestro de organización. Define **dónde va cada cosa**, **cómo se nombra**, **qué tags y propiedades se usan** y **cómo se trabaja día a día**. Si dudas al crear una nota, la respuesta está aquí.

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

## 2. Estructura objetivo

```
000 - Inicio/          → dashboard, convenciones, puntos de entrada
010 - Inbox/           → captura rápida sin procesar
020 - Diario/          → notas diarias, semanales, metas
        2026/          → daily notes (YYYY-MM-DD)
        Semanas/       → weekly notes (YYYY-Www)
        Metas.md
030 - Notas/           → conocimiento permanente (el corazón)
040 - Proyectos/       → trabajo activo con un fin
050 - Estudio/         → universidad, cursos, lecturas
060 - Recursos/        → plantillas, utilidades, checklists
070 - Media/           → imágenes y adjuntos
080 - Archivo/         → terminado / inactivo
_private/              → privado y temporal (ignorado por git, sincronizado por Syncthing)
```

**Orden:** los prefijos numéricos fijan el orden en el explorador. No son decoración: `000` siempre está arriba (lo que abres), `080` siempre abajo (lo que ya no tocas).

---

## 3. Qué va en cada carpeta

| Carpeta | Contenido | Regla |
| --- | --- | --- |
| `000 - Inicio` | Dashboard, este documento, MOCs raíz | Solo puntos de entrada, no contenido |
| `010 - Inbox` | Capturas sin clasificar | Debe vaciarse cada semana |
| `020 - Diario` | Daily, weekly, bitácora, metas | Solo notas con fecha (o metas) |
| `030 - Notas` | Conocimiento de desarrollo y temas | Una carpeta por tecnología/tema |
| `040 - Proyectos` | Trabajo activo | Una carpeta por proyecto |
| `050 - Estudio` | Universidad, cursos, lecturas | Material académico |
| `060 - Recursos` | Plantillas, utilidades, checklists | Herramientas y cómo-se-hace |
| `070 - Media` | Imágenes y adjuntos | Un solo lugar, nombres descriptivos |
| `080 - Archivo` | Notas y proyectos inactivos | Nunca se borra |
| `_private` | Personal sensible, credenciales, scratch | **Nunca se sube a git** |

---

## 4. Zona de conocimiento (`030 - Notas`)

### 4.1 Estructura: plana por tecnología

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

### 4.2 El MOC da nombre a su carpeta

El **MOC** (Mapa de Contenido) es la nota índice de la carpeta y **lleva el mismo nombre que la carpeta**. Es la tabla de contenido y el punto de entrada del tema.

- `Angular/Angular.md` enlaza a todas las notas de Angular.
- `Spring/` agrupa Spring Boot, JPA, Security, Testing, Cloud.
- Lleva el tag `#tipo/moc`.

### 4.3 Por qué NO agrupar por dominio (Backend / Frontend / Infra)

Agrupar por dominio obliga a decidir una y otra vez *"¿JWT va en Backend o en Seguridad?"*, y añade un nivel de profundidad que no aporta. El dominio es una **vista**, no un lugar:

- Se expresa con el tag `#stack/backend`, `#stack/frontend`, `#stack/infra`…
- Y con los MOCs.

Resultado: cada nota tiene **un solo hogar obvio** (su tecnología) y **muchas vistas** (tags + enlaces).

### 4.4 Regla de ubicación

> Una nota vive en la carpeta de su **tecnología o tema principal**. Todo lo demás se conecta con enlaces.

Si dudas entre dos carpetas, la correcta es la que responde a *"¿de qué trata esto?"*, no a *"¿dónde lo usaría?"*.

---

## 5. Tags

### 5.1 Para qué sirven

> Los **enlaces** dicen *"con qué se relaciona esto"*. Los **tags** dicen *"cómo quiero cortar el vault por encima de las carpetas"*.

Un tag **no** es una segunda jerarquía de carpetas. Son **pocos, transversales y estables**. Si empiezas a crear `#backend/java/spring/seguridad`, volviste al problema original.

### 5.2 Taxonomía

**Familia 1 — `#stack/*` (la vista por dominio; reemplaza Backend/Frontend):**

| Tag | Significado |
| --- | --- |
| `#stack/backend` | Lógica de servidor, APIs, datos |
| `#stack/frontend` | Cliente, UI, navegador |
| `#stack/infra` | Despliegue, nube, CI/CD |
| `#stack/datos` | Bases de datos, mensajería, ORM |
| `#stack/observabilidad` | Logs, métricas, trazas, alertas |
| `#stack/seguridad` | Auth, cifrado, permisos |

**Familia 2 — `#tipo/*` (qué clase de nota es):**

| Tag | Significado |
| --- | --- |
| `#tipo/moc` | Índice de una carpeta/tema |
| `#tipo/concepto` | Explicación teórica |
| `#tipo/comando` | Cheatsheet, CLI |
| `#tipo/config` | Configuración, settings, snippets |
| `#tipo/errores` | Troubleshooting |
| `#tipo/referencia` | Enlaces y docs externas |

**Familia 3 — el estado es una *propiedad*, no un tag.**

La madurez de la nota se guarda en la propiedad `estado`, con uno de estos valores:

| Valor | Significado |
| --- | --- |
| `semilla` | Captura rápida, sin pulir |
| `creciendo` | Útil pero incompleta |
| `evergreen` | Terminada y confiable |

Así el estado aparece en el panel de Propiedades (con su selector) sin ensuciar la lista de tags. Filtrar por `estado: semilla` te dice exactamente qué falta madurar.

**Familia 4 — `#tech/*` (opcional):** `#tech/angular`, `#tech/spring`, `#tech/azure`. Solo si de verdad vas a filtrar por tecnología. Como la carpeta ya te la da, suele ser redundante: **empezar sin esta familia**.

### 5.3 Reglas de tags

1. **Siempre en el frontmatter**, nunca sueltos en el texto.
2. **Minúsculas y kebab-case**, sin espacios ni tildes: `stack/observabilidad`.
3. **Máximo 3 niveles.** Un 4º nivel es señal de que quieres un enlace, no un tag.
4. **No etiquetes lo obvio.** Una nota en `Angular/` no necesita `#angular`.
5. **No crees un tag para algo que ya es una carpeta.**
6. **Prefijo por familia** (`stack/`, `tipo/`) para que el panel de tags quede agrupado. El estado no es un tag: es la propiedad `estado`.

### 5.4 Ejemplo aplicado

Antes:

```
003 - Desarrollo/Backend/Lenguajes/C#/ASP.NET/HealthChecks/Health Check.md
```

Después:

```
030 - Notas/ASP.NET/Health Check.md
---
estado: creciendo
tags:
  - stack/observabilidad
  - tipo/concepto
created: 2026-02-09
updated: 2026-08-14
---
```

- **Hogar:** `ASP.NET/` (su tecnología).
- **Vistas:** aparece en `#stack/observabilidad`, en `#tipo/concepto` y en `estado: creciendo`.
- **Enlaces:** lo enlazan `Health Checks.md` y `Observabilidad.md`.

---

## 6. Tareas (TaskNotes)

### 6.1 Modelo

**Una tarea = una nota.** Cada tarea es un archivo `.md` con frontmatter. Las vistas (`.base`) filtran por el tag `task`, así que **da igual en qué carpeta esté**: mientras tenga el tag, aparece en las vistas.

### 6.2 Frontmatter de una tarea

```yaml
---
estado: semilla
tags:
  - task
status: todo          # todo | doing | done
priority: normal      # none | low | normal | high
due: 2026-11-20
scheduled: 2026-11-18
projects:
  - "[[Jobby]]"
contexts:
  - "#stack/backend"
timeEstimate: 90      # minutos
created: 2026-11-13
updated: 2026-11-13
---
```

### 6.3 Dónde viven

| Tipo de tarea | Ubicación |
| --- | --- |
| Tarea de proyecto | `040 - Proyectos/<proyecto>/` |
| Tarea suelta / personal | `020 - Diario/` o carpeta del área |
| Subtarea | Donde viva su tarea padre |

### 6.4 Reglas

1. Toda tarea nace con `status`, `priority` y al menos `due` **o** `scheduled`. Sin fecha cae en la vista *Unscheduled* (visible, no perdida).
2. Las vistas (`Today`, `Overdue`, `This Week`, `Kanban`, `Calendar`, `Subtasks`) son el centro de operaciones.
3. **Un solo sistema.** No crear checkboxes sueltos para cosas que son tareas reales.

---

## 7. Diario, calendario y bitácora

### 7.1 Configuración

- **Daily Notes:** carpeta `020 - Diario/2026/`, formato `YYYY-MM-DD`, plantilla = bitácora.
- **Weekly Notes (Calendar):** carpeta `020 - Diario/Semanas/`, formato `YYYY-Www`.

### 7.2 La bitácora *es* el daily

El daily note no es un diario de texto libre: es la **bitácora de cierre**. Contiene:

- Tareas completadas
- Puntaje de energía (1-5)
- Puntaje de satisfacción (1-5)
- Qué funcionó / qué no funcionó
- Pendiente para mañana
- Observaciones (opcional)
- Comentario del día (opcional)

### 7.3 Reglas

1. **Al empezar el día:** abres `000 - Inicio` y ves *Tareas de hoy* + *Proyectos activos* + *Inbox pendiente*.
2. **Al cerrar el día:** llenas la bitácora en el daily. Cinco minutos, siempre.
3. `Metas.md` es una nota de referencia permanente, no un daily.
4. El plan de vida/horario (el antiguo "Daily Plan") es una **nota de referencia**, no una nota diaria.

---

## 8. Imágenes y adjuntos

- **Una sola carpeta:** `070 - Media/`.
- **Nombres descriptivos.** Renombrar al pegar: `health-check-ui-estados.png`, no `Pasted image 20260826022401.png`.
- **Banners y avatares:** `070 - Media/banners/`.
- **Nada de subcarpetas por nota.** Te devuelve a la profundidad que queremos evitar.
- Configuración de Obsidian → *Files & Links → Attachment folder path* = `070 - Media`.

---

## 9. Privacidad y secretos

### 9.1 Tres naturalezas distintas

| Tipo | Ejemplo | Solución |
| --- | --- | --- |
| **Secretos** | semillas, contraseñas | **Fuera del vault** (gestor de contraseñas) |
| **Privado pero útil** | diario íntimo, salud, finanzas | `_private/personal/` (ignorado por git) |
| **Temporal / scratch** | borradores, pegas rápidas | `_private/scratch/` (ignorado por git) |

### 9.2 La carpeta `_private/`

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

### 9.3 Cuidados obligatorios

1. **`.gitignore` no destrackea lo ya commiteado.** Hay que ejecutar una vez:
   ```
   git rm --cached "004 - Utilities/Credenciales.md"
   ```
   El archivo se queda en disco, deja de subirse.
2. **El historial ya lo contiene.** Para un secreto real, **rótalo** (genera uno nuevo). Rotar es más barato que limpiar historial.
3. **Respaldo propio.** Lo que no está en git no está en git. Syncthing replica borrados, no es backup. Ideal: Obsidian Sync o copia periódica.

### 9.4 Si un secreto tiene que vivir en la parte versionada

Última opción: plugin **Meld Encrypt** (cifra notas individuales con contraseña). Solo para casos puntuales; para secretos, gestor de contraseñas siempre gana.

### 9.5 Detalle

En *Files & Links → Excluded files* puedes añadir `_private` para sacarlo del grafo. **Ojo:** si lo excluyes, tampoco lo encontrarás buscando. Recomendado: **no excluirlo**, con el `.gitignore` basta.

---

## 10. Reglas de oro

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

## 11. Convenciones de escritura

### 11.1 Frontmatter estándar (nota normal)

```yaml
---
estado: semilla        # semilla | creciendo | evergreen
tags:
  - stack/backend
  - tipo/concepto
created: 2026-11-13
updated: 2026-11-13
---
```

- `estado` y `tags` son **manuales**: el estado se elige, los tags se infieren de la carpeta y del tipo de nota.
- `created` / `updated` se pueden **automatizar**: el plugin **Linter** (regla `yaml-timestamp`, con *Lint on save*) o **Update time on edit** los mantienen al guardar. Obsidian, por sí solo, no los rellena.

### 11.2 Frontmatter de una tarea

Ver sección [6.2](#6.2-frontmatter-de-una-tarea).

### 11.3 Títulos

- Descriptivos y autosuficientes: `Configuración de Application Insights en ASP.NET`, no `Config`.
- Sin fechas en el nombre (excepto daily/weekly).
- Sin numeración manual dentro del título.

### 11.4 Enlaces

- Usar `[[enlaces]]` entre notas siempre que exista relación.
- Cada MOC debe enlazar a todo el contenido de su carpeta.
- Evitar notas huérfanas: si una nota no la enlaza nadie, conéctala o archívala.

---

## 12. Flujo de trabajo

### 12.1 Diario

1. **Inicio:** abrir `000 - Inicio` → ver tareas de hoy y proyectos activos.
2. **Durante el día:** capturar cualquier cosa en `010 - Inbox` (no clasificar).
3. **Cierre:** bitácora en el daily note.

### 12.2 Semanal

1. Vaciar `010 - Inbox` (cada captura a su carpeta).
2. Revisar las notas con `estado: semilla` y madurar una o dos.
3. Archivar lo terminado en `080 - Archivo`.
4. Actualizar `Metas.md`.
5. Revisar que las tareas tengan fecha y proyecto.

---

## 13. Migración por fases

No se hace todo de golpe.

1. **Fase 1 — Cimientos:** este documento, `010 - Inbox`, `_private/` + `.gitignore`, arreglo de la carpeta de adjuntos, configuración del Daily.
2. **Fase 2 — Conocimiento:** aplanar `030 - Notas` (mover, no reescribir; Obsidian actualiza los enlaces solo).
3. **Fase 3 — Resto:** Proyectos, Recursos, Estudio, Media.
4. **Fase 4 — Tareas:** empezar a crear tareas y usar las vistas.
5. **Fase 5 — Tags y MOCs:** afinar poco a poco; no hace falta el día 1.

---

## 14. Checklist de arranque

- [x] Propiedades añadidas a todas las notas: `estado`, `tags`, `created`, `updated`.
- [ ] `010 - Inbox/` creada con su nota índice.
- [ ] `_private/` creada (`personal/`, `scratch/`, `credenciales/`).
- [ ] `_private/` añadida al `.gitignore`.
- [ ] `git rm --cached` de `004 - Utilities/Credenciales.md` y mover a `_private/` o gestor de contraseñas.
- [ ] Semilla de MetaMask rotada (recomendado).
- [ ] `attachmentFolderPath` cambiada a `070 - Media`.
- [ ] Daily Notes configurado (carpeta, formato, plantilla = bitácora).
- [ ] `000 - Inicio.md` (dashboard) creado con tareas de hoy y proyectos activos.
- [ ] Revisar las 3 decisiones pendientes: `_private/` vs segundo vault · rotar semilla · nombre/ubicación de este documento.
