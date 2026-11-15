---
status: seed
tags:
  - type/reference
created: 2025-10-23
updated: 2026-08-14
---

# Taller Análisis de Arquitecturas de Software

## 1. Mapa Conceptual de Estilos Arquitectónicos

```
┌─────────────────────────────────────────────────────────────┐
│                 ESTILOS ARQUITECTÓNICOS                     │
└───────────────────────────────────────────┬─────────────────┘
                                            │
    ┌───────────────────────────────────────┼───────────────────────┐
    │                                       │                       │
┌───▼─────┐                          ┌─────▼─────┐           ┌─────▼─────┐
│CENTRALI-│                          │DISTRIBUIDA│           │  EVENTOS  │
│ZADAS    │                          │           │           │           │
└───┬─────┘                          └─────┬─────┘           └─────┬─────┘
    │                                       │                       │
    ├─────────────────┐                     ├─────────────────┐     │
┌───▼─────┐     ┌─────▼─────┐       ┌─────▼─────┐     ┌─────▼─────┐     ┌─────▼─────┐
│Monolítica│     │En Capas   │       │Cliente-   │     │Micro-     │     │Event-     │
│         │     │           │       │Servidor   │     │servicios  │     │Driven     │
└─────────┘     └───────────┘       └───────────┘     └───────────┘     └───────────┘
                                                    │                       │
                                                    └───────────┬───────────┘
                                                                │
                                                            ┌───▼─────┐
                                                            │Server-  │
                                                            │less     │
                                                            └─────────┘
```

## 2. Tabla Comparativa de Estilos Arquitectónicos

| Estilo Arquitectónico | Características Principales                                                                                    | Ventajas                                                                         | Limitaciones                                                                              | Ejemplo de Uso Real                       |
| --------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------- |
| **Monolítica**        | - Una sola unidad de despliegue<br>- Acoplamiento fuerte<br>- Base de datos única                              | - Desarrollo simple<br>- Fácil testing<br>- Despliegue sencillo                  | - Escalabilidad limitada<br>- Dificultad de mantenimiento<br>- Tecnología única           | Shopify (inicialmente)                    |
| **En Capas**          | - Separación por responsabilidades<br>- Capas: presentación, negocio, datos<br>- Dependencias unidireccionales | - Separación de concerns<br>- Mantenibilidad<br>- Reutilización                  | - Acoplamiento entre capas<br>- Posibles cuellos de botella<br>- Escalabilidad vertical   | Aplicaciones empresariales tradicionales  |
| **Cliente-Servidor**  | - Separación clara cliente/servidor<br>- Comunicación por red<br>- Servidor centralizado                       | - Escalabilidad del servidor<br>- Centralización de datos<br>- Control de acceso | - Servidor único punto de falla<br>- Latencia de red<br>- Dependencia del servidor        | Cajeros automáticos bancarios             |
| **Microservicios**    | - Servicios independientes<br>- Despliegue independiente<br>- Bases de datos separadas                         | - Escalabilidad granular<br>- Tecnologías heterogéneas<br>- Tolerancia a fallos  | - Complejidad operacional<br>- Latencia entre servicios<br>- Consistencia eventual        | Netflix, Uber, Amazon                     |
| **Serverless**        | - Ejecución por eventos<br>- Sin gestión de infraestructura<br>- Pago por uso                                  | - Escalado automático<br>- Costo eficiente<br>- Alta disponibilidad              | - Cold starts<br>- Vendor lock-in<br>- Limitaciones de ejecución                          | AWS Lambda para procesamiento de imágenes |
| **Event-Driven**      | - Comunicación asíncrona<br>- Desacoplamiento temporal<br>- Reactividad a eventos                              | - Alta escalabilidad<br>- Resiliencia<br>- Flexibilidad                          | - Complejidad de debugging<br>- Consistencia eventual<br>- Dependencia del message broker | Uber (sistema de viajes), WhatsApp        |

## 3. Análisis del Escenario Fintech

### Drivers de Arquitectura Identificados:
- **Escalabilidad**: Soporte para alta concurrencia y crecimiento regional
- **Disponibilidad**: Servicio 24/7 para transacciones financieras
- **Seguridad**: Protección de datos financieros y cumplimiento normativo
- **Mantenibilidad**: Fácil evolución e integración con terceros
- **Performance**: Baja latencia en procesamiento de pagos
- **Flexibilidad**: Adaptación a diferentes mercados latinoamericanos

### Estilos Arquitectónicos Candidatos:

#### Alternativa 1: Arquitectura de Microservicios
**Justificación:**
- Escalabilidad granular por funcionalidad (pagos, usuarios, notificaciones)
- Desarrollo independiente por equipos especializados
- Resiliencia - fallos aislados no afectan todo el sistema
- Facilita integraciones con diferentes proveedores de pagos

#### Alternativa 2: Arquitectura Event-Driven con Microservicios
**Justificación:**
- Procesamiento asíncrono de transacciones financieras
- Desacoplamiento entre servicios para alta concurrencia
- Escalabilidad elástica según demanda
- Mejor tolerancia a fallos y recuperación

### Diagrama Arquitectónico Preliminar (Event-Driven + Microservicios)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                            CLIENTES                                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                      │
│  │   Mobile    │  │    Web      │  │  Third      │                      │
│  │    App      │  │  Portal     │  │  Parties    │                      │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘                      │
└─────────┼────────────────┼────────────────┼─────────────────────────────┘
          │                │                │
┌─────────▼────────────────▼────────────────▼─────────────────────────────┐
│                        API GATEWAY                                      │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │ Load Balancer + Authentication + Rate Limiting + Logging        │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└─────────┬────────────────┬────────────────┬─────────────────────────────┘
          │                │                │
┌─────────▼─────┐  ┌───────▼──────┐  ┌──────▼────────┐                     │
│   SERVICIOS   │  │   SERVICIOS  │  │    SERVICIOS  │                     │
│   SÍNCRONOS   │  │  ASÍNCRONOS  │  │  DE SOPORTE   │                     │
├───────────────┤  ├──────────────┤  ├───────────────┤                     │
││Payment       │  ││Transaction  │  ││Notification ││                     │
││Processing    │──▶│Processor    │  ││Service       ││                     │
│├──────────────┤  ├──────────────┤  ├───────────────┤                     │
││User          │  ││Fraud        │  ││Reporting     ││                     │
││Management    │  ││Detection    │  ││Service       ││                     │
│└──────────────┘  └──────┬───────┘  └───────────────┘                     │
└─────────────────────────┼────────────────────────────────────────────────┘
                          │
┌─────────────────────────▼────────────────────────────────────────────────┐
│                      EVENT BUS/MESSAGE BROKER                           │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                  Apache Kafka / RabbitMQ                       │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└─────────┬────────────────┬────────────────┬─────────────────────────────┘
          │                │                │
┌─────────▼─────┐  ┌───────▼──────┐  ┌──────▼────────┐                     │
│  DATA LAYER   │  │  EXTERNAL    │  │   MONITORING  │                     │
├───────────────┤  │ INTEGRATIONS │  │   & LOGGING   │                     │
││ PostgreSQL   │  ├──────────────┤  ├───────────────┤                     │
││ (ACID)       │  ││Banks       │  ││ELK Stack     ││                     │
│├──────────────┤  ││Payment     │  ││Prometheus    ││                     │
││ MongoDB      │  ││Gateways    │  ││Grafana       ││                     │
││ (Documents)  │  ││Regulatory  │  └───────────────┘                     │
│├──────────────┤  ││Systems     │                                      │
││ Redis        │  └──────────────┘                                      │
││ (Cache)      │                                                        │
│└──────────────┘                                                        │
└─────────────────────────────────────────────────────────────────────────┘
```

## 4. Matriz de Decisión

| Criterio | Peso | Microservicios | Event-Driven + Microservicios |
|----------|------|----------------|------------------------------|
| **Escalabilidad** | 25% | 8 (Alta escalabilidad granular) | 10 (Escalabilidad elástica automática) |
| **Disponibilidad** | 20% | 8 (Resiliente con fallos aislados) | 9 (Alta disponibilidad con desacoplamiento) |
| **Seguridad** | 20% | 8 (Aislamiento por servicio) | 8 (Aislamiento por servicio) |
| **Mantenibilidad** | 15% | 7 (Complejidad operacional) | 6 (Mayor complejidad de eventos) |
| **Performance** | 10% | 7 (Latencia entre servicios) | 9 (Procesamiento asíncrono eficiente) |
| **Flexibilidad** | 10% | 9 (Tecnologías heterogéneas) | 8 (Flexible pero complejo) |
| **Puntuación Total** | 100% | **7.65** | **8.35** |

### Justificación de la Arquitectura Seleccionada:

**Arquitectura Event-Driven con Microservicios**

**Razones de la selección:**

1. **Alta Concurrencia**: El patrón event-driven maneja eficientemente picos de carga mediante procesamiento asíncrono
2. **Integraciones con Terceros**: Los eventos facilitan la comunicación con diferentes proveedores de pagos bancarios
3. **Escalabilidad Regional**: Permite desplegar servicios específicos por región latinoamericana
4. **Resiliencia Financiera**: Las transacciones pueden reprocesarse en caso de fallos
5. **Evolución del Sistema**: Nuevas funcionalidades se integran mediante nuevos consumidores de eventos

**Componentes Clave:**
- API Gateway para gestión unificada de APIs
- Message Broker (Kafka) para orquestación de eventos
- Servicios especializados por dominio (pagos, fraudes, usuarios)
- Bases de datos poliglotas según necesidades
- Sistema de monitoring distribuido

Esta arquitectura proporciona la base tecnológica para competir efectivamente en el mercado latinoamericano de pagos digitales, ofreciendo escalabilidad, confiabilidad y capacidad de adaptación rápida a nuevos requisitos regulatorios y de mercado.