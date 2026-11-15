---
status: seed
tags:
  - stack/frontend
  - type/concept
created: 2025-05-17
updated: 2026-04-06
---

Consta de un recurso de procesos asíncrono, el cual dispara una función asíncrona si las [[Signals]] que observa en el *request* le notifican.
Ejemplo:
```ts
const userId: Signal<string> = getUserId();
const userResource = resource({
  request: () => ({id: userId()}),
  loader: ({request, abortSignal}): Promise<User> => {
    // fetch cancels any outstanding HTTP requests when the given `AbortSignal`
    // indicates that the request has been aborted.
    return fetch(`users/${request.id}`, {signal: abortSignal});
  },
});
```

> Así mismo este método acepta la propiedad `previus` que define el objeto anterior a la actualización

## Recarga
El objecto `Resource` una vez consultado tiene acceso al método `reload()` el cual ejecuta el procedimiento manualmente si se le llama.

## Estado de recursos

El objeto de recurso tiene varias propiedades de señal para leer el estado del cargador asíncrono.

|Propiedad|Descripción|
|---|---|
|`value`|El valor más reciente del recurso, o `undefined` si no se ha recibido ningún valor.|
|`hasValue`|Si el recurso tiene un valor.|
|`error`|El error más reciente encontrado al ejecutar el cargador del recurso, o `undefined` si no se ha producido ningún error.|
|`isLoading`|Si el cargador de recursos se está ejecutando actualmente.|
|`status`|El recurso es específico `ResourceStatus`, como se describe a continuación.|

El `status` la señal proporciona un específico `ResourceStatus` eso describe el estado del recurso.

|Estado|`value()`|Descripción|
|---|:--|---|
|`Idle`|`undefined`|El recurso no tiene una solicitud válida y el cargador no se ha ejecutado.|
|`Error`|`undefined`|El cargador ha encontrado un error.|
|`Loading`|`undefined`|El cargador se está ejecutando como resultado de la `request` cambio de valor.|
|`Reloading`|Valor anterior|El cargador se está ejecutando como resultado de la llamada de los recursos `reload` método.|
|`Resolved`|Valor resuelto|El cargador ha completado.|
|`Local`|Valor establecido localmente|El valor del recurso se ha establecido localmente a través de `.set()` o `.update()`|