---
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
tags:
  - type/reference
  - type/architecture
status: evergreen
created: "2026-11-19"
updated: "2026-11-19"
---
## Atributos de calidad: ISO/IEC 25010

Vocabulario usado por [[ASR]] en los campos `atributo` y `subatributo` y, vía `drivers`, por los [[ADR]]. Índice: [[Mapa ASR y ADR]].

**Qué es:** norma internacional con un modelo de calidad de producto de software. Aquí sirve para una sola cosa: dar un **vocabulario cerrado** para que "fiabilidad" signifique lo mismo en todos los ASR. Cada **característica** se divide en **subcaracterísticas**.

**Dos versiones.** La de 2011 define 8 características y es la más difundida; la revisión de 2023 define 9 y cambia nombres (usabilidad → _capacidad de interacción_, portabilidad → _flexibilidad_, y se añade _seguridad funcional / safety_). La tabla usa los nombres de 2011 con los cambios de 2023 señalados. Elige una versión y úsala en todo el proyecto.

|Característica (ISO 25010)|Qué significa|Subcaracterísticas|
|---|---|---|
|**Idoneidad funcional** (_Functional suitability_)|El sistema hace lo que debe, y bien|Completitud funcional, corrección funcional, pertinencia funcional|
|**Eficiencia de desempeño** (_Performance efficiency_)|Rendimiento respecto a los recursos usados|Comportamiento temporal, utilización de recursos, capacidad|
|**Compatibilidad** (_Compatibility_)|Convivir e intercambiar información con otros sistemas|Coexistencia, interoperabilidad|
|**Usabilidad** (_Usability_). En 2023: **Capacidad de interacción**|Facilidad y satisfacción de uso|Reconocibilidad de la idoneidad, capacidad de aprendizaje, operabilidad, protección frente a errores del usuario, estética de la interfaz, **accesibilidad**. En 2023 se reorganizan e incluyen _inclusividad_ y _asistencia al usuario_|
|**Fiabilidad** (_Reliability_)|Funcionar de forma consistente y recuperarse de fallos|Madurez (en 2023: ausencia de fallos), disponibilidad, tolerancia a fallos, recuperabilidad|
|**Seguridad** (_Security_)|Proteger la información y el acceso|Confidencialidad, integridad, no repudio, responsabilidad (_accountability_), autenticidad. En 2023 se añade _resistencia_|
|**Mantenibilidad** (_Maintainability_)|Facilidad para modificar, corregir y evolucionar|Modularidad, reusabilidad, analizabilidad, modificabilidad, capacidad de ser probado|
|**Portabilidad** (_Portability_). En 2023: **Flexibilidad**|Adaptarse a otros entornos|Adaptabilidad, instalabilidad, reemplazabilidad. En 2023 se añade _escalabilidad_|
|**Seguridad funcional** (_Safety_), solo en 2023|Evitar daños a personas, bienes o entorno|Restricción operacional, identificación de riesgos, fallo seguro, advertencia de peligros, integración segura. Rara vez aplica a un ERP|

> Verifica los nombres exactos de las subcaracterísticas (sobre todo los de 2023) contra la fuente oficial o quality.arc42.org antes de fijarlos. Para el uso práctico aquí descrito basta el primer nivel.

**Cómo usarla al escribir un [[ASR]]:**

1. Pregúntate "¿qué propiedad del sistema se ve afectada si esto falla?".
2. Elige **una** característica como `atributo` (la principal). Si el ASR toca dos, elige la que más pesa y menciona la otra en el escenario.
3. Añade `subatributo` solo si distingue este ASR de otro del mismo atributo.
4. Si ninguna encaja (suele pasar con normativa), probablemente es una **restricción**, no un atributo de calidad.

**Restricciones normativas:** ISO 25010 no tiene "cumplimiento normativo". Para ASR como la validez fiscal DIAN o la Ley 1581, usa `tipo: restriccion` y deja `atributo` vacío, o clasifica por el atributo que la norma protege (Ley 1581 → `seguridad`, `confidencialidad`).

**Ejemplos con los ASR de Epora:**

| ASR                                                                    | `tipo`      | `atributo`                      | `subatributo`                      |
| ---------------------------------------------------------------------- | ----------- | ------------------------------- | ---------------------------------- |
| Operar offline y reconciliar sin ambigüedad (P2, P6)                   | calidad     | fiabilidad                      | recuperabilidad                    |
| Una falla aislada no tumba la operación (P2)                           | calidad     | fiabilidad                      | tolerancia a fallos                |
| Disponibilidad en cierre de mes y temporadas altas                     | calidad     | fiabilidad                      | disponibilidad                     |
| Proteger datos personales y permitir búsqueda cifrada (§5.4.5, §5.4.7) | calidad     | seguridad                       | confidencialidad                   |
| Cierre contable inmutable (§5.4.2)                                     | calidad     | seguridad                       | integridad                         |
| Trazabilidad de acciones sensibles                                     | calidad     | seguridad                       | responsabilidad (_accountability_) |
| Uso fluido en dispositivos de pocos recursos (P7)                      | calidad     | eficiencia de desempeño         | utilización de recursos            |
| Accesibilidad WCAG 2.2 (P9)                                            | calidad     | usabilidad                      | accesibilidad                      |
| Integraciones con DIAN, pagos, WhatsApp, API pública                   | calidad     | compatibilidad                  | interoperabilidad                  |
| Despliegue local con solo la documentación (Misión 3)                  | calidad     | portabilidad                    | instalabilidad                     |
| Decisiones explicables a un externo (P4)                               | calidad     | mantenibilidad                  | analizabilidad                     |
| Validez fiscal según Res. DIAN 000042, UBL 2.1 y firma digital (P1)    | restriccion | _(vacío)_ o idoneidad funcional | corrección funcional               |
| Licencia MIT y sin dependencias de nube propietaria (P5)               | restriccion | _(vacío)_                       | _(vacío)_                          |

Ver también: [[ASR]] (§5 y §6) · [[ASR Test]] · [[ADR]] · [[Integración con ADR]] · [[Mapa ASR y ADR]]
