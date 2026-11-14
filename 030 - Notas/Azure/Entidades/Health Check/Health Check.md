---
estado: seed
tags:
  - stack/infra
  - type/moc
created: 2026-01-22
updated: 2026-04-06
---

Es un filtro que propone [[Azure]] para que esta pueda determinar que una aplicación está preparada para funcionar luego de pasar por el estado de **RUNNING***.

Esto por medio de rutas a las que hace ***polling*** en un tiempo definido (por defecto 10 minutos) y por un numero de veces definido (10 veces por defecto).

El paso a paso es el siguiente:
1. [[Azure]] corre la aplicación.
2. Revisa la ruta asociada al health check, generalmente `health/ready`
3. Inicia un **Polling*** hacia esta ruta (se repite 10 veces por defecto)
4. Si devuelve un status entre `200-299` termina el **Polling*** y asigna el estado **Healthy***. Si devuelve un estado diferente (Por estándar un `500`) asigna el estado **Unhealthy***.
5. Pasado el tiempo definido en la configuración (10 minutos por defecto) repite el paso 2 en adelante.

> [[Azure]] se dice que tiene una revisión de Health del tipo **Readiness***.
>  Lo que implica que se centra explícitamente en si la aplicación tiene la capacidad de operar, y para esto requiere determinar si la aplicación corre, y además si los servicios de terceros que utlíza (BDD, Messaging, Storage) corren con salud tambien.
> Por ende si un servicio de tercero o relacionado SIEMPRE debe funcionar a la par que la aplicación debería incluirse en la ruta, de no ser así se ignora. 

# Sobre la Ruta
[[Azure]] únicamente hace uso de la ruta definida en dicho **Path**, más no se encarga de la implementación de la misma, esto es trabajo del [[Backend]] de la aplicación, y no de la Cloud.

A continuación un ejemplo en ***.NET 10***:
```csharp
builder.Services.AddHealthChecks()
	.AddSqlServer("database connection string")
	.AddRedis("redis connection string")

app.UseHealthChecks("/health/ready", new HealthCheckOptions()
{
	Predicate = _ => false
});
```

Por estándar la ruta escogida para [[Azure]] en una configuración sencilla es `/health/ready`, sin embargo esta puede tener subrutas o rutas relacionadas de primer nivel con otra intención, por ejemplo:
- `/health/live`: Esta ruta no tiene la intención de expresar que los servicios de tercero funciona, únicamente define que la aplicación en si misma si corre en el runtime.
-  `/health/complete`: Si la aplicación tiene servicios de terceros que no necesita OBLIGATORIAMENTE, entonces se crean este tipo de [[Health Check]] que si integran dichos servicios, y su uso normalmente se ve en entornos de desarrollo o pruebas que si necesiten de dicha especificación o servicio.


# Sobre el Swapping

supremamente util cuando se va realizar un [[Slot Swapping]], pues detecta que las aplicaciones están o no están funcionando o con salud, y detiene o continúa con el swapping.

# Sobre la creación:

En Azure hay 3 parámetros principales a convenir, estos son:
![[image.png|886x411]]

Donde:
- **Path:** Ruta relativa que expresa a donde [[Azure]] realizará Polling.
- **Load  balancing threshold:*** Define cada tanto va realizar el check.
- **Diagnostic collection:*** En caso de fallar el [[Health Check]], un mecanismo que puede llegar a ser útil es el resguardo de los logs del sistema, por ende [[Azure]] nos permite obtener estos datos haciendo uso de una ***Collection***, la cual puede ser una base de datos, un storage...etc.

# Configuración

Además de configurar las opciones de la comprobación de estado, también puede configurar las siguientes [opciones de la aplicación](https://learn.microsoft.com/es-es/azure/app-service/configure-common):

| Nombre del valor de configuración de la aplicación | Valores permitidos | Descripción                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WEBSITE_HEALTHCHECK_MAXPINGFAILURES`              | 2 - 10             | Número necesario de solicitudes con error para que una instancia se considere en estado incorrecto y se quite del equilibrador de carga. Por ejemplo, cuando se establece en `2`, las instancias se quitan después de dos pings con errores. (El valor predeterminado es `10`).                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `WEBSITE_HEALTHCHECK_MAXUNHEALTHYWORKERPERCENT`    | 1 - 100            | De forma predeterminada, para evitar sobrecargar las instancias correctas restantes, no se excluirá más de la mitad de las instancias del equilibrador de carga a la vez. Por ejemplo, si un plan de App Service se escala a cuatro instancias y tres son incorrectas, se excluirán dos. Las otras dos instancias (una correcta y otra incorrecta) siguen recibiendo solicitudes. En un escenario en el que todas las instancias están en estado incorrecto, no se excluye ninguna.  <br>Para invalidar este comportamiento, establezca esta configuración de la aplicación en un valor entre `1` y `100`. Un valor mayor significa que se quitan más instancias incorrectas. (El valor predeterminado es `50`). |

# Referencias
- https://learn.microsoft.com/es-es/azure/app-service/monitor-instances-health-check?tabs=dotnet