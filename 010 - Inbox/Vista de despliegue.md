---
status: evergreen
tags: [type/reference, type/architecture]
created: 2026-11-17
updated: 2026-11-17
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
---
Entre las principales preocupaciones sobre las cuales se fundó [[arc42]], fueron:
- La creación de nuevas estrategias de desarrollo del software moderno (`microservicios`, `monolitos modulares`, `serverless`, `SSR`, entre otros) como ventaja para aprovechar las capacidades de la computación en contextos donde resulta beneficioso.
- Y la enorme adopción de [[PaaS]] e [[IaaS]] enfocados en renta de servidores y computación tercerizada.

En ese contexto se creó esta vista en particular para explicar todo lo relacionado a la infraestructura física o tercerizada del sistema, y su relación con los actores y el software que allí contiene. 

Con infraestructura no se refiere exclusivamente a los servidores y computación requerida para ejecutar el software, incluye además a los equipos técnicos (sensores, chips, CPUs, motherboards...) que actúan en la ejecución del software, solo en caso de que se considere realmente relevante, de otra forma lo recomendable es ignorarlo.

De hecho, la propia documentación oficial lo emite con las siguiente palabras:

> Esta vista de despliegue describe:
> 1. la infraestructura técnica utilizada para ejecutar su sistema, con elementos de infraestructura como ubicaciones geográficas, entornos, computadoras, procesadores, canales y topologías de red, así como otros elementos de infraestructura y
> 2. el mapeo de los componentes básicos (de software) a esos elementos de infraestructura.

## Ejemplos

### Ejemplo 1:
**Unidad de persecución de tráfico:** Infraestructura de Chips y ejecución en servidores locales.

La siguiente imagen muestra el interior del hardware de TPU, un rack industrial con la placa de PC principal y varias otras placas de circuito impreso (PCB).

[![Implementación ViewLevel 1 de la Unidad de Persecución de Tráfico](https://docs.arc42.org/assets/images/examples/tpu/71-HardwareVonOben.webp)](https://docs.arc42.org/assets/images/examples/tpu/71-HardwareVonOben.webp)
#### 7.1 Nivel de implementación 1[](https://docs.arc42.org/examples/deployment-1/#71-deployment-level-1)
El siguiente diagrama UML muestra esta estructura de hardware.

[![Implementación ViewLevel 1 de la Unidad de Persecución de Tráfico](https://docs.arc42.org/assets/images/examples/tpu/71-Infrastructure.webp)](https://docs.arc42.org/assets/images/examples/tpu/71-Infrastructure.webp)
##### 1. Nodo de unidad de medición[](https://docs.arc42.org/examples/deployment-1/#1-measuringunit-node)
Este nodo consta principalmente de una PCB base sobre la que están montados la PLACA MU-CPU, el módulo receptor GPS y el multiplexor.

**Placa de CPU MU**
- CPU: procesador ARM 200 MIIPS a 180 Mhz
- Múltiples líneas RS232 con velocidades de hasta 115 Kbaud

**Interruptor de teclado**
Reenvía la entrada del teclado a la placa MU-CPU o a la placa PC, dependiendo del modo de funcionamiento de la unidad de medición. En el modo independiente, la entrada del usuario se maneja en `MeasuringUnit`. En modo vídeo lo gestiona la placa de PC.

**Receptor GPS**
Transforma la señal de la antena GPS en información de ubicación enviada a la placa MU-CPU.
- protocolo binario SIRF o protocolo NMEA
##### 2. Placa de PC[](https://docs.arc42.org/examples/deployment-1/#2-pc-board)
Es el procesador central de la TPU, controla principalmente todas las funciones de vídeo del sistema y almacena los resultados relevantes.
- CPU: núcleos Intel CPU xx,
- ejecutando RT debian Linux
- Múltiples líneas RS232 con velocidades de hasta 115 Kbaud
##### 3. Tarjetas de vídeo[](https://docs.arc42.org/examples/deployment-1/#3-video-cards)
Este nodo contiene todo el hardware para el procesamiento de vídeo. Sus detalles se describen en el siguiente capítulo.

### Ejemplo 2:
**Comprobador de cordura HTML**: Infraestructura *Cloud* sencilla.
https://docs.arc42.org/examples/deployment-htmlsc-1/