---
dashboard: true
layout: immersive
banner:
  quote: "The mind is everything. What you think you become."
  author: "Buddha"
  image: "https://images.unsplash.com/photo-1788651946293-893d6b217f34?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.1.0"
  quoteFont: "Didot,\"Bodoni MT\",Georgia,serif"
  images:
    - "https://images.unsplash.com/photo-1788651946293-893d6b217f34?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.1.0"
immersiveBackground: "070 - Media/Pasted image 20261113171856.png"
immersiveClockColor: "#0a0000"
immersive:
  - id: "widget:quickActions"
    w: 3
    cap: 18
    fixed: true
    x: 9
    y: 10
  - id: "widget:weather"
    w: 3
    cap: 19
    fixed: true
    x: 0
    y: 17
  - id: "widget:calendar"
    w: 3
    cap: 33
    fixed: true
    x: 0
    y: 36
  - id: "widget:habit"
    w: 2
    cap: 19
    fixed: true
    x: 10
    y: 58
  - id: "widget:pomodoro"
    w: 2
    cap: 14
    fixed: true
    x: 10
    y: 28
  - id: "widget:expense"
    w: 2
    cap: 16
    fixed: true
    x: 10
    y: 42
  - id: "widget:countdown-cd-2026-end"
    w: 3
    cap: 10
    fixed: true
    x: 9
    y: 0
  - id: "widget:music"
    w: 3
    cap: 17
    fixed: true
    x: 0
    y: 0
  - id: "card:demo-memo-1"
    w: 3
    cap: 21
    fixed: true
    x: 3
    y: 0
  - id: "card:demo-memo-path"
    w: 4
    cap: 21
    fixed: true
    x: 6
    y: 32
  - id: "card:demo-todo-1"
    w: 3
    cap: 32
    fixed: true
    x: 6
    y: 0
  - id: "card:demo-todo-2"
    w: 3
    cap: 32
    fixed: true
    x: 3
    y: 21
  - id: "section:Library"
    w: 7
    cap: 28
    fixed: true
    x: 3
    y: 53
columns:
  - name: Notas adhesivas
    color: "#f59e0b"
    type: sticky
  - name: Library
    color: "#8b5cf6"
    type: projects
    showCover: false
    library:
      viewMode: grid
      sortBy: "modified"
      sortDesc: true
---

## Notas adhesivas

### 2026-11-13 nota
id: demo-memo-1
type: generic
¡Bienvenido al Panel de Apex! Haga clic aquí para editar su primer memo.

### Consejos
id: demo-memo-path
type: generic
- Captura un pensamiento en la barra superior y presiona Enter para guardarlo
- Arrastra los mosaicos a cualquier lugar: se ajustan a los bordes cercanos
- Haz clic derecho en un mosaico para eliminarlo o ordenar el diseño; arrastre su esquina para cambiar el tamaño
- El botón + (arriba a la izquierda) agrega notas, todos, secciones y widgets

### Primeros pasos
id: demo-todo-1
type: task
- [ ] Capture un pensamiento rápido en la barra superior
- [ ] Arrastra esta tarjeta a otro lugar
- [ ] Toma la esquina de la tarjeta y hazla más grande.
- [ ] Abra el + superior izquierdo y agregue un widget

### Guía de interfaz
id: demo-todo-2
type: task
- [ ] Haga clic con el botón derecho en cualquier mosaico: elimine, ordene el diseño
- [ ] Haga clic en el botón editar junto al reloj para cambiar el póster.
- [ ] Cambie o cree espacios de trabajo desde la píldora superior izquierda
- [ ] Habilite el clima, los gastos, la música y más en Configuración

## Library

### Reading
id: demo-lib-reading
type: project

### To Read
id: demo-lib-toread
type: project

### Done
id: demo-lib-done
type: project
