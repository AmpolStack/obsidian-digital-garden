---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-10-05
updated: 2026-11-13
---

A diferencia de en [[django]], [[DRF]] tiene unas diferencias puntuales respecto a su [[Django/DRF/Lifecycle|Lifecycle]], se definen a continuación:
## El lifecycle en DRF

En Django clásico, el pipeline era: middleware → URL resolver → vista (`View.dispatch`) → método `get`/`post` → `HttpResponse`.

En DRF, el pipeline es: middleware → URL resolver → vista (`APIView.dispatch`) → **capa de DRF** → método `get`/`post` → `Response`.

Esa capa intermedia de DRF hace varias cosas antes de llegar a tu método[](https://cloud.tencent.com.cn/developer/article/1465976?from=15425&frompage=seopage)[](https://www.django-rest-framework.org/api-guide/views/):

1. **Envuelve el `HttpRequest` de Django** en un `Request` de DRF. Tu vista ya no recibe un `HttpRequest`, recibe un `Request` que tiene `request.data` (body parseado, sea JSON, form, XML, etc.) y `request.query_params`[](https://cloud.tencent.com.cn/developer/information/%E5%A6%82%E4%BD%95%E5%B0%86%E5%B8%A6%E6%9C%89%E6%95%B0%E6%8D%AE%E7%9A%84Django%20HttpRequest%E5%AF%B9%E8%B1%A1%E8%BD%AC%E6%8D%A2%E4%B8%BADjango%20Rest%20Framework%E8%AF%B7%E6%B1%82%E5%AF%B9%E8%B1%A1%EF%BC%9F#1)[](https://stackoverflow.com/feeds/question/36616309#1).
2. **Autentica** el request (sesión, token, JWT, según configures).
3. **Verifica permisos** (`IsAuthenticated`, `IsAdminUser`, custom).
4. **Verifica throttling** (rate limiting).
5. **Negocia el contenido**: mira el header `Accept` y decide si devolver JSON, HTML (browsable API), XML, etc.
6. Llama a tu método `get`, `post`, `put`, etc.
7. **Envuelve tu `Response`** en un `HttpResponse` con el renderer adecuado.

La diferencia clave con Django clásico: en DRF, `request` no es `HttpRequest`, es `Request`. Y `Response` no es `HttpResponse`, es `Response`. DRF los traduce en la capa de entrada/salida[](https://cloud.tencent.com.cn/developer/information/%E5%A6%82%E4%BD%95%E5%B0%86%E5%B8%A6%E6%9C%89%E6%95%B0%E6%8D%AE%E7%9A%84Django%20HttpRequest%E5%AF%B9%E8%B1%A1%E8%BD%AC%E6%8D%A2%E4%B8%BADjango%20Rest%20Framework%E8%AF%B7%E6%B1%82%E5%AF%B9%E8%B1%A1%EF%BC%9F#1)[](https://www.django-rest-framework.org/api-guide/views/).