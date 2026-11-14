---
estado: seed
tags:
  - type/project
created: 2026-02-28
updated: 2026-04-06
---

¡Excelente pregunta! Esto es exactamente lo que necesitas para que Jobby sea **legal y funcional en Colombia**. Vamos a desglosarlo completo.

## 🇨🇴 DIAN: Todo lo que Jobby necesita para ser legal en Colombia

Te explico todos los aspectos, organizados por categorías, y al final te doy una tabla resumen con el impacto en cada módulo y los requisitos de almacenamiento seguro.

---

## 1. DATOS DE CONFIGURACIÓN DE LA ORGANIZACIÓN (Obligatorios para facturar)

Estos datos se configuran **una vez** por organización y son la base legal de toda la facturación .

| Dato | Descripción | ¿Obligatorio? | Módulo en Jobby |
|------|-------------|----------------|------------------|
| **NIT** | Número de Identificación Tributaria (sin digito de verificación o con él, según formato DIAN) | ✅ Sí | Organización |
| **Razón Social** | Nombre legal de la empresa | ✅ Sí | Organización |
| **Nombre Comercial** | Opcional, pero recomendado | ❌ No | Organización |
| **Régimen Tributario** | Ej: "Responsable de IVA", "No responsable", "Régimen Simple" | ✅ Sí | Organización |
| **Responsabilidades Fiscales** | Ej: "O-13 Gran contribuyente", "O-15 Autorretenedor", etc. | ✅ Sí | Organización |
| **Correo Electrónico** | El que aparece en el RUT (crítico para recibir token de la DIAN) | ✅ Sí | Organización |
| **Teléfono / Dirección** | Datos de contacto que aparecerán en la factura | ✅ Sí | Organización |
| **Resolución DIAN** | Número de resolución que autoriza la facturación | ✅ Sí | Organización (Configuración fiscal) |
| **Prefijo de Facturación** | Ej: "FAC", "FE", etc. (si aplica) | Depende | Organización (Configuración fiscal) |
| **Rango de Numeración** | Desde - Hasta (ej: 1 al 1000) | ✅ Sí | Organización (Configuración fiscal) |
| **Fecha de Resolución** | Fecha de expedición de la resolución | ✅ Sí | Organización (Configuración fiscal) |
| **Fecha de Vencimiento** | Hasta cuándo es válida la resolución | ✅ Sí | Organización (Configuración fiscal) |
| **Certificado de Firma Digital** | Archivo .pfx o .p12 con su contraseña | ✅ Sí | Organización (Seguridad) |
| **Modo de Operación** | "Software propio", "Proveedor tecnológico" o "Facturación gratuita DIAN" | ✅ Sí | Organización (Configuración general) |

---

## 2. DATOS DE CADA FACTURA (Campos obligatorios)

Cada factura electrónica debe contener obligatoriamente :

| Dato | Descripción | ¿De dónde sale? |
|------|-------------|------------------|
| **Número de factura** | Consecutivo según resolución | Generado automáticamente |
| **Fecha y hora de expedición** | Formato YYYY-MM-DDTHH:MM:SS | Sistema (timestamp) |
| **Identificación del emisor** | NIT y Razón Social | De la organización |
| **Identificación del adquirente** | NIT o documento de identidad del cliente | Del cliente (módulo Clientes) |
| **Nombre/Razón social del cliente** | Tal cual aparece en su documento | Del cliente |
| **Dirección del cliente** | Opcional pero recomendado | Del cliente |
| **Correo electrónico del cliente** | Para envío de factura | Del cliente |
| **Descripción de los bienes o servicios** | Detalle de lo vendido | Del producto + cantidad |
| **Cantidad y unidad de medida** | Ej: 2 und, 3 kg, etc. | De la venta |
| **Valor unitario** | Precio por unidad | Del producto |
| **Subtotal** | Valor antes de impuestos | Cálculo automático |
| **Impuestos desglosados** | IVA, INC, etc. (tarifa y valor) | De impuestos aplicados |
| **Valor total de la operación** | Suma total con impuestos | Cálculo automático |
| **Forma de pago** | Efectivo, tarjeta, transferencia, etc. | De la venta (módulo Pagos) |
| **CUFE** | Código Único de Factura Electrónica (hash de 64 caracteres) | Generado por algoritmo DIAN |
| **Código QR** | Con información de validación | Generado por sistema |
| **Medio de pago** | Código según tabla DIAN | De la venta |

---

## 3. FIRMA DIGITAL (El corazón de la seguridad)

### ¿Qué es?
Es un archivo digital (.pfx o .p12) que contiene un certificado de firma emitido por una entidad autorizada (o la misma DIAN) .

### Características críticas:
- **Obligatorio** para quienes usen software propio o proveedor tecnológico 
- **Gratuito** si se usa la facturación gratuita de la DIAN 
- **Validez legal**: Ley 527 de 1999 
- **Vigencia**: Generalmente 3 años (renovable)

### ¿Cómo se usa en Jobby?
1. Cada factura generada se convierte a XML
2. El XML se firma digitalmente con el certificado
3. El XML firmado se envía a la DIAN
4. La DIAN valida la firma y responde

### Almacenamiento:
- **Altamente sensible** ⚠️
- Debe estar **encriptado** en base de datos
- La contraseña **no debe almacenarse en texto plano**
- Recomendación: Usar un servicio de gestión de secretos (HSM, AWS KMS, o al menos cifrado AES-256)

---

## 4. CÓDIGOS ÚNICOS QUE DEBE GENERAR JOBBY 

| Código | Significado | Dónde se usa |
|--------|-------------|--------------|
| **CUFE** | Código Único de Factura Electrónica | Facturas electrónicas de venta |
| **CUDE** | Código Único de Documento Electrónico | Notas crédito, notas débito |
| **CUNE** | Código Único de Nómina Electrónica | Nómina electrónica (si aplica) |

### ¿Cómo se generan?
Son el resultado de aplicar una función hash (SHA-384) sobre una cadena de texto que concatena datos específicos de cada documento (NIT del emisor, número de factura, fecha, valor total, etc.). El algoritmo exacto está definido en los anexos técnicos de la DIAN.

---

## 5. REPRESENTACIÓN GRÁFICA (PDF que ve el cliente)

Según la **Resolución 000165 de 2023** , el PDF debe incluir:

- ✅ Nombre o razón social y NIT del facturador
- ✅ Fecha y hora de expedición
- ✅ Número de la factura
- ✅ Descripción de bienes o servicios
- ✅ Valor total
- ✅ Valor de los impuestos desglosado
- ✅ Forma de pago
- ✅ Nombre o razón social y NIT del adquirente
- ✅ **Código QR** que permita validar en la web de la DIAN
- ✅ **CUFE** visible (generalmente en texto y en QR)

---

## 6. TIEMPOS DE ALMACENAMIENTO OBLIGATORIOS 

| Documento | Tiempo mínimo | Cómputo |
|-----------|---------------|---------|
| Facturas electrónicas | **5 años** | A partir del 1 de enero del año siguiente a su emisión |

**Ejemplo:** Factura emitida en 2025 → debe conservarse hasta el 1 de enero de 2031

Esto implica que Jobby debe:
- Tener un sistema de **archivo histórico**
- No eliminar físicamente facturas aunque el usuario "las elimine" (solo borrado lógico)
- Mantener integridad de los XML y PDF firmados

---

## 7. SEGURIDAD Y ENCRIPTACIÓN ¿QUÉ DATOS PROTEGER?

Basado en normativa de protección de datos :

| Tipo de dato | ¿Requiere encriptación? | Recomendación |
|--------------|-------------------------|---------------|
| Certificado digital (.pfx) y contraseña | ✅ **OBLIGATORIO** | Almacenar en campo encriptado (AES-256) o servicio especializado |
| NIT / Identificación tributaria | ⚠️ Recomendado | Encriptar en reposo |
| Nombres y apellidos | ⚠️ Recomendado | Encriptar en reposo |
| Direcciones físicas | ⚠️ Recomendado | Encriptar en reposo |
| Correos electrónicos | ⚠️ Recomendado | Encriptar en reposo |
| Teléfonos | ⚠️ Recomendado | Encriptar en reposo |
| Información bancaria (si se almacena) | ✅ **OBLIGATORIO** | Encriptación fuerte |
| Datos de facturas (histórico) | ⚠️ Recomendado | La DIAN no exige encriptación, pero por buenas prácticas sí |
| Contraseñas de usuarios | ✅ **OBLIGATORIO** | Hash + salt (bcrypt, Argon2) |

### En tránsito (comunicaciones):
- **TLS 1.2 o superior** obligatorio para todas las comunicaciones 
- Especialmente crítico: comunicación con servicios web de la DIAN y envío de facturas por email

### Acceso al sistema:
- **2FA (Autenticación de doble factor)** recomendado para administradores y usuarios que gestionen facturación 
- Control de acceso basado en roles (RBAC)

---

## 8. FLUJO COMPLETO DE FACTURACIÓN ELECTRÓNICA EN COLOMBIA

```
1. Usuario registra venta en Jobby (productos, cliente, pago)
2. Jobby genera el XML de factura según anexo técnico DIAN
3. Jobby firma el XML con el certificado digital de la empresa
4. Jobby envía XML firmado al servicio web de la DIAN
5. DIAN valida:
   - Estructura del XML
   - Firma digital
   - Que el emisor está habilitado
   - Que el número de factura está dentro del rango autorizado
6. DIAN responde:
   - Si OK: Entrega el CUFE y acepta la factura
   - Si ERROR: Devuelve código de rechazo (ej: "025" - firma inválida)
7. Jobby recibe respuesta y actualiza estado de la factura
8. Jobby genera PDF con representación gráfica (incluye CUFE y QR)
9. Jobby envía PDF al cliente por email
10. Jobby almacena XML firmado + PDF + respuesta DIAN (mínimo 5 años)
```

---

## 📊 RESUMEN: IMPACTO EN LOS MÓDULOS DE JOBBY

| Módulo | Nuevos datos requeridos | ¿Opcional en MVP? |
|--------|-------------------------|-------------------|
| **Organización** | NIT, régimen, responsabilidades, resolución, rango, prefijo, certificado digital | ❌ No (para facturación legal) |
| **Clientes** | NIT/Documento, nombre/razón social, dirección, email, teléfono | ⚠️ Parcial (mínimo: documento y nombre) |
| **Productos** | Clasificación para impuestos (tarifa IVA) | ❌ No |
| **Facturación** | Generación XML, firma digital, envío DIAN, CUFE, QR | ❌ No |
| **Pagos** | Formas de pago estandarizadas (códigos DIAN) | ❌ No |
| **Reportes** | Historial de envíos, facturas rechazadas, contingencia | ⚠️ Recomendado |
| **Seguridad** | Encriptación de datos sensibles, TLS, 2FA | ❌ No |

---

## ✅ ¿CÓMO IMPLEMENTAR ESTO EN FASES?

Como bien dices, estos datos deben ser **configurables después**. Te sugiero:

### Fase 1 (MVP básico - factura simple en PDF):
- Almacena los datos básicos de organización y cliente (NIT, nombres)
- No implementes envío a DIAN aún
- Genera facturas con formato simple (no legal)

### Fase 2 (Preparación DIAN):
- Agrega todos los campos fiscales a organización (resolución, rango, etc.)
- Implementa generación de XML
- Almacena certificados digitales (encriptados)

### Fase 3 (Integración DIAN):
- Implementa comunicación con servicios DIAN
- Manejo de respuestas, CUFE, QR
- Sistema de contingencia

### Fase 4 (Cumplimiento total):
- Encriptación de datos sensibles en reposo
- Logs de auditoría para DIAN
- Backup cifrado y cumplimiento 5 años

---

¿Quieres que profundice en algún aspecto específico? Por ejemplo, ¿cómo almacenar de forma segura los certificados digitales, o cómo estructurar la tabla de resoluciones en tu base de datos?