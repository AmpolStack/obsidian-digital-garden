---
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
status: seed
tags:
  - type/concept
  - stack/backend
author: Heyther
created: "2026-11-30"
updated: "2026-11-30"
banner_position: 34
---
## Qué es un pipe y dónde vive

![[Pasted image 20261130145434.png|607]]

Un pipe es una clase `@Injectable()` que implementa `PipeTransform`. Se ejecuta **justo antes** de que tu método del controlador reciba sus argumentos, y sirve para dos cosas:

- **Transformar**: convertir un dato a otra forma (el string `"5"` de la URL al número `5`).
- **Validar**: si el dato es correcto lo deja pasar sin cambios; si no, lanza una excepción y **tu método nunca se ejecuta**.

Detalles clave:

- Actúa sobre lo que llega por `@Body()`, `@Query()` y `@Param()`.
- Lo que retorne `transform()` **reemplaza** el valor original.
- Si lanza una excepción, la maneja la capa de excepciones de Nest (normalmente responde 400).
- Es un componente del **borde de entrada** de la aplicación, no algo que se use entre servicios (ver [[#Dónde usar pipes y dónde no]]).

---

## Usar Pipes
Para aprender a usar *pipes* observe las siguientes secciones:
- [[Pipes Built-in]]
- [[Pipes Personalizados]]
- [[Incluir un Pipe]]
- [[Validación con Pipes]]

---

## Dónde usar pipes y dónde no

#### Los pipes viven en el borde de entrada

Nest ejecuta los pipes cuando entra una petición y se van a pasar argumentos a un handler. Eso incluye controladores HTTP y, de forma análoga, handlers de otros transportes (GraphQL, WebSockets, microservicios).

Entre servicios **no hay pipes**: un servicio llama a otro con una llamada normal y nadie intercepta los argumentos. En términos hexagonales, un pipe pertenece al **adaptador de entrada** (presentación/infraestructura), no al núcleo de la aplicación.

#### Qué poner en un pipe

La recomendación (una opinión de diseño, no una regla de Nest) es limitar los pipes a cosas de **forma**:

- Convertir tipos (`ParseIntPipe`).
- Validar la estructura del body (¿viene `name` y es string?).
- Poner valores por defecto.

#### Validar la forma vs. validar el negocio

- **Forma** (pipe y DTO): ¿el body tiene la estructura esperada?
- **Negocio** (dominio): ¿se cumplen las reglas, como "un gato no puede tener edad negativa"?

Lo segundo pertenece al dominio, que lanza errores de dominio, y luego un exception filter los traduce a HTTP.

#### Usar un pipe dentro de un servicio

Técnicamente es posible: un pipe es una clase `@Injectable()`, así que puedes inyectarlo y llamar `pipe.transform(valor, metadata)` a mano. **No se recomienda**:

- Usas un mecanismo diseñado para el borde de entrada en el interior del sistema, y acoplas tu servicio a una abstracción de Nest.
- `transform()` espera un objeto `metadata` pensado para parámetros de petición, que no tiene sentido fabricar en un servicio.

Si necesitas la misma lógica dentro de un servicio, escríbela como una clase `@Injectable()` común, con su propio método, e inyéctala donde haga falta. Si además quieres usarla en un pipe, que el pipe llame a esa clase, y no al revés.
