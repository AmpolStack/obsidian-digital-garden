---
estado: semilla
tags:
- stack/seguridad
- tipo/concepto
created: 2025-04-30
updated: 2026-04-06
---

Aquí tienes un resumen de las prácticas de seguridad más comunes y recomendadas para la capa de backend, organizadas por categorías:

---

## 1. Autenticación y Autorización

- **Autenticación robusta**
    
    - Usa estándares como OAuth 2.0/OpenID Connect o JWT para emitir y validar tokens.
        
    - Aplica _multi-factor authentication_ (MFA) donde tenga sentido.
        
    - No reinventes la rueda: apóyate en librerías/frameworks probados.
        
- **Control de acceso granular**
    
    - Implementa roles y permisos (RBAC, ABAC) en cada endpoint.
        
    - Falla “en denegación”: cualquier solicitud sin permiso explícito debe ser rechazada.
        

---

## 2. Gestión de Entrada y Validación

- **Validación de datos**
    
    - Usa _whitelists_ en vez de _blacklists_.
        
    - Valida tipos, rangos, longitudes y formatos tanto en cliente como en servidor.
        
- **Protección contra inyección**
    
    - **SQL Injection**: siempre usa consultas parametrizadas o un ORM.
        
    - **Command Injection / LDAP Injection**: evita concatenar comandos con input de usuarios.
        
    - **NoSQL Injection**: valida tipos y estructura antes de usar en queries de bases NoSQL.
        

---

## 3. Gestión de Sesiones y Tokens

- **Cookies seguras**
    
    - Marca `HttpOnly`, `Secure` y `SameSite=strict`/`lax`.
        
    - Define un ámbito (`Domain`, `Path`) lo más restringido posible.
        
- **Expiración y revocación**
    
    - Tokens con TTL corto y mecanismo de refresh seguro.
        
    - Posibilidad de revocar tokens (listas negras) en caso de robo.
        

---

## 4. Cifrado

- **En tránsito**
    
    - Toda comunicación sobre HTTPS/TLS (no TLS 1.0 ni 1.1).
        
    - Fuerza TLS en el servidor (HSTS).
        
- **En reposo**
    
    - Cifra datos sensibles en la base de datos (AES-256).
        
    - Usa _key management systems_ (AWS KMS, HashiCorp Vault).
        
- **Hash de contraseñas**
    
    - Bcrypt, Argon2 o PBKDF2 con salt único por usuario.
        

---

## 5. Seguridad de APIs

- **Rate limiting / Throttling**
    
    - Limita peticiones por IP, por usuario o por token para evitar abuso y DDoS.
        
- **CORS & CSRF**
    
    - Configura CORS de forma restrictiva (orígenes y métodos permitidos).
        
    - Si usas cookies, protege contra CSRF con tokens o SameSite.
        
- **Versionado y desactivación**
    
    - Mantén versiones claras de tu API y retira endpoints obsoletos.
        

---

## 6. Cabeceras y Políticas de Seguridad

- **Content Security Policy (CSP)**
    
    - Restringe orígenes de scripts, estilos e imágenes.
        
- **Security Headers**
    
    - `X-Frame-Options: DENY` (clickjacking)
        
    - `X-Content-Type-Options: nosniff`
        
    - `Referrer-Policy: no-referrer-when-downgrade`
        
    - `Strict-Transport-Security: max-age=…; includeSubDomains`
        

---

## 7. Gestión de Dependencias

- **Actualizaciones periódicas**
    
    - Revisa vulnerabilidades con herramientas tipo Dependabot, Snyk o OWASP Dependency-Check.
        
- **Evita dependencias innecesarias**
    
    - Cada librería adicional amplía tu superficie de ataque.
        

---

## 8. Manejo de Errores y Registro

- **Logging seguro**
    
    - No vuelques en logs datos sensibles (contraseñas, tokens, PII).
        
    - Centraliza logs en un sistema seguro con acceso controlado.
        
- **Información de errores**
    
    - Al cliente, devuelve mensajes genéricos.
        
    - Internamente, captura la traza completa para debugging.
        

---

## 9. Monitorización y Alertas

- **Detección de intrusos**
    
    - Integra IDS/IPS o WAF (Web Application Firewall).
        
    - Configura alertas por patrones sospechosos (picos de tráfico, intentos repetidos…).
        
- **Análisis de uso**
    
    - Revisa logs de acceso y errores periódicamente.
        

---

## 10. Pruebas y Auditorías

- **Pruebas de seguridad**
    
    - Análisis estático (SAST) y dinámico (DAST).
        
    - Pentesting periódicos.
        
- **Revisiones de código**
    
    - Inspecciones manuales enfocadas en áreas críticas (autenticación, cifrado…).
        

---

> 🔒 **Resumen**: la seguridad en backend es un enfoque por capas. Combina controles de acceso, cifrado, validación de entrada, cabeceras, monitorización y prácticas de desarrollo seguro para minimizar riesgos y responder rápidamente ante incidentes.