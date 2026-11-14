---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-10-07
updated: 2026-10-07
---

Vamos con autenticación y permisos en DRF.

## La diferencia entre autenticación y permisos

Son dos cosas distintas que suelen confundirse:

- **Autenticación**: ¿quién eres? Determina si `request.user` es un usuario real o `AnonymousUser`, y si `request.auth` tiene un token/credencial.
- **Permisos**: ¿puedes hacer esto? Determina si el request autenticado (o anónimo) tiene permitido ejecutar la acción.

DRF los evalúa en ese orden. Si la autenticación falla, `request.user` es `AnonymousUser`. Si los permisos fallan, DRF responde 401 (si no autenticado) o 403 (si autenticado sin permiso).

## Configuración global

En `settings.py`:

```python
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
}
```

Estos son los defaults. Cada vista puede sobreescribirlos con `authentication_classes` y `permission_classes`.

## Autenticación

DRF trae varios backends de autenticación. Los principales:

### `SessionAuthentication`

Usa la sesión de Django (cookies). Es el default cuando usas el Browsable API o una app web con login por formulario.

```python
class MiVista(APIView):
    authentication_classes = [SessionAuthentication]
```

Funciona con la cookie `sessionid`. Requiere que el usuario esté logueado en Django. **Importante**: con SessionAuthentication, DRF **exige CSRF** para métodos unsafe (POST, PUT, PATCH, DELETE). Es la protección estándar de Django contra CSRF.

### `BasicAuthentication`

Usuario y contraseña en el header `Authorization: Basic base64(user:pass)`.

```python
authentication_classes = [BasicAuthentication]
```

Útil para pruebas, no recomendado en producción sin HTTPS.

### `TokenAuthentication`

Autenticación por token estático. El cliente envía `Authorization: Token abc123...`.

Requiere añadir `rest_framework.authtoken` a `INSTALLED_APPS`:

```python
INSTALLED_APPS = [
    ...
    "rest_framework",
    "rest_framework.authtoken",
]
```

Y migrar:

```bash
python manage.py migrate
```

Configuración:

```python
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.TokenAuthentication",
    ],
}
```

Crear token para un usuario:

```python
from rest_framework.authtoken.models import Token

token, created = Token.objects.get_or_create(user=request.user)
```

O con una vista:

```python
from rest_framework.authtoken.views import ObtainAuthToken

path("api-token-auth/", ObtainAuthToken.as_view()),
```

POST a esa URL con `username` y `password` devuelve `{"token": "..."}`.

En cada request, el cliente envía `Authorization: Token abc123...` y DRF resuelve `request.user`.

**Ventajas**: simple, stateless, no requiere sesión. **Desventajas**: un token por usuario, sin expiración por defecto, revocación manual. Para algo más robusto, JWT.

### `JWTAuthentication`

No viene incluida en DRF. Se usa `djangorestframework-simplejwt`:

```bash
pip install djangorestframework-simplejwt
```

Configuración:

```python
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
}
```

URLs:

```python
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

path("api/token/", TokenObtainPairView.as_view()),
path("api/token/refresh/", TokenRefreshView.as_view()),
```

POST a `/api/token/` con `username` y `password` devuelve `{"access": "...", "refresh": "..."}`.

El cliente envía `Authorization: Bearer <access_token>`.

**Ventajas**: stateless, tokens con expiración, refresh tokens, claims personalizables. **Desventajas**: más complejo, no revocable sin blacklist.

### `authentication_classes` vacío

```python
class LoginView(APIView):
    authentication_classes = []
    permission_classes = []
```

Sin autenticación. Útil para endpoints públicos (login, registro, healthcheck).

### Autenticación múltiple

Puedes combinar backends:

```python
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
        "rest_framework.authentication.TokenAuthentication",
    ],
}
```

DRF prueba cada uno en orden. Si uno autentica, para. Si ninguno, `AnonymousUser`.

## Permisos

Los permisos se evalúan después de la autenticación. DRF trae varios built-in:

| Permiso | Qué permite |
|---|---|
| `AllowAny` | Todo el mundo |
| `IsAuthenticated` | Solo autenticados |
| `IsAdminUser` | Solo `is_staff=True` |
| `IsAuthenticatedOrReadOnly` | Autenticados para escribir, cualquiera para leer |
| `DjangoModelPermissions` | Basado en permisos del modelo (`add`, `change`, `delete`) |
| `DjangoModelPermissionsOrAnonReadOnly` | Igual pero lectura anónima |
| `DjangoObjectPermissions` | Permisos por objeto (requiere backend custom) |

### Uso

```python
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny

class MiVista(APIView):
    permission_classes = [IsAuthenticated, IsAdminUser]   # AND entre ellos

    def get(self, request):
        ...
```

Si pasas varios, se evalúan con **AND**: todos deben pasar.

### `IsAuthenticatedOrReadOnly`

Muy común para recursos públicos de lectura:

```python
class ArticuloViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticatedOrReadOnly]
```

- `GET`, `HEAD`, `OPTIONS`: permitidos para cualquiera.
- `POST`, `PUT`, `PATCH`, `DELETE`: solo autenticados.

### `DjangoModelPermissions`

Usa los permisos de Django (`add`, `change`, `delete`, `view`) del modelo asociado al queryset:

```python
from rest_framework.permissions import DjangoModelPermissions

class ArticuloViewSet(viewsets.ModelViewSet):
    permission_classes = [DjangoModelPermissions]
```

- `POST` requiere `blog.add_articulo`.
- `PUT`/`PATCH` requiere `blog.change_articulo`.
- `DELETE` requiere `blog.delete_articulo`.
- `GET` requiere `blog.view_articulo` (si `DjangoModelPermissions` incluye view; por defecto solo add/change/delete).

Es lo que usa el admin internamente.

## Permisos custom

Un permiso es una clase con métodos `has_permission` y/o `has_object_permission`.

```python
from rest_framework.permissions import BasePermission

class EsAutorOReadOnly(BasePermission):
    def has_permission(self, request, view):
        # Se evalúa antes de la vista, sin objeto
        return True

    def has_object_permission(self, request, view, obj):
        # Se evalúa al acceder a un objeto concreto
        if request.method in ("GET", "HEAD", "OPTIONS"):
            return True
        return obj.autor == request.user
```

Uso:

```python
class ArticuloViewSet(viewsets.ModelViewSet):
    permission_classes = [EsAutorOReadOnly]
```

- **`has_permission`**: se llama antes de ejecutar la vista. No tiene objeto. Útil para verificar autenticación, roles, o permisos a nivel de recurso.
- **`has_object_permission`**: se llama cuando la vista accede a un objeto concreto (`get_object`). Tiene el objeto. Útil para verificar que el usuario es dueño del objeto.

`has_object_permission` solo se ejecuta si `has_permission` pasa.

### Permisos combinados

```python
class EsAutorOAdmin(BasePermission):
    def has_object_permission(self, request, view, obj):
        return obj.autor == request.user or request.user.is_staff
```

### Permisos por acción en ViewSet

Puedes variar permisos según la acción:

```python
class ArticuloViewSet(viewsets.ModelViewSet):
    def get_permissions(self):
        if self.action == "list":
            return [AllowAny()]
        if self.action == "create":
            return [IsAuthenticated()]
        if self.action == "destroy":
            return [IsAdminUser()]
        return [IsAuthenticatedOrReadOnly()]
```

O con `@action`:

```python
@action(detail=True, methods=["post"], permission_classes=[IsAdminUser])
def publicar(self, request, pk=None):
    ...
```

## `request.user` y `request.auth`

En la vista:

- `request.user`: instancia de `User` o `AnonymousUser`.
- `request.auth`: el token (TokenAuthentication), la sesión (SessionAuthentication), o `None`.
- `request.user.is_authenticated`: atributo booleano.
- `request.user.is_staff`, `is_superuser`: roles.

## Endpoints de auth típicos

Un setup común:

```python
# urls.py
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from django.urls import path

urlpatterns = [
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
]
```

Y un endpoint de registro:

```python
class RegistroView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegistroSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({"id": user.id, "username": user.username}, status=201)
        return Response(serializer.errors, status=400)
```

## Seguridad en producción

- **HTTPS obligatorio**. Tokens, JWT, cookies viajan en headers; sin HTTPS son interceptables.
- **`SECURE_SSL_REDIRECT = True`**, **`SESSION_COOKIE_SECURE = True`**, **`CSRF_COOKIE_SECURE = True`**.
- **`ALLOWED_HOSTS`** configurado.
- **Tokens con expiración** (JWT por defecto; TokenAuthentication requiere rotación manual).
- **Refresh tokens** con rotación y blacklist.
- **CORS** configurado si el frontend está en otro dominio (`django-cors-headers`).
- **Rate limiting** (throttling) para endpoints de auth.

## Resumen

- **Autenticación**: quién eres. **Permisos**: qué puedes hacer. Se evalúan en ese orden.
- Backends de auth: `SessionAuthentication`, `BasicAuthentication`, `TokenAuthentication`, `JWTAuthentication` (simplejwt).
- Permisos built-in: `AllowAny`, `IsAuthenticated`, `IsAdminUser`, `IsAuthenticatedOrReadOnly`, `DjangoModelPermissions`.
- Permisos custom: clase con `has_permission` y/o `has_object_permission`.
- `has_permission` sin objeto; `has_object_permission` con objeto (se ejecuta al hacer `get_object`).
- Permisos por acción con `get_permissions()` o `@action(permission_classes=[...])`.
- Para APIs modernas: JWT con simplejwt es el estándar. TokenAuthentication para casos simples.
- En producción: HTTPS obligatorio, tokens con expiración, CORS configurado, rate limiting.

## Siguiente bloque

**Paginación, filtros y throttling**. Cómo paginar resultados, filtrar por query params, buscar, ordenar, y limitar peticiones.

¿Seguimos?