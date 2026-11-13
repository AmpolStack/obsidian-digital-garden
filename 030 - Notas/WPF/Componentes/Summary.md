---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2025-11-29
updated: 2026-04-06
---

**Objetivo del Sistema (Versión Sencilla):**
Crear una aplicación de escritorio para controlar quién entra y sale de diferentes lugares (tiendas, oficinas, etc.), asegurando que no se exceda el límite de personas permitido en cada sitio. El sistema maneja dos tipos de usuarios con permisos diferentes.

---

**Features Principales (Funcionalidades Clave):**

1. **Login de Usuarios**
   - Pantalla para que administradores y empleados ingresen con usuario y contraseña
   - Contraseñas guardadas de forma segura

2. **Gestión de Lugares (Establecimientos)** - **SOLO ADMIN**
   - Pantalla para agregar/editar/eliminar lugares con su límite de personas
   - Los usuarios pueden "abrir" y "cerrar" un lugar para trabajar cada día
   - Un lugar no puede estar abierto por dos personas a la vez

3. **Gestión de Usuarios** - **SOLO ADMIN**
   - Crear, editar y eliminar usuarios del sistema
   - Asignar roles (Administrador o Empleado)

4. **Registro de Entradas y Salidas** - **ADMIN Y EMPLEADOS**
   - Pantalla para registrar cuando una persona entra o sale
   - El sistema evita:
     - Que una persona entre dos veces seguidas
     - Que entre gente si el lugar está lleno
   - Muestra en tiempo real cuántas personas hay dentro

5. **Reportes y Métricas** - **SOLO ADMIN**
   - Ver promedios de movimiento por horas
   - Ver historial de quién entró/salió y cuándo
   - Filtrar por fecha y lugar

6. **Base de Datos**
   - Donde se guarda toda la información
   - Con protecciones para que los datos no se dañen

---

**En términos más simples:**
Es como un "portero digital" que:
- **Administradores:** Son los "jefes" que configuran lugares, crean usuarios y ven reportes 📊
- **Empleados:** Son los "porteros" que registran quién entra y sale diariamente 🚪
- Ambos controlan que no se llene demasiado cada lugar ✅

**¿Está claro ahora? ¿Quieres que empecemos por diseñar la base de datos o por la estructura del login y roles?**