---
status: seed
tags:
  - stack/seguridad
  - type/concept
created: 2026-01-11
updated: 2026-11-12
---


|                Tipo de Dato                 | ¿Qué técnica usar cuando?        | Algoritmo recomendado                          | Tipo                | ¿Reversible? |
| :-----------------------------------------: | -------------------------------- | ---------------------------------------------- | ------------------- | ------------ |
|         **Contraseñas de usuario**          | Hashing seguro                   | `bcrypt`, `scrypt`, `Argon2id`                 | Hash                | ❌ No         |
|    **Tokens de sesión / autenticación**     | Hashing o cifrado                | `HMAC-SHA256`, `AES`                           | Hash / Encriptación | ✅ / ❌        |
|               **Tokens JWT**                | Firma digital y opcional cifrado | `HS256`, `RS256`, `AES` (JWE)                  | Hash / Encriptación | ✅            |
|     **Números de tarjetas de crédito**      | Encriptación                     | `AES-256-GCM`, `RSA`                           | Encriptación        | ✅ Sí         |
|   **Documentos de identidad (DNI, SSN)**    | Encriptación                     | `AES-256`, `RSA`                               | Encriptación        | ✅ Sí         |
|                 **Emails**                  | Encriptación o hashing           | `AES`, `SHA-256` (si solo necesitas verificar) | Encriptación / Hash | ✅ / ❌        |
|                **Teléfonos**                | Encriptación                     | `AES`, `RSA`                                   | Encriptación        | ✅ Sí         |
|               **Direcciones**               | Encriptación                     | `AES`, `RSA`                                   | Encriptación        | ✅ Sí         |
|            **Datos biométricos**            | Hashing + Sal fuerte             | `bcrypt`, `Argon2id`                           | Hash                | ❌ No         |
|     **Datos bancarios (cuentas IBAN)**      | Encriptación                     | `AES-256`                                      | Encriptación        | ✅ Sí         |
|      **Códigos de verificación (OTP)**      | Hashing o en memoria             | `SHA-256`, `bcrypt` (solo si se almacenan)     | Hash                | ❌ No         |
|             **Datos de salud**              | Encriptación                     | `AES`, `RSA`                                   | Encriptación        | ✅ Sí         |
|            **Firmas digitales**             | Firma criptográfica              | `RSA`, `ECDSA`, `Ed25519`                      | Firma               | ✅ Validable  |
|     **Archivos o documentos adjuntos**      | Encriptación                     | `AES-256`, `PGP`, `RSA`                        | Encriptación        | ✅ Sí         |
|      **Imágenes personales/sensibles**      | Encriptación                     | `AES-256`, `RSA`, `PGP`                        | Encriptación        | ✅ Sí         |
| **Logs que contienen información sensible** | Encriptación selectiva           | `AES`, anonimización previa                    | Encriptación        | ✅ Sí         |
|          **Variables de entorno**           | Codificación segura              | `dotenv`, `Base64` (solo para transporte)      | Codificación        | ✅ Sí         |



