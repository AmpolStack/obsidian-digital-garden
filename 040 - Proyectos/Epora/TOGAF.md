---
estado: growing
tags:
  - type/project
version: "5.0"
github: github.com/epora-erp
created: 2026-10-20
updated: 2026-10-27
icon: "[[logo.png]]"
banner: "#6600ff"
---

# Documento Fundacional de Arquitectura, Epora

- [[#1. Resumen ejecutivo|1. Resumen ejecutivo]]
- [[#2. Propósito del proyecto|2. Propósito del proyecto]]
	- [[#2. Propósito del proyecto#2.1 El problema|2.1 El problema]]
	- [[#2. Propósito del proyecto#2.2 La respuesta|2.2 La respuesta]]
	- [[#2. Propósito del proyecto#2.3 Doble misión|2.3 Doble misión]]
- [[#3. Principios de arquitectura|3. Principios de arquitectura]]
- [[#4. Visión y alcance|4. Visión y alcance]]
	- [[#4. Visión y alcance#4.1 Visión|4.1 Visión]]
	- [[#4. Visión y alcance#4.2 Propuesta de valor por actor|4.2 Propuesta de valor por actor]]
	- [[#4. Visión y alcance#4.3 Alcance|4.3 Alcance]]
	- [[#4. Visión y alcance#4.4 Criterios de éxito|4.4 Criterios de éxito]]
- [[#5. Arquitectura de negocio|5. Arquitectura de negocio]]
	- [[#5. Arquitectura de negocio#5.1 Capacidades de negocio|5.1 Capacidades de negocio]]
	- [[#5. Arquitectura de negocio#5.2 Cadena de valor|5.2 Cadena de valor]]
	- [[#5. Arquitectura de negocio#5.3 Actores y sus intereses|5.3 Actores y sus intereses]]
	- [[#5. Arquitectura de negocio#5.4 Restricciones de negocio|5.4 Restricciones de negocio]]
- [[#6. Arquitectura de información|6. Arquitectura de información]]
- [[#7. Arquitectura de servicios|7. Arquitectura de servicios]]
	- [[#7. Arquitectura de servicios#7.1 Servicios y su responsabilidad|7.1 Servicios y su responsabilidad]]
	- [[#7. Arquitectura de servicios#7.2 Comunicación entre servicios|7.2 Comunicación entre servicios]]
	- [[#7. Arquitectura de servicios#7.3 Patrones arquitectónicos adoptados|7.3 Patrones arquitectónicos adoptados]]
- [[#8. Plataforma tecnológica|8. Plataforma tecnológica]]
- [[#9. Requisitos y restricciones|9. Requisitos y restricciones]]
- [[#10. Hoja de ruta de alto nivel|10. Hoja de ruta de alto nivel]]

---
## 1. Resumen Ejecutivo

Epora es una plataforma de código abierto para la planificación de recursos empresariales (**ERP**) y facturación electrónica, diseñada para resolver varios de los problemas de la modernidad y de la apropiación de los sistemas.

El proyecto nace de la insatisfacción con las soluciones de software dominantes en el mercado, especialmente en el ámbito nacional, caracterizadas por ofrecer servicios lentos, anticuados y poco eficaces. Estas plataformas complican operaciones que deberían ser simples y hacen excesivamente complejos procesos cotidianos, hasta el punto de que se termina trabajando para cumplir con la burocracia del sistema, en lugar de que el sistema trabaje para el negocio.

En ese sentido, Epora se propone como una plataforma que busca resolver estos inconvenientes a través de un servicio **abierto, disponible y comprensible**.

---

## 2. Propósito del proyecto

#### 2.1 El problema

Los **ERP** ofrecen beneficios y responden a necesidades distintas, ya sea que estén orientados a grandes empresas, PYMES, facturación, sectores específicos, reventa de servicios o incluso que sean desarrollados a medida. 

Sin embargo, independientemente de su naturaleza, existen problemas que suelen presentarse de forma recurrente en este tipo de sistemas:

| **Problema identificado**                                                                                                                                                                        | **Consecuencias / Impactos**                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sobrecarga de procesamiento (Overhead):** El software tiene falencias de optimización y/o provee componentes que requieren de alta capacidad de hardware para poder ser utilizada con fluidez. | Impide a dispositivos con pocas capacidades el interactuar eficaz y fluidamente con el sistema.                                                                                                                                                 |
| **Alta latencia:** La comunicación entre los servidores y el cliente es lenta, sea por la ubicación de los servidores, el trafico o la capacidad computacional de los mismos.                    | Provoca inconsistencias en el sistema, como _Data Inconsistency_, _Shared State Drift_, _Optimistic Update Failures_, _Race Conditions_, _Hydration Mismatch_                                                                                   |
| **Interfaces anticuadas y poco intuitivas**                                                                                                                                                      | Aumenta los tiempos de capacitación para el personal, deteriora la facilidad operativa en los procesos                                                                                                                                          |
| **Privatización total del software:** El código e integraciones son cerradas.                                                                                                                    | Impide a las empresas realizar deliberadamente modificaciones e integraciones personalizadas por medio de la replicación y apropiación de la infraestructura del servicio para su uso interno, dependiendo siempre de los servicios en la nube. |
| **Alto costo para PYMES**                                                                                                                                                                        | Dificulta su acceso a las PYMES, o disminuye el provecho que obtienen las empresas sobre estos servicios                                                                                                                                        |
| **Complejidad desmesurada:** Añaden pasos que complican de sobremanera los procesos operativos, se pueden considerar "pasos innecesarios."                                                       | Confunde y convierte en poco eficaces los procesos que desarrolla el personal operativo                                                                                                                                                         |
| **Disponibilidad cuestionable:** El sistema se cae con frecuencia, hay downtime (tiempo de inactividad).                                                                                         | Provoca escenarios del tipo "no hay sistema", disminuye los tiempos de operación y etapas de incertidumbre.                                                                                                                                     |
| **Ausencia de accesibilidad e inclusión**                                                                                                                                                        | Usuarios con discapacidad se ven imposibilitados al uso de estos sistemas, sea de forma parcial o total a causa de la no adopción de estrategias que les contemplen                                                                             |

#### 2.2 La propuesta de Epora

Epora surge como una alternativa que busca abordar estos inconvenientes mediante una plataforma de código abierto, orientada a ofrecer una experiencia más eficiente, accesible y adaptable a las necesidades de cada negocio.

| **Problema identificado**                                                                                                                                                                        | Propuesta de Epora                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| **Sobrecarga de procesamiento (Overhead):** El software tiene falencias de optimización y/o provee componentes que requieren de alta capacidad de hardware para poder ser utilizada con fluidez. | Resolver las instancias con el uso de tecnologías y prácticas enfocadas en la optimización y el uso eficiente de los recursos  |
| **Alta latencia:** La comunicación entre los servidores y el cliente es lenta, sea por la ubicación de los servidores, el trafico o la capacidad computacional de los mismos.                    | Comunicación eficiente y mecanismos adecuados para mantener la consistencia del sistema.                                       |
| **Interfaces anticuadas y poco intuitivas**                                                                                                                                                      | Una interfaz moderna, clara y funcional.                                                                                       |
| **Alto costo para PYMES**                                                                                                                                                                        | Accesibilidad económica y reducción de las barreras de entrada.                                                                |
| **Privatización total del software:** El código e integraciones son cerradas.                                                                                                                    | Código abierto, personalización e integración con sistemas externos.                                                           |
| **Complejidad desmesurada:** Añaden pasos que complican de sobremanera los procesos operativos, se pueden considerar "pasos innecesarios."                                                       | Procesos simplificados y flujos de trabajo intuitivos.                                                                         |
| **Disponibilidad cuestionable:** El sistema se cae con frecuencia, hay downtime (tiempo de inactividad).                                                                                         | Una arquitectura orientada a la estabilidad, la resiliencia y la disponibilidad del servicio.                                  |
| **Ausencia de accesibilidad e inclusión**                                                                                                                                                        | Adoptar estrategias y estándares para proporcionar total acceso a las funcionalidades del sistema a personas con discapacidad. |

> Estos enfoques describen los objetivos de diseño de Epora; no implican que los problemas estén resueltos por completo en la implementación actual.

#### 2.3 Triple misión

Epora tiene tres misiones simultáneas que condicionan toda la arquitectura:

> 1. **Ser un producto real** que los negocios (y en especial los nacionales) adopten como un estándar para cumplir sus necesidades operativas.
> 2. **Ser material de estudio vivo y completo** sobre cómo se construye un producto real, desde las ópticas de la arquitectura de software, diseño de sistemas, y desarrollo de aplicaciones.
> 3. **Proveer un mecanismo efectivo para replicar el servicio en local**  

Ninguna de las tres puede sacrificarse por la otra. el cumplimiento de todas ellas está relacionado directamente con el éxito del proyecto 

---

## 3. Principios rectores de Epora

Estos principios son los criterios que guían las decisiones del proyecto y sirven como mecanismo de desempate cuando dos decisiones entran en conflicto.

| #      | Principio                                                                         | Qué garantiza                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Problema relacionado                                              |
| ------ | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **P1** | **El cumplimiento normativo no se negocia, debe estar presente en cada decisión** | Las aplicaciones de Epora en un negocio, independientemente del módulo al que apunte debe SIEMPRE alinearse con la realidad normativa, no solo por seguridad de la plataforma si no para que esta sea compatible con la legalidad y el uso correcto de los                                                                                                                                                                                                                                                  | Cumplimiento normativo y errores en la facturación.               |
| **P2** | **Asegurar la disponibilidad y/o ofrecer mecanismos alternativos**                | El sistema debe minimizar las interrupciones y evitar que una falla aislada comprometa la operación completa del negocio. En ultimas debe proveer mecanismos para el funcionamiento offline y el arreglo de los estados incoherentes.                                                                                                                                                                                                                                                                       | Disponibilidad cuestionable.                                      |
| **P3** | **La simplicidad debe ser primordial**                                            | Si una operación básica exige más pasos de los necesarios, el diseño debe revisarse, aunque su implementación técnica sea elegante.                                                                                                                                                                                                                                                                                                                                                                         | Interfaces anticuadas y poco intuitivas; complejidad desmesurada. |
| **P4** | **El conocimiento debe ser explicable**                                           | Las decisiones relevantes deben poder comprenderse, justificarse y mantenerse sin depender exclusivamente del conocimiento de sus autores originales. Esto no solo porque es un ejercicio académico importante, si no porque dicho ejercicio es un filtro más para determinar si el principio anterior **(P3**) está bien implementado, si algo que en un inicio puede ser complicado se puede explicar de forma simple se determina que es optimo, independientemente de la naturaleza de lo que se hable. | Complejidad técnica y dependencia del proveedor.                  |
| **P5** | **El código abierto como filosofía**                                              | El código público permite inspeccionar, estudiar, modificar y extender el sistema, favoreciendo la autonomía de las organizaciones.                                                                                                                                                                                                                                                                                                                                                                         | Privatización total del software.                                 |
| **P6** | **La contingencia es parte del negocio**                                          | La arquitectura debe contemplar interrupciones y definir cómo mantener o recuperar las operaciones críticas cuando los servicios centrales no estén disponibles.                                                                                                                                                                                                                                                                                                                                            | Disponibilidad cuestionable y dependencia de la conexión.         |
| **P7** | **La eficiencia es un requisito de diseño**                                       | El sistema debe utilizar los recursos de hardware y red de forma eficiente, evitando complejidad y consumo innecesarios.                                                                                                                                                                                                                                                                                                                                                                                    | Sobrecarga de procesamiento y alta latencia.                      |
| **P8** | **La accesibilidad económica es parte del producto**                              | Las decisiones de diseño y distribución deben procurar que los costos no conviertan a Epora en una barrera para las pequeñas y medianas empresas. Este principio no debe JAMAS solapar o estar por encima del **P5**.                                                                                                                                                                                                                                                                                       | Alto costo para PYMES.                                            |
| **P9** | **Accesibilidad e inclusión**                                                     | La plataforma debe asegurar SIEMPRE la usabilidad de la misma para usuarios con cualquier tipo de discapacidad, haciendo caso de los lineamiento de WCAG 2.2 intentando cumplir los parámetros **AAA** lo máximo posible                                                                                                                                                                                                                                                                                    | **Ausencia de accesibilidad e inclusión**                         |

Si bien el proyecto se construye sobre un objetivo común de otros sistemas, y por ende extiende de la literatura técnica y los productos existentes, estos principios prometen perseguir otras soluciones para los problemas técnicos y logísticos en el desarrollo continuo del producto, con ello se busca dejar en claro cuales son las prioridades y filosofías de **Epora**, lo que debe priorizar y lo que no debe sacrificar a medida que evolucione.

---
## 4. Visión y alcance

#### 4.1 Visión

> Epora pretende ser un software el cual se asiente como un precedente en los sistemas de información orientados a las actividades empresariales, aportando todo un ecosistema funcional, documentado y de código abierto, el mismo debe presentar los estándares de calidad y servir como un manual moderno para la construcción de sistemas a los que se deben aspirar hoy día.
> 
> Además de proveer servicios y establecer una filosofía, Epora busca demostrar que, con un buen planteamiento y diseño, los procesos pueden ser sencillos e intuitivos, independientemente del tamaño y la complejidad del software.

#### 4.2 Propuesta de valor por actor

| Actor                                               | Qué busca                                                                                                                             | Qué promete Epora                                                                                                                                                                                                    | Anclaje en el documento                                                                                               |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **Dueño de negocio PYME**                           | Operar sin convertirse en experto en software ni en normativa; acceder a un ERP sin que el costo o la complejidad lo excluyan.        | Un ERP y una facturación electrónica **económicamente accesibles**, con procesos simplificados y cumplimiento normativo incorporado desde el diseño. Puede adoptar el servicio sin depender de un proveedor cerrado. | Problemas: _alto costo para PYMES_, _complejidad desmesurada_, _privatización total_. Principios: **P1, P3, P5, P8**. |
| **Personal operativo (contador, cajero, auxiliar)** | Velocidad, claridad y certeza en las operaciones diarias; no pelear con la interfaz ni con pasos innecesarios.                        | Una interfaz **moderna, clara y funcional**, con flujos intuitivos que reducen la capacitación y eliminan pasos burocráticos. La operación se adapta al ritmo del negocio, no al revés.                              | Problemas: _interfaces anticuadas_, _complejidad desmesurada_. Principios: **P3, P4, P7**.                            |
| **Equipo de TI interno de la empresa**              | Poder replicar, modificar e integrar el sistema según sus necesidades, sin quedar atado a la nube del proveedor.                      | **Código abierto inspeccionable, modificable y extensible**, con mecanismos efectivos para **replicar el servicio en local** y autonomía sobre la infraestructura.                                                   | Problemas: _privatización total_. Principios: **P5, P6**. Misión 3 (replicación local).                               |
| **Desarrollador integrador**                        | APIs y documentación que le permitan integrar sin leer todo el código fuente ni adivinar comportamientos.                             | Servicios con responsabilidades claras, comunicación eficiente y documentación que explica **el porqué** de cada decisión, no solo el cómo.                                                                          | Principios: **P4, P7**. Problemas: _alta latencia_, _complejidad técnica_.                                            |
| **Desarrollador estudiante o académico**            | Un caso real, público y completo que sirva como material de estudio de arquitectura, diseño de sistemas y desarrollo de aplicaciones. | Un **manual vivo y completo** de construcción de software: código, decisiones, diagramas y ADRs conviviendo en el repositorio, con la complejidad explicada de forma simple.                                         | Misión 2 (material de estudio). Visión académica. Principio: **P4**.                                                  |
| **Contribuyente open source**                       | Un proyecto con propósito claro, principios explícitos y decisiones defendibles donde su aporte tenga impacto real.                   | Un proyecto con **filosofía documentada (P1–P8)**, decisiones trazables y una misión triple que da sentido al aporte: producto, estudio y replicación.                                                               | Principios: **P4, P5**. Triple misión (§2.3).                                                                         |
| **Auditor / regulador (DIAN)**                      | Documentos válidos, trazables y conformes a la normativa vigente.                                                                     | Cumplimiento normativo **incorporado desde la concepción**, no como capa añadida; trazabilidad completa del ciclo de vida del documento.                                                                             | Principio: **P1**. Problema: _cumplimiento normativo y errores en la facturación_.                                    |

#### 4.3 Alcance

- **En alcance (v1):** Se pretende dejar un MVP que tome todos estos dominios:
	1. **Acceso y organización:** Definición de la organización, gestión de usuarios, permisos, roles, organigrama...etc.
	2. **Catálogos y precios:** Administración de lo que se vende, descuentos, impuestos, precios...etc.
	3. **Inventario:** Disponibilidad, Stock, distribución por sucursales...etc.
	4. **Terceros:** Clientes y proveedores.
	5. **Ventas y caja**
	6. **Compras**
	7. **Reportes básicos:** Ultimas operaciones, registro de cambios.
	8. **Plataforma API, correo:** Importación
	9. **Facturación electrónica:** Valor fiscal de las ventas, integración con la DIAN.
	10. **Contabilidad:** Asientos, libros, balances.
	11. **Nómina:** Pagos a empleados.
	12. **Reportes avanzados y analíticas:** Patrones y pronósticos.
	13. **Monitorización:** Vigila y avisa.
	14. **Comercial avanzado:** Cotizar, recurrir, fidelizar.
	15. **Integraciones:** Pagos, Whatsapp, tiendas

- **Fuera de alcance:** Módulos de contabilidad avanzada, CMS, no porque no se quiera, si no porque no se tienen los recursos para llevarlo a cabo en esta fase, pero se tiene como prospección en siguientes versiones.

#### 4.4 Criterios de éxito

El proyecto habrá cumplido su visión cuando:

- una PYME real emita facturas en producción,
- el sistema no haya tenido caídas que impidan facturar en momentos críticos,
- un desarrollador externo pueda entender las decisiones del proyecto leyendo su documentación sin hablar con el autor.

> Estos criterios son criterios a prospectiva, no tiene que ver con las metas en referencia al producto, ni al estado del mismo

---

## 5. Arquitectura de negocio

#### 5.1 Capacidades de negocio

Las capacidades son **lo que la plataforma debe saber hacer** para cumplir su propuesta de valor. En Epora se organizan en **dominios de negocio**, que agrupan capacidades desde la perspectiva del negocio, sin implicación técnica. El detalle funcional de cada dominio se documenta en la arquitectura de información y de servicios.

#### 5.1.1 Vista general de dominios

| **Dominio**                          | Propósito                                                       | Capacidades de negocio                                                                                           | Código/Label |
| ------------------------------------ | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------ |
| **Cuentas, organizaciones y acceso** | Quién entra, a qué organización pertenece y qué puede hacer.    | Gestionar cuentas, organizaciones, seccionales, empleados, roles y permisos; auditar acciones sensibles.         | CORE-ACC     |
| **Directorio de terceros**           | Clientes y proveedores como entidades únicas del negocio.       | Gestionar el ciclo de vida de terceros, su historial y el consentimiento sobre sus datos.                        | CORE-DIR     |
| **Catálogo y precios**               | Qué se vende, a qué precio y bajo qué condiciones.              | Gestionar productos por naturaleza, precios por seccional, descuentos, promociones y tributos configurables.     | CORE-CAT     |
| **Inventario**                       | Qué hay, dónde está y cómo se mueve.                            | Gestionar stock por seccional, movimientos, mínimos, lotes y costeo.                                             | CORE-INV     |
| **Ventas y caja**                    | La operación de venta y su registro en caja.                    | Registrar ventas, gestionar turnos de caja, medios de pago, crédito, devoluciones y comprobantes internos.       | CORE-SAL     |
| **Compras**                          | La operación de abastecimiento.                                 | Gestionar órdenes de compra, recepción, cuentas por pagar y reposición sugerida.                                 | CORE-PUR     |
| **Reportes operativos**              | Visibilidad inmediata de la operación.                          | Consultar ventas del día, stock, caja y cartera en tiempo real.                                                  | CORE-REP     |
| **Plataforma**                       | Capacidades transversales que sostienen a los demás dominios.   | Notificar, importar y exportar datos, exponer API pública, publicar eventos de dominio y operar en modo offline. | CORE-PLT     |
| **Facturación electrónica**          | Dar valor fiscal a las ventas ante la autoridad tributaria.     | Fiscalizar ventas, gestionar notas de ajuste, estados, contingencia y conservación del documento.                | FEL          |
| **Contabilidad**                     | Traducir la operación a asientos, libros y balances.            | Gestionar plan de cuentas, asientos, cierres de periodo, conciliación y reportes tributarios.                    | ACC          |
| **Nómina**                           | Liquidar y pagar a los empleados.                               | Liquidar nómina, prestaciones y nómina electrónica.                                                              | NOM          |
| **Analítica**                        | Convertir la operación en patrones, pronósticos y decisiones.   | Analizar productividad, ventas, margen, segmentación, pronóstico y anomalías; programar reportes.                | ANL          |
| **Monitorización**                   | Vigilar la salud del sistema y avisar.                          | Supervisar integraciones y colas, configurar alertas y SLAs, notificar al operador.                              | MON          |
| **Comercial avanzado**               | Extender la venta hacia cotización, recurrencia y fidelización. | Cotizar, generar pedidos y remisiones, facturar recurrentemente, fidelizar y gestionar promociones avanzadas.    | COM          |
| **Integraciones y canales**          | Conectar Epora con el ecosistema externo del negocio.           | Integrar pagos en línea, WhatsApp, e-commerce y bancos.                                                          | INT          |

> No todas las organizaciones usan todos los dominios. Un negocio que no compra a crédito no necesita Compras; uno que no factura electrónicamente no necesita Facturación electrónica. Esa variabilidad es una realidad del negocio, no una decisión de arquitectura; cómo se materializa se define en las secciones de servicios y plataforma.

#### 5.1.2 Relaciones entre dominios

Los dominios no operan aislados. Las relaciones de negocio más relevantes son:

- **Ventas y caja** consume catálogo, inventario y terceros, y produce hechos que **Facturación electrónica** y **Contabilidad** necesitan.
    
- **Compras** consume catálogo y terceros, y produce hechos que **Inventario** y **Contabilidad** necesitan.
    
- **Contabilidad** depende de los hechos de Ventas, Compras y Nómina; su cierre de periodo bloquea cambios retroactivos en esos dominios.
    
- **Analítica** y **Monitorización** observan a todos los demás sin alterar su operación.
    
- **Integraciones** y **Comercial avanzado** extienden la operación de Ventas hacia canales y recurrencia.
    

Estas relaciones son de negocio, no de implementación: describen **quién necesita qué de quién**, no cómo se comunica técnicamente.

#### 5.1.3 Nota sobre el nivel de detalle

El detalle funcional de cada dominio (entidades, atributos, operaciones, estados, contratos y mecanismos) se documenta en las secciones de **arquitectura de información**, **arquitectura de servicios** y **requisitos**. En esta sección solo se declara **qué capacidad de negocio existe y para qué**, no cómo se implementa ni qué operaciones expone.

#### 5.2 Cadena de valor

El negocio se entiende como una secuencia de valor que atraviesa los dominios:

> **Configurar la organización → Operar (vender, comprar, inventariar) → Dar valor fiscal → Traducir a contabilidad → Notificar y auditar**

Cada eslabón tiene un dueño claro en la arquitectura de negocio. La diferencia con la versión anterior es que la cadena ya no asume que el único propósito es facturar: Epora cubre la gestión interna completa, y la facturación electrónica es un eslabón **activables** dentro de esa cadena, no su punto de partida. Un negocio que solo usa el núcleo recorre la cadena hasta "operar" y "reportar"; uno que activa facturación electrónica añade el eslabón fiscal; uno que activa contabilidad añade el eslabón de traducción contable.

#### 5.3 Actores y sus intereses

|Actor|Lo que busca|Lo que teme|
|---|---|---|
|**Dueño de PYME**|Operar sin convertirse en experto en software ni en normativa; que el costo no lo excluya.|Multas, caídas, soporte eterno, dependencia de un proveedor cerrado.|
|**Personal operativo (contador, cajero, auxiliar)**|Velocidad, claridad y certeza en las operaciones diarias.|Errores en el documento, reprocesos, interfaces que estorban.|
|**Equipo de TI interno**|Poder replicar, modificar e integrar el sistema sin quedar atado a la nube del proveedor.|Código cerrado, dependencia total de un tercero.|
|**Desarrollador integrador**|APIs claras y documentadas que no exijan leer todo el código fuente.|Cambios sin aviso, documentación obsoleta.|
|**Desarrollador estudiante o académico**|Un caso real, público y completo que sirva como material de estudio.|Documentación superficial o decorativa.|
|**Contribuyente open source**|Un proyecto con propósito claro y decisiones defendibles donde su aporte tenga impacto.|Proyecto sin filosofía explícita, decisiones arbitrarias.|
|**DIAN (como regulador)**|Documentos válidos, trazables y conformes a la normativa vigente.|Documentos inválidos, fuera de plazo o sin trazabilidad.|

#### 5.4 Restricciones de negocio

Las restricciones son condiciones que el negocio no puede cambiar: existen, y la arquitectura debe operar dentro de ellas.

#### 5.4.1 Restricciones normativas (facturación electrónica en Colombia)

|Restricción|Qué implica para el negocio|Fuente|
|---|---|---|
|**Resolución DIAN 000042 de 2020**|Define los requisitos de la factura electrónica de venta, los documentos equivalentes, los sujetos obligados a facturar y el anexo técnico. Es el marco operativo de la facturación en Colombia.|[](https://www.dian.gov.co/atencionciudadano/contactenos/Annimos%20PQRS/2024DP000052599.pdf#25#42#25)[](https://www.ramajudicial.gov.co/documents/36159367/142755733/369%2BRecurso%2BAnex%2Btras%2B25.pdf/d2636fa1-882e-dda1-be38-cd39339b2a77#2#2#2)|
|**Estándar UBL 2.1 y anexo técnico DIAN**|La factura se expresa en XML con estructura UBL; el XML firmado digitalmente es el documento con efectos tributarios, no el PDF.|[](https://www.ramajudicial.gov.co/documents/36159367/142755733/369%2BRecurso%2BAnex%2Btras%2B25.pdf/d2636fa1-882e-dda1-be38-cd39339b2a77#2#2#2)|
|**Firma digital obligatoria**|La factura electrónica requiere firma digital del emisor para garantizar autenticidad, integridad y no repudio. No es opcional ni sustituible por el CUFE.|[](https://www.ramajudicial.gov.co/documents/36159367/142755733/369%2BRecurso%2BAnex%2Btras%2B25.pdf/d2636fa1-882e-dda1-be38-cd39339b2a77#2#2#2)|
|**Documentos equivalentes (POS, talonario, etc.)**|El tiquete POS es un documento equivalente válido, pero **no constituye soporte de costos, deducciones o impuestos descontables**; si el adquiriente exige factura electrónica en el momento de la operación, el facturador está obligado a expedirla.|[](https://www.dian.gov.co/atencionciudadano/contactenos/Annimos%20PQRS/2024DP000052599.pdf#25#42#25)[](https://www.dian.gov.co/atencionciudadano/contactenos/Annimos%20PQRS/Respuesta-2026DP000161206-2026.pdf#19#50#19)|
|**Contingencia**|Si hay falla tecnológica del facturador, se puede expedir factura de talonario o papel y transmitirla después a la DIAN. Si la falla es atribuible a la DIAN, se genera el documento sin validación previa.|[](https://www.dian.gov.co/atencionciudadano/contactenos/Annimos%20PQRS/2024DP000052599.pdf#25#42#25)|
|**RADIAN (factura como título valor)**|Solo las facturas con vocación de circular deben registrarse en RADIAN. El no registro no impide su constitución como título valor, pero impide su circulación.|[](https://normograma.dian.gov.co/dian/compilacion/docs/oficio_dian_6737_2024.htm#NF2)|
|**Plazos de aceptación (proyecto de decreto 2026)**|MinCIT proyecta que la aceptación expresa o tácita de la factura como título valor corra dentro de los **3 días hábiles** siguientes a su recepción, no desde el recibo de la mercancía. Es un cambio en curso, no vigente aún.|[](https://www.perezllorca.com/es-co/actualidad/boletin/mincit-publica-proyecto-de-decreto-para-ajustar-la-circulacion-de-la-factura-electronica-como-titulo-valor-y-precisar-el-uso-del-radian/)|

**Lo que esto significa para Epora:** el dominio FEL no puede tratar la normativa como una capa de validación externa. La Resolución 000042, el UBL 2.1, la firma digital y las reglas de contingencia son **parte del diseño del dominio**, no un adaptador posterior. Esto materializa P1.

#### 5.4.2 Restricciones de confianza y operación

|Restricción|Qué implica para el negocio|
|---|---|
|**La contingencia no puede implicar pérdida de validez fiscal**|Un documento emitido offline debe ser tan válido como uno emitido online. El negocio no puede aceptar "se perdió la factura porque no había internet".|
|**La disponibilidad es una promesa comercial**|El sistema no puede caerse cuando el negocio más lo necesita (cierre de mes, temporadas altas). Una falla aislada no puede tumbar la operación completa.|
|**La operación offline debe reconciliarse**|Si el negocio opera sin conexión, los estados deben poder reconciliarse después sin ambigüedad. No puede quedar "no se sabe si la venta se registró".|
|**El cierre contable bloquea cambios retroactivos**|Cuando el dominio de contabilidad cierra un periodo, el núcleo no puede alterar hechos ya consolidados. Es una restricción de integridad, no una preferencia.|

#### 5.4.3 Restricciones de sostenibilidad y filosofía del proyecto

|Restricción|Qué implica para el negocio|
|---|---|
|**El proyecto debe poder mantenerse con un equipo mínimo**|La arquitectura no puede exigir un equipo grande de operaciones. La simplicidad operativa es una restricción de sostenibilidad, no un lujo.|
|**El código abierto es un valor de primera clase (P5)**|Las decisiones de distribución, licenciamiento e integración no pueden crear dependencia de un proveedor cerrado. P8 (accesibilidad económica) nunca puede solapar P5.|
|**La replicación local debe ser efectiva**|Una organización debe poder desplegar Epora en su propia infraestructura siguiendo solo la documentación del repositorio. Esto restringe las dependencias de servicios en la nube del proyecto.|
|**La documentación debe ser explicable (P4)**|Toda decisión relevante debe poder contarse a alguien externo. Si una decisión no se puede explicar sin jerga, no está bien documentada.|
#### 5.4.4 Restricción sobre el alcance de v1

La integración directa con la DIAN **no está en alcance de v1**, según §4.3. Esto no elimina las restricciones normativas: significa que el dominio FEL debe diseñarse de forma que la normativa esté incorporada desde el modelo, aunque la conexión efectiva con la DIAN se materialice en una versión posterior. La restricción normativa existe; su implementación completa se planifica.

#### 5.4.5 Protección de datos personales en contexto internacional

Epora nace como proyecto de código abierto y aspira a la replicación local. Eso significa que una organización puede desplegarlo fuera de Colombia, y que el propio proyecto puede recibir contribuciones o usuarios en cualquier jurisdicción. Las siguientes restricciones aplican en función de dónde operen los usuarios o se almacenen los datos.

| Restricción                                                    | Qué implica para el negocio                                                                                                                                                                                                                                                                                                        | Fuente |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| **RGPD (UE) 2016/679, aplicación extraterritorial**            | Si Epora ofrece servicios a personas en la UE o monitoriza su comportamiento, debe cumplir el RGPD aunque el responsable no esté establecido en la UE. Esto incluye derechos del interesado (acceso, rectificación, supresión, portabilidad, oposición) y obligaciones de protección desde el diseño y por defecto.                |        |
| **Notificación de brechas de seguridad en la UE**              | Si se produce una violación de datos personales que ponga en riesgo derechos y libertades, debe notificarse a la autoridad de control en un plazo máximo de **72 horas** desde que se tenga constancia. En casos de alto riesgo, también debe informarse a los afectados.                                                          |        |
| **Sanciones del RGPD**                                         | Las infracciones pueden alcanzar hasta **20 millones de euros o el 4 % del volumen de negocios anual global**, lo que sea mayor. Para una PYME, esto es potencialmente catastrófico.                                                                                                                                               |        |
| **Transferencia internacional de datos (Colombia)**            | La Ley 1581 de 2012 prohíbe transferir datos personales a países que no proporcionen niveles adecuados de protección, salvo excepciones (consentimiento expreso, contrato, tratados, etc.). La Superintendencia de Industria y Comercio determina qué países cumplen el estándar.                                                  |        |
| **Registro Nacional de Bases de Datos (Colombia)**             | Las bases de datos sujetas a tratamiento deben registrarse ante la Superintendencia de Industria y Comercio, aportando las políticas de tratamiento. El incumplimiento acarrea sanciones.                                                                                                                                          |        |
| **Directiva NIS2 (UE), si Epora se usa en sectores regulados** | Si una organización que usa Epora presta servicios esenciales o importantes en la UE, puede quedar sujeta a NIS2: gestión de riesgos de ciberseguridad, notificación de incidentes en 24h/72h/1 mes, seguridad de la cadena de suministro y responsabilidad de la dirección. Epora, como proveedor, puede ser parte de esa cadena. |        |

**Lo que esto significa para Epora:** el diseño del dominio CORE-DIR (terceros, consentimiento, derechos sobre datos) y de cualquier dominio que trate datos personales no puede ser neutral respecto a la jurisdicción. La replicación local (Misión 3) debe poder configurarse para cumplir el régimen aplicable en el lugar donde se despliegue, sin que eso implique reescribir el núcleo.

#### 5.4.6 Seguridad y salud del personal

Aunque Epora es software, su operación implica personas: quienes lo desarrollan, quienes lo mantienen y quienes lo usan en entornos de trabajo. Las restricciones de seguridad y salud en el trabajo (SST) aplican al empleador, no al software, pero condicionan el contexto en el que Epora se opera.

| Restricción                                                    | Qué implica para el negocio                                                                                                                                                                                                                                                                               | Fuente |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| **Sistema de Gestión de SST (Colombia, Decreto 1072 de 2015)** | Todo empleador debe implementar un SG-SST con política, objetivos, asignación de responsabilidades, recursos, capacitación, identificación de peligros y medición de riesgos. Si Epora es adoptado por una PYME, esta ya tiene obligaciones de SST que el software no puede ignorar si gestiona personal. |        |
| **Capacitación y entrenamiento en riesgos laborales**          | El empleador debe capacitar a los trabajadores sobre los riesgos a los que están expuestos y la gestión en SST. Un ERP que gestiona empleados (CORE-ACC) o nómina (NOM) debe ser compatible con el registro y seguimiento de esas obligaciones.                                                           |        |
| **Investigación de accidentes e incidentes**                   | Los accidentes de trabajo deben investigarse en un plazo de **15 días** para determinar causas y adoptar medidas correctivas. Si Epora registra eventos de personal, debe permitir esa trazabilidad.                                                                                                      |        |
| **Responsabilidad de la dirección**                            | La dirección debe rendir cuentas al menos una vez al año sobre el SG-SST, con documentación. Cualquier módulo que produzca reportes de cumplimiento debe alinearse con esta obligación.                                                                                                                   |        |

**Lo que esto significa para Epora:** los dominios CORE-ACC (empleados) y NOM (nómina) no son solo funcionales: tocan obligaciones legales del empleador. El diseño debe permitir que la organización registre y demuestre el cumplimiento de SST, aunque Epora no sea un sistema de SST en sí mismo.

#### 5.4.7 Otras restricciones legales relevantes
| Restricción                                              | Qué implica para el negocio                                                                                                                                                                                                                                                                              |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Datos sensibles (Colombia, Ley 1581 de 2012)**         | Los datos sensibles (salud, origen étnico, orientación política, convicciones religiosas, datos biométricos, vida sexual) tienen protección reforzada. Su tratamiento requiere consentimiento explícito y no pueden usarse para discriminación. CORE-DIR y NOM deben tratarlos con reglas diferenciadas. |
| **Principio de seguridad y confidencialidad (Colombia)** | La ley exige medidas técnicas, humanas y administrativas para evitar adulteración, pérdida, consulta o acceso no autorizado. No basta con "no filtrar datos": hay que demostrar que se protegen.                                                                                                         |
| **Consentimiento informado y finalidad**                 | El tratamiento de datos personales requiere consentimiento previo, expreso e informado del titular, y debe obedecer a una finalidad legítima informada. CORE-DIR debe modelar el consentimiento como un dato de primera clase, no como un checkbox decorativo.                                           |
| **Portabilidad y derechos del titular**                  | Los titulares tienen derecho a conocer, actualizar, rectificar y suprimir sus datos. Epora debe poder responder a esas solicitudes en plazos razonables, lo que implica que los datos no pueden estar encerrados en estructuras que impidan su extracción.                                               |

---
## 6. Arquitectura de información

Antes de hablar de servicios, hay que responder **qué información no puede perderse ni corromperse**. Para Epora son seis, porque su alcance es más amplio que el de una plataforma de facturación:

1. **La identidad de las cuentas, organizaciones, seccionales y empleados, y sus permisos**, porque de ella depende quién puede operar en nombre de qué organización y con qué alcance.
    
2. **El documento electrónico y su estado** (emitido, enviado, aceptado, rechazado, en contingencia), porque es la evidencia fiscal del negocio cuando el dominio FEL está activo.
    
3. **Los catálogos normativos de la DIAN** (tipos de documento, tributos, unidades, resoluciones), porque sin ellos el documento no es válido.
    
4. **Los hechos operativos del negocio** (ventas, compras, movimientos de inventario, pagos), porque son la materia prima de la contabilidad, la analítica y los reportes.
    
5. **Los asientos y cierres contables**, porque una vez consolidados no pueden alterarse retroactivamente sin romper la integridad del negocio.
    
6. **La traza de lo ocurrido con cada documento y cada operación sensible**, porque la auditoría es parte del negocio, no un extra.

De esta lista se derivan cuatro decisiones estructurales:

- **Cada tipo de información tiene un dueño claro.** No hay información "compartida" sin responsable. El repositorio lo materializa con **Database per Service**: cada servicio posee su esquema y no hay bases de datos compartidas.
- **La consistencia entre dominios es explícita.** Cuando un dominio depende de otro, la forma en que se sincronizan está definida. El repositorio lo resuelve con **Outbox Pattern** para garantizar entrega fiable de eventos sin transacciones distribuidas.
- **Los datos sensibles nunca están en texto plano.** La protección de datos personales operativos es una condición de diseño. El repositorio lo materializa con **MongoDB 8 con validación estricta de JSON Schema y campos cifrados indexados con HMAC**, lo que permite buscar sin exponer el valor.
- **La información normativa se versiona, no se comparte como estado operacional.** Los catálogos DIAN son datos de referencia versionados; cada servicio que los necesite mantiene su copia sincronizada, no accede a la base de otro.

Estas decisiones se alinean con los principios P1 (cumplimiento desde el diseño), P5 (código abierto inspeccionable) y P7 (eficiencia), y con las restricciones de protección de datos de §5.4.5: si los datos personales están cifrados e indexados de forma searchable, la respuesta a derechos del titular (acceso, rectificación, supresión) es viable sin reescribir el modelo.

---

## 7. Arquitectura de servicios

### 7.1 Servicios y su responsabilidad

Los servicios se nombran por la capacidad de negocio que realizan, no por la tecnología que usan. El repositorio define cinco servicios para el núcleo de facturación; Epora, con su alcance más amplio, los hereda y los extiende.

| Servicio               | Capacidad de negocio que realiza                                                                           | Extensión en Epora                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `user-service`         | Identidad y acceso: usuarios, dueños de negocio, empleados, parámetros de seguridad y canales de contacto. | Se amplía con organizaciones, seccionales, roles y permisos granulares (CORE-ACC).           |
| `auth-service`         | Emisión de tokens OAuth 2.0, permisos y gestión de sesiones.                                               | Se mantiene como servicio de autenticación; los permisos granulares viven en `user-service`. |
| `billing-service`      | Ciclo de vida del documento electrónico: emisión, validación DIAN, CUFE/CUDE, contingencia.                | Se corresponde con el dominio FEL.                                                           |
| `notification-service` | Orquestación de Email/SMS impulsada por eventos de dominio.                                                | Se corresponde con CORE-PLT (notificaciones) y sirve a FEL y a la operación.                 |
| `api-gateway`          | Punto de entrada único: enrutamiento, rate limiting y aplicación de autenticación.                         | Se mantiene como puerta de entrada de toda la plataforma.                                    |
| `catalog-service`      | Catálogo, precios, descuentos, promociones, tributos configurables.                                        | CORE-CAT                                                                                     |
| `inventory-service`    | Stock por seccional, movimientos, mínimos, lotes, costeo.                                                  | CORE-INV                                                                                     |
| `sales-service`        | Registro de ventas, turnos de caja, medios de pago, devoluciones.                                          | CORE-SAL                                                                                     |
| `purchase-service`     | Órdenes de compra, recepción, cuentas por pagar.                                                           | CORE-PUR                                                                                     |
| `party-service`        | Clientes y proveedores, historial, consentimiento.                                                         | CORE-DIR                                                                                     |
| `accounting-service`   | Plan de cuentas, asientos, cierres, conciliación.                                                          | ACC                                                                                          |
| `payroll-service`      | Liquidación, prestaciones, nómina electrónica.                                                             | NOM                                                                                          |
| `analytics-service`    | Analítica, pronóstico, reportes programados.                                                               | ANL                                                                                          |
| `monitoring-service`   | Estado de integraciones, alertas, SLAs.                                                                    | MON                                                                                          |
Que un servicio exista como pieza separada no es una decisión técnica: es una **decisión de negocio** que responde a P2. Si `notification-service` falla, `billing-service` debe seguir funcionando. El repositorio lo declara explícitamente y Epora lo hereda.

### 7.2 Comunicación entre servicios

La comunicación se diseña para que **una falla en un eslabón no derribe la cadena completa**. El repositorio define dos formas, y Epora las adopta:

- **Comunicación inmediata (REST síncrono)**, para lo que el usuario espera en pantalla: consultar stock, registrar una venta, validar permisos.
    
- **Comunicación diferida (eventos asíncronos)**, para lo que puede procesarse después sin afectar la experiencia: notificaciones, ingesta analítica, sincronización de catálogos, reintentos de validación DIAN.
    

Esta combinación es una decisión de negocio (P2 y P6), no de infraestructura. Su justificación detallada vive en los ADRs del repositorio, que ya documentan **39 decisiones** con contexto, opciones consideradas, decisión y consecuencias.

### 7.3 Patrones arquitectónicos adoptados

El repositorio documenta los patrones aplicados en el contexto del codebase real. Epora los hereda y añade los que su alcance más amplio requiere:

|Patrón|Propósito|Estado en el repositorio|
|---|---|---|
|**CQRS**|Separar modelos de lectura y escritura para facturación y reportes.|Documentado|
|**Database per Service**|Cada servicio posee su esquema; no hay bases de datos compartidas.|Documentado|
|**Outbox Pattern**|Garantizar entrega de eventos sin transacciones distribuidas.|Documentado|
|**Result Pattern**|Manejo explícito y tipado de errores entre fronteras de servicio.|Documentado|
|**API Gateway**|Punto único de entrada para enrutamiento, rate limiting y autenticación.|Documentado|
|**Event-driven communication**|Mensajería asíncrona para flujos no críticos.|Documentado|
|**Hexagonal + DDD**|Aislar el dominio de la infraestructura.|Documentado|
|**Searchable Encryption**|Cifrado de campos con índice HMAC para búsqueda sin exponer el valor.|Documentado|
|**Domain Events**|Publicar hechos de dominio tras confirmar la transacción.|Documentado|

**Patrones que Epora necesita y el repositorio no documenta aún** (extensión):

- **Saga / Process Manager** para flujos que cruzan varios servicios (venta → factura → asiento contable → notificación).
    
- **Event Sourcing ligero** para la traza de auditoría de operaciones sensibles.
    
- **Read Model projections** para los reportes operativos en tiempo real (CORE-REP) y para analítica (ANL).
    

Estos patrones se documentarán en los ADRs de Epora cuando se implementen, siguiendo el mismo formato que el repositorio ya usa.

---

## 8. Plataforma tecnológica

La tecnología es la **consecuencia** de las decisiones anteriores. Esta sección registra las elecciones que materializan esas decisiones, tomando como base el stack del repositorio y extendiéndolo donde Epora lo requiere. Su justificación detallada vive en los ADRs.

### 8.1 Stack heredado del repositorio (aplicable a Epora)

|Capa|Tecnología|Decisión de negocio que materializa|
|---|---|---|
|**Lenguaje / Runtime**|Java 21|P3 (simplicidad operativa), P7 (eficiencia): runtime maduro, un solo lenguaje para todos los servicios.|
|**Framework de servicio**|Spring Boot 3.5.x|P4 (conocimiento explicable): framework ampliamente documentado, fácil de estudiar.|
|**Mensajería**|Apache Kafka 4.0 (KRaft) · Apicurio Registry 3.x · Avro|P6 (contingencia): comunicación diferida y entrega fiable de eventos.|
|**Base de datos operacional**|MongoDB 8 (JSON Schema estricto, campos cifrados con HMAC)|P1 (cumplimiento), protección de datos de §5.4.5.|
|**Caché**|Redis 7.4 (LRU)|P7 (eficiencia): reducir latencia en lecturas frecuentes.|
|**Almacenamiento de archivos**|RustFS (S3-compatible, URLs prefirmadas)|P5 (código abierto): almacenamiento autoalojable, sin dependencia de nube propietaria.|
|**Observabilidad**|Micrometer · Prometheus · Loki · Zipkin · Grafana|P2 (disponibilidad), P4 (explicabilidad): el sistema debe poder explicarse a sí mismo.|
|**Infraestructura**|Docker Compose (dev), diseño listo para Kubernetes|P3 (simplicidad), Misión 3 (replicación local).|
|**Especificación de API**|OpenAPI 3.x vía springdoc|P4 (explicabilidad), actor "desarrollador integrador" de §5.3.|

### 8.2 Extensiones que Epora requiere (no presentes en el repositorio)

|Necesidad de Epora|Extensión propuesta|Decisión de negocio que materializa|
|---|---|---|
|**Analítica y warehouse (ANL)**|Motor OLAP y ETL, preferiblemente en Python (como sugiere el subtítulo del repositorio: _Python-driven OLAP_), separado del núcleo Java.|P7 (eficiencia): no cargar al núcleo con consultas analíticas pesadas.|
|**Reportes operativos en tiempo real (CORE-REP)**|Proyecciones de lectura sobre MongoDB o materialized views.|P3 (simplicidad), P7 (eficiencia).|
|**Contabilidad (ACC)**|Servicio propio con su esquema; no comparte base con el núcleo.|P2 (aislamiento), §5.4.2 (cierre bloquea cambios retroactivos).|
|**Nómina (NOM)**|Servicio propio; integración con `user-service` para empleados.|§5.4.6 (SST), §5.4.7 (datos sensibles).|
|**Replicación local (Misión 3)**|Empaquetado completo en Docker Compose o equivalente, con documentación de despliegue local.|P5 (código abierto), P8 (accesibilidad económica).|

### 8.3 Correspondencia entre decisiones de negocio y materialización

|Decisión de negocio|Materialización tecnológica|
|---|---|
|P2 — aislamiento de fallas|Servicios desplegables de forma independiente, cada uno con su propio almacén de datos (Database per Service).|
|P1 — cumplimiento normativo|Esquemas y validaciones alineados con UBL 2.1 y DIAN tratados como parte del dominio FEL, no como capa externa.|
|P6 — contingencia como escenario normal|Comunicación diferida vía Kafka y Outbox Pattern para no perder eventos cuando un componente falla.|
|P4 — conocimiento explicable|Documentación en el repositorio: 39 ADRs, guías de patrones, este documento y diagramas C4 conviviendo con el código.|
|P3 — simplicidad operativa|Plataforma de ejecución homogénea (Java 21 + Spring Boot) y despliegue reproducible en local y en la nube.|
|P5 — código abierto|Licencia MIT, almacenamiento S3-compatible autoalojable (RustFS), sin dependencias de nube propietaria.|
|P7 — eficiencia|Redis para lecturas frecuentes, OLAP separado del núcleo, MongoDB con índices HMAC para búsqueda cifrada.|
|§5.4.5 — protección de datos|Cifrado en reposo con índice HMAC, JSON Schema estricto, posibilidad de responder a derechos del titular.|

---

## 9. Requisitos y restricciones

- **Cumplimiento DIAN:** prioridad absoluta; ninguna decisión técnica puede comprometer la validez fiscal.
- **Disponibilidad:** sin puntos únicos de falla a nivel de servicio; degradación controlada ante fallos parciales.
- **Contingencia:** capacidad de operar sin conexión y sincronizar sin pérdida de validez.
- **Documentación:** toda decisión relevante respaldada por un ADR; el repositorio es la fuente única de verdad.
- **Open source:** cada decisión debe poder explicarse a un contribuyente externo sin contexto privado.

---

## 10. Hoja de ruta de alto nivel

La secuencia respeta el orden de las capacidades de negocio:

1. **Identificar** — completar el servicio de identidad y añadir autenticación y puerta de entrada.
2. **Emitir y validar** — construir el servicio de facturación con integración DIAN.
3. **Notificar y auditar** — añadir notificación y traza completa.
4. **Endurecer la operación** — observabilidad y despliegue en Kubernetes.

El plan detallado vive en `docs/project/roadmap.md`; este documento solo fija el **orden conceptual**, que es lo que un documento fundacional debe fijar.

---

# 📎 Apéndice A — Los documentos de arquitectura en TOGAF

Este apéndice no describe Jobby ERP. Explica qué son los dos tipos de documento que se confunden con frecuencia —el **fundacional** y el **de proposición/seguimiento**—, cuál es la estructura común de cada uno y por qué no son intercambiables.

---

## A.1 De dónde salen ambos documentos

TOGAF no entrega plantillas cerradas, sino un método (el ADM) y un conjunto de entregables. Los dos tipos de documento que nos ocupan se forman combinando entregables distintos:

| Documento | Entregables TOGAF que lo componen | Fases del ADM |
| :--- | :--- | :--- |
| **Fundacional** | Principios de Arquitectura + Request for Architecture Work + Visión de Arquitectura + Statement of Architecture Work + Architecture Definition Document (ADD) temprano | Preliminar, A, B, C, D |
| **Proposición / seguimiento** | Architecture Roadmap + Gap Analysis + Implementation and Migration Plan + Architecture Contract + Compliance Assessment + Change Requests | E, F, G, H |

La diferencia no es de formato, sino de **momento del ciclo**: el fundacional define qué arquitectura se necesita; el de proposición/seguimiento define cómo se llega a ella y cómo se controla el camino.

---

## A.2 Estructura común del documento fundacional

Un documento fundacional bien construido sigue este esqueleto. La columna derecha indica la fase del ADM que lo origina.

| # | Sección | Propósito | Fase |
| :--- | :--- | :--- | :--- |
| 1 | **Resumen ejecutivo** | Sintetizar el proyecto, su misión y sus promesas en lenguaje accesible. | A |
| 2 | **Propósito del proyecto** | Explicar el problema, la respuesta y la razón de ser. | Preliminar / A |
| 3 | **Principios de arquitectura** | Fijar los criterios rectores y de desempate. | Preliminar |
| 4 | **Visión y alcance** | Declarar la visión, la propuesta de valor, el alcance y los criterios de éxito. | A |
| 5 | **Arquitectura de negocio** | Describir capacidades, cadena de valor, actores y restricciones de negocio. | B |
| 6 | **Arquitectura de información** | Definir qué información es crítica, quién la posee y cómo se protege. | C (datos) |
| 7 | **Arquitectura de servicios** | Nombrar los servicios por la capacidad de negocio que realizan y describir su comunicación. | C (aplicación) |
| 8 | **Plataforma tecnológica** | Registrar la materialización tecnológica de las decisiones previas. | D |
| 9 | **Requisitos y restricciones** | Consolidar requisitos funcionales y no funcionales, y restricciones normativas y técnicas. | A–D |
| 10 | **Hoja de ruta de alto nivel** | Fijar el orden conceptual de construcción de capacidades. | A / E (visión) |

**Rasgos distintivos de esta estructura:**

- Es **descendente**: cada sección solo puede entenderse después de la anterior.
- La tecnología ocupa **una sola sección** y aparece como consecuencia, nunca como punto de partida.
- No hay análisis de brechas, ni plan de migración detallado, ni métricas de seguimiento.
- El nivel de detalle **decrece** a medida que se baja de nivel: las secciones de negocio son extensas; la de plataforma es breve y remite a los ADRs.

---

## A.3 Estructura común del documento de proposición/seguimiento

El documento de proposición/seguimiento responde a otra pregunta: no "qué arquitectura necesitamos", sino "**qué tenemos, qué queremos, qué falta y cómo llegamos controlando el camino**". Su estructura típica es:

| # | Sección | Propósito | Fase |
| :--- | :--- | :--- | :--- |
| 1 | **Contexto y propósito de la propuesta** | Explicar qué se propone y por qué ahora. | E |
| 2 | **Estado actual (AS-IS)** | Describir la arquitectura vigente (baseline). | E |
| 3 | **Estado objetivo (TO-BE)** | Describir la arquitectura deseada (target). | E |
| 4 | **Análisis de brechas (Gap Analysis)** | Comparar AS-IS y TO-BE e identificar qué falta. | E |
| 5 | **Oportunidades y soluciones** | Proponer cómo cerrar cada brecha. | E |
| 6 | **Arquitecturas de transición** | Definir estados intermedios estables entre AS-IS y TO-BE. | E / F |
| 7 | **Plan de migración** | Descomponer el trabajo en paquetes, dependencias, hitos y secuencia. | F |
| 8 | **Recursos, costos y estimación** | Cuantificar el esfuerzo y los recursos necesarios. | F |
| 9 | **Riesgos y mitigaciones** | Identificar riesgos de la transición y cómo se mitigan. | F |
| 10 | **Contrato de arquitectura** | Acordar formalmente compromisos entre arquitectura e implementación. | G |
| 11 | **Evaluaciones de cumplimiento** | Verificar que la implementación respeta la arquitectura. | G |
| 12 | **Registro de cambios y desviaciones** | Documentar cambios aprobados y excepciones. | G / H |
| 13 | **Estado de la hoja de ruta** | Reportar avance frente al plan. | G / H |
| 14 | **Lecciones aprendidas** | Alimentar la siguiente iteración del ADM. | H |

**Rasgos distintivos de esta estructura:**

- Es **temporal**: todo tiene fechas, dependencias y secuencia.
- **AS-IS y TO-BE son insumos centrales**, no descripciones accesorias.
- El **Gap Analysis** es el corazón del documento: sin él, no hay propuesta.
- Aparece el **gobierno**: contratos, evaluaciones de cumplimiento y control de cambios.
- Es un documento **vivo**: se actualiza a medida que la transición avanza.

---

## A.4 Comparación lado a lado

| Dimensión | Documento fundacional | Documento de proposición / seguimiento |
| :--- | :--- | :--- |
| **Pregunta que responde** | ¿Qué arquitectura necesita el negocio y por qué? | ¿Qué hay, qué queremos, qué falta y cómo llegamos? |
| **Fases del ADM** | Preliminar, A, B, C, D | E, F, G, H |
| **Entregables TOGAF** | Principios + Visión + ADD temprano | Roadmap + Gap Analysis + Migration Plan + Contract + Compliance |
| **AS-IS / TO-BE** | Descripción de alto nivel, sin gap analysis formal | Comparación explícita y plan de transición |
| **Temporalidad** | Atemporal: "qué debe existir" | Temporal: "en qué orden, con qué control" |
| **Gobierno** | No aparece | Central: contratos, evaluaciones, control de cambios |
| **Actualización** | Estable; cambia solo si cambia la visión | Continua; se actualiza con cada avance |
| **Extensión típica** | Extenso en negocio, breve en tecnología | Extenso en planificación y control |
| **Lectura no técnica** | Comprensible en sus primeras secciones | Requiere contexto de proyecto para interpretarse |

La diferencia esencial: el fundacional **propone los cimientos**; el de proposición/seguimiento **compara, planifica y controla** la construcción sobre ellos. No son versiones del mismo documento: son documentos de naturaleza distinta.

---

## A.5 Por qué el fundacional debe escribirse de arriba hacia abajo

El ADM avanza de lo abstracto a lo concreto. Un documento fundacional que empiece por el stack tecnológico invierte el ADM y pierde su valor: **justifica la tecnología en lugar de justificar el negocio**.

La prueba de un buen documento fundacional es doble:

- Un lector **no técnico** debe poder entender las primeras secciones.
- Un lector **técnico** debe poder rastrear cada tecnología hasta una decisión de negocio previa.

Si el lector técnico llega a la sección de plataforma y no puede trazar cada elección hasta un principio o una capacidad anterior, el documento está mal construido. La tecnología debe ser legible como **consecuencia**, nunca como punto de partida.

---

## A.6 Fronteras: qué contiene y qué no el documento fundacional

**Contiene:**

- Principios, visión, alcance.
- Arquitectura de negocio, información y servicios (conceptual).
- Plataforma resumida.
- Requisitos y restricciones.
- Hoja de ruta de alto nivel.

**No contiene:**

- Análisis de brechas formal (pertenece a Fase E).
- Plan de migración detallado (Fase F).
- Contratos de arquitectura ni evaluaciones de cumplimiento (Fase G).
- Registro de cambios ni lecciones aprendidas (Fase H).
- Métricas de seguimiento de proyecto (son de gestión, no de arquitectura).

La razón es coherente: el fundacional **define el destino**; el proposición/seguimiento **gestiona el viaje**.

---

## A.7 Compatibilidad con proyectos fundacionales o personales

TOGAF es compatible con proyectos de cualquier escala, y su Fase Preliminar existe precisamente para **adaptar el marco al contexto**. En un proyecto personal se usan las fases como **esqueleto de razonamiento** y se complementan con:

- **C4** para diagramas (más legible que UML o ArchiMate para equipos pequeños).
- **ADRs** para decisiones puntuales.
- **Markdown versionado en Git** como soporte documental.

Lo que **no** puede omitirse es el orden descendente. La adaptación afecta la ceremonia, no la lógica: negocio primero, tecnología al final.

---

## A.8 Dónde encajan los diagramas C1 y C2

Los diagramas C4 no sustituyen al ADD: lo **acompañan**. Su ubicación natural dentro de un documento fundacional es:

| Diagrama | Sección del documento fundacional | Qué comunica |
| :--- | :--- | :--- |
| **C1 — Contexto** | Visión (sección 4) y Arquitectura de negocio (sección 5) | El sistema en su entorno: actores, sistemas externos, límites. |
| **C2 — Contenedores** | Arquitectura de servicios (sección 7) | Las piezas desplegables y su comunicación, ya justificadas por las capacidades de negocio. |

Un C2 que aparezca antes de la arquitectura de negocio es señal de que el documento está siendo técnico antes de ser arquitectónico. Un C1 ausente en la sección de visión es señal de que el documento no ha delimitado el sistema frente a su entorno.

---

## A.9 Resumen del apéndice

- El **fundacional** se forma con Preliminar + A + ADD temprano; el **proposición/seguimiento** con E + F + G + H.
- Cada uno tiene una **estructura común** reconocible, y sus secciones se corresponden con fases específicas del ADM.
- El fundacional es **descendente y estable**; el proposición/seguimiento es **temporal y vivo**.
- La diferencia entre ambos no se reduce a AS-IS/TO-BE: es una diferencia de **propósito, fases, temporalidad y gobierno**.
- Los diagramas C1 y C2 se integran al fundacional en las secciones de visión, negocio y servicios, siempre después de que el negocio haya sido explicado.

---

Si quieres, el siguiente paso sería **insertar los diagramas C1 y C2 reales de Jobby ERP** en las secciones 4 y 7 del cuerpo, y dejar el apéndice como está: es la parte que menos debe cambiar, porque describe el marco, no el proyecto.

#### Glosario

1. **Inconsistencia de Datos (_Data Inconsistency_):** Ocurre cuando la UI muestra información desactualizada o vieja (estado "obsoleto" o _stale state_) porque el servidor cambió sus datos pero la interfaz aún no se ha enterado ni se ha vuelto a renderizar.

2. **Error de Estado Compartido (_Shared State Drift_):** Se presenta cuando múltiples clientes o componentes dependen del mismo estado del servidor. Si un cliente modifica el servidor, el estado de los demás clientes "deriva" (cambia) y queda desalineado hasta que se fuerza una actualización.

3. **Problemas de Actualización Optimista (_Optimistic Update Failures_):** La "actualización optimista" es una técnica donde la UI se actualiza instantáneamente asumiendo que la petición al servidor tendrá éxito. Si el servidor rechaza la petición (por un error 500, validación o falta de internet), la UI queda en un **estado falso o inconsistente** hasta que se implementa un mecanismo de reversión (_rollback_).

4. **Condiciones de Carrera (_Race Conditions_):** Sucede cuando se realizan múltiples peticiones asíncronas al servidor y las respuestas llegan en un orden diferente al que fueron enviadas. Esto provoca que la UI muestre datos de una petición anterior, sobreescribiendo el estado más reciente y correcto.

5. **Desalineación de Hidratación (_Hydration Mismatch_):** En entornos que usan renderizado en el servidor (como Next.js, Nuxt o Remix), este es un error específico donde el HTML generado por el servidor no coincide exactamente con el primer renderizado que hace JavaScript en el navegador (el cliente).