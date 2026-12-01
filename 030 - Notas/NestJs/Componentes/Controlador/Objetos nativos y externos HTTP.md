---
status: seed
tags: [type/concept]
created: 2026-11-27
updated: 2026-11-27
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
author: Heyther
banner_position: 34
---

Con mucha relación a las [[plataformas en NestJs]] la elección del adaptador *HTTP* influye directamente en los objetos de acceso para con el controlador, de esta manera, en [[NestJs]] se exponen objetos:

---
## Objetos Nativos

Son propios del *framework*, es decir, forman parte del ecosistema directo y están incluidos por defecto en la *pipeline* de *Nest*, por ende tienen acceso a *Maps* por defecto y otras cualidades incluidas o agregadas en la misma. 

Algunos de ellos son los siguientes:

| Objeto                        |
| ----------------------------- |
| @Param(key?: string)          |
| @Body(key?: string)           |
| @Query(key?: string)          |
| @Headers(name?: string)       |
| @Cookies(name?: string)       |
| @SignedCookies(name?: string) |
| @Ip()                         |
| @HostParam()                  |
| @HttpCode()                   |
En código actúan de la manera siguiente:

```ts
@Get()
@HttpCode(HttpStatus.OK)
@Headers('X-Documentation-Subdomain', 'docs.api')
public async getDocsPath(@Query('version') name : string){
	if(version < 0 | version > 3){
		// No permite cambiar el estado para devolver un 400 directamente, devolverá 200 OK siempre 
		return {
			message: 'La versión consultada no existe'
		}
	}
	
	return {
		message: 'OK',
		path: 'https://example.docs.api/v'
	}
}
// Otorga un control mucho más automático.
// Pero no permite una personalización alta
```

Ella permite utilizar los diferentes filtros que incluye *Nest* por defecto, de forma que no necesita realizar un *map* directo de las propiedades de retorno, si no aprovechar los comportamientos por defecto que expresan los controladores

> Si bien *NestJs* no suprime el uso de librerías externas, y no limita su aplicación, la documentación recomienda ampliamente utilizarles sobre otras implementaciones.

---
## Objetos Externos
Provienen de las librerías asociadas sobre las [[Plataformas en NestJs]] (*Express*, *Fastify*, *Node Vanilla*) y por defecto **están fuera de la *pipeline***, lo que implica que no son afectados por ninguna instrucción de *NestJs* y **no puede utilizar o no harán efecto los objetos nativos en su ejecución**.

Entre ellos los más comunes son los siguientes:

| Objeto               |
| -------------------- |
| @Request(), @Req()   |
| @Response(), @Res()* |
| @Next()              |
| @Session()           |

```ts
@Get()
public async getDocsPath(@Res() response : Response, @Req() request: Request){

	const { version : number } = request.query()
	response.set('X-Documentation-Subdomain', 'docs.api')
	
	if(version < 0 | version > 3){
		return response.status(HttpStatus.BAD_REQUEST).json({
			message: 'La versión consultada no existe'
		});
	}
	
	return response.status(HttpStatus.OK).json({
		message: 'OK',
		path: 'https://example.docs.api/v'
	});
}
// Otorga total control sobre el código de estado y demás operaciones.
// Sin embargo obliga a hacer TODO manualmente.
```

> Usado de esta manera, es OBLIGATORIO retornar manualmente siempre la respuesta, de otra forma la operación es invalida, pues como no tiene acceso a los Interceptores de *Nest*, no realiza un *map* y tampoco resuelve los esquemas de las respuestas.

Este permite el mismo resultado que el anterior, sin embargo al no poseer acceso a los objetos nativos de *Nest* tiene que ejecutar acciones repetitivas de forma manual, sin embargo, dicho objeto proporciona un mayor control sobre el *endpoint*.


> Al usar objetos externos, se delega la tarea de gestionar su ciclo de vida enteramente a la función donde se invoca, y confía en su implementación.
> 
> Su uso de reduce a casos donde sea imperiosamente necesario, en instancias contrarias *Nest* recomienda usar solo nativos.

---
## Cómo incluir un Objeto externo en la *pipeline*

Si en cualquier caso, es imperiosamente necesario usar objetos externos, pero poder operar con ellos dentro de la *pipeline* de *Nest*, debe configurarse la opción `{ passthrough : true }` en sus parámetros, esta opción es la que ignora dichos objetos en la *pipeline* y por defecto es `false`.

Funciona de la siguiente manera:

```ts
@Get()
@HttpCode(HttpStatus.OK)
@Headers('X-Documentation-Subdomain', 'docs.api')
public async getDocsPath(@Query('version') name : string, @Res({ passthrough : true}) response : Response){
	if(version < 0 | version > 3){
		// permite sobreescribir el 200 configurado anteriormente
		response.status(HttpStatus.BAD_REQUEST)
		return {
			message: 'La versión consultada no existe'
		}
	}
	
	// Devuelve 200
	return {
		message: 'OK',
		path: 'https://example.docs.api/v'
	}
}
```

Es de hecho, el medio más común para utilizar objetos externos, con esta opción, permite incluir el objeto dentro de la *pipeline*.

> En este caso, al tener acceso a los interceptores, puede sobrescribir la *response* y aún tener acceso a los decoradores u otros interceptores de *Nest*