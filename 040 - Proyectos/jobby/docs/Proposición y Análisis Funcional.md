---
status: seed
tags:
  - type/project
created: 2025-11-02
updated: 2026-04-06
---

# **Proposición y Análisis Funcional del Sistema Jobby**
> Heyther Santiago Pérez Blanco
> Arquitectura y Modelamiento de Software

## **1. Contexto del Proyecto**
De nombre ***Jobby****, se plantea cómo un servicio de código abierto, la cual funcionará cómo una caja de herramientas para medianos y pequeños negocios, permitiendo mantener un registro de la información clave de una empresa, desde el manejo de los productos, la gestión de empleados, seccionales, clientes y facturas.

*Jobby* además, implementará las funcionalidades de caja registradora y multiples instancias para publicitar su negocio o mostrar un menú interactivo, pudiendo gestionar reservas y compras en linea (solo su registro, no se plantea la posibilidad de realizar las compras directamente en la plataforma).

Tal y cómo se plantea *Jobby* se requiere  bajo la necesidad de centralizar estas funcionalidades en un sistema amigable para el usuario. Normalmente las aplicaciones que cumplen dichas necesidades son sistemas propios de cada empresa,  los cuales pueden ser insuficientes en temas cómo la escalabilidad y la seguridad, por ello, *Jobby* es una alternativa clave, pues va ser diseñada para ser adaptable  y escalable a cualquier organización.

--- 
## **2. Análisis de Dominios Funcionales**

### **1.1. Gestión de Identidad y Acceso**
**Microservicio de Autenticación e Identidad**
- Gestión centralizada de usuarios y credenciales
- Generación y validación de tokens de seguridad
- Almacenamiento seguro de sesiones activas
- Control de accesos al sistema completo

**Flujo Funcional:**
```
1. Usuario se identifica 
2. Verificación credenciales
3. Generación token 
4. Almacenamiento sesión → Acceso a módulos
```

### **1.2. Gestión Operativa Central**
**Microservicio de Negocio**
- Registro y configuración de empresas
- Datos maestros de la organización
- Parámetros generales del sistema
- Gestión de información legal y fiscal

**Microservicio de Seccionales**
- Administración de sucursales o locales
- Configuración específica por ubicación
- Relación jerárquica con la empresa matriz
- Gestión de horarios y ubicaciones

### **1.3. Gestión de Productos e Inventario**
**Microservicio de Productos**
- Catálogo completo de productos y servicios
- Clasificación por categorías y familias
- Gestión de precios y características
- Imágenes y descripciones comerciales

**Microservicio de Stock**
- Control de existencias por seccional
- Movimientos de entrada y salida
- Alertas de stock mínimo y máximo
- Trazabilidad de inventario

### **1.4. Gestión Comercial y Transaccional**
**Microservicio de Facturas**
- Emisión de comprobantes de venta
- Registro de transacciones comerciales
- Gestión de series y numeración
- Impresión y envío electrónico

**Microservicio de Descuentos e Impuestos**
- Configuración de impuestos por jurisdicción
- Reglas de descuentos comerciales
- Promociones por producto o cliente
- Cálculo automático de cargos impositivos

### **1.5. Gestión de Recursos Humanos**
**Microservicio de Empleados**
- Registro de datos del personal
- Control de horarios y asistencia
- Gestión de roles y permisos
- Información laboral y contractual

**Microservicio de Proveedores**
- Catálogo de proveedores y partners
- Gestión de contactos y condiciones
- Evaluación de desempeño
- Documentación legal

### **1.6. Servicios de Soporte y Análisis**
**Microservicio de Consultas Especializadas**
- Búsquedas avanzadas y personalizadas
- Consultas cruzadas entre módulos
- Reportes ad-hoc según necesidades
- Exportación de datos en múltiples formatos

**Microservicio de Estadística**
- Procesamiento programado de indicadores
- Generación de métricas de negocio
- Análisis de tendencias y desempeño
- Consolidación de información para reporting

**Microservicio de Notificaciones**
- Envío de alertas y recordatorios
- Comunicación con clientes y empleados
- Notificaciones del sistema
- Integración con correo electrónico

## **2. Flujos Funcionales Principales**

### **2.1. Proceso de Venta**
```
1. Cliente selecciona productos → Microservicio Productos
2. Verificación stock disponible → Microservicio Stock  
3. Cálculo de precios y descuentos → Microservicio Descuentos
4. Generación de factura → Microservicio Facturas
5. Actualización de inventario → Microservicio Stock
6. Notificación al cliente → Microservicio Notificaciones
```

### **2.2. Gestión de Multi-sucursal**
```
1. Configuración empresa matriz → Microservicio Negocio
2. Creación de sucursales → Microservicio Seccionales
3. Asignación de productos por sucursal → Microservicio Productos/Stock
4. Gestión de empleados por ubicación → Microservicio Empleados
5. Consolidación de información → Microservicio Estadística
```

### **2.3. Proceso de Reabastecimiento**
```
1. Alerta stock bajo → Microservicio Stock
2. Consulta proveedores → Microservicio Proveedores
3. Generación orden compra → Microservicio Facturas
4. Recepción de mercadería → Microservicio Stock
5. Actualización inventario → Microservicio Stock
6. Pago a proveedor → Microservicio Facturas
```

## **3. Relaciones Funcionales entre Módulos**

### **3.1. Dependencias Críticas**
- **Autenticación** → Requerido por todos los módulos
- **Negocio** → Base para Seccionales y Empleados
- **Productos** → Fundamental para Stock y Facturas
- **Seccionales** → Contexto para Stock y Empleados

### **3.2. Flujos de Información**
- **Datos Maestros**: Negocio → Seccionales → Productos → Stock
- **Operaciones Transaccionales**: Productos + Stock → Facturas
- **Análisis y Reporting**: Todos los módulos → Estadística

## **4. Capacidades Funcionales por Tipo de Usuario**

### **4.1. Administrador del Sistema**
- Gestión completa de empresas y seccionales
- Configuración de parámetros globales
- Administración de usuarios y permisos
- Acceso a todas las funcionalidades

### **4.2. Gerente o Dueño**
- Visualización de reportes y estadísticas
- Configuración de reglas comerciales
- Gestión de precios y descuentos
- Supervisión de múltiples seccionales

### **4.3. Empleado Operativo**
- Gestión de ventas y facturación
- Consulta de productos y stock
- Registro de movimientos de inventario
- Atención al cliente

### **4.4. Cliente Final (en puntos de venta)**
- Consulta de productos y disponibilidad
- Realización de compras y reservas
- Acceso a menús interactivos
- Gestión de sus pedidos y reservas

## **5. Requisitos Funcionales No Obvios**

### **5.1. Gestión de Concurrencia**
- Múltiples usuarios operando simultáneamente
- Bloqueos preventivos en modificación de stock
- Control de acceso concurrente a mismos recursos

### **5.2. Consistencia de Datos**
- Sincronización entre seccionales en tiempo real
- Consolidación diaria de información financiera
- Verificación de integridad referencial cruzada

### **5.3. Tolerancia a Fallos**
- Continuidad operativa ante caída de módulos
- Recuperación de transacciones interrumpidas
- Respaldo automático de información crítica

## **6. Valor Funcional para Negocios**

### **6.1. Eficiencia Operativa**
- Automatización de procesos manuales
- Reducción de errores en transacciones
- Optimización del tiempo de atención

### **6.2. Toma de Decisiones**
- Información en tiempo real del negocio
- Análisis históricos de desempeño
- Indicadores de gestión por seccional

### **6.3. Escalabilidad Natural**
- Adaptación a crecimiento del negocio
- Adición progresiva de funcionalidades
- Soporte para expansión multi-sucursal

--- 


## **3. Proposición grafica del proyecto**
De acuerdo con la literatura y la graficación de productos que se justifican cómo microservicios, se incluye el siguiente modelo arquitectonico:

![[jobby_microservices.jpg]]
