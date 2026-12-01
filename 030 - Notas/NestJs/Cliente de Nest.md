---
status: seed
tags: [type/concept]
created: 2026-11-25
updated: 2026-11-25
banner: https://miro.medium.com/v2/resize:fit:4800/format:webp/0*mxX7vfPgKke5d3fV.png
author: Heyther
banner_position: 34
---

- [[#1. Comandos principales|1. Comandos principales]]
- [[#2. `nest new` — Crear un proyecto|2. `nest new` — Crear un proyecto]]
- [[#3. `nest generate` — Generar componentes|3. `nest generate` — Generar componentes]]
	- [[#3. `nest generate` — Generar componentes#3.1. `nest g module <nombre>`|3.1. `nest g module <nombre>`]]
	- [[#3. `nest generate` — Generar componentes#3.2. `nest g controller <nombre>`|3.2. `nest g controller <nombre>`]]
	- [[#3. `nest generate` — Generar componentes#3.3. `nest g service <nombre>`|3.3. `nest g service <nombre>`]]
	- [[#3. `nest generate` — Generar componentes#3.4. `nest g resource <nombre>` (CRUD completo)|3.4. `nest g resource <nombre>` (CRUD completo)]]
- [[#4. Opciones útiles de `nest generate`|4. Opciones útiles de `nest generate`]]
- [[#5. Notas finales|5. Notas finales]]

En [[NestJs]], el Nest CLI es la herramienta de línea de comandos oficial para inicializar, desarrollar y mantener aplicaciones NestJS. Instalación global recomendada:

```bash
npm install -g @nestjs/cli
```

> Alternativa sin instalación global: `npx @nestjs/cli@latest <comando>`.  
> Para ver todos los comandos disponibles: `nest --help`.  
> Para ayuda detallada de un comando: `nest <comando> --help`.

## 1. Comandos principales

| Comando                              | Alias    | Función                                                                    |
| :----------------------------------- | :------- | :------------------------------------------------------------------------- |
| `nest new <nombre>`                  | `nest n` | Crea e inicializa un proyecto Nest estándar.                               |
| `nest generate <schematic> <nombre>` | `nest g` | Genera o modifica archivos según un esquema (schematic).                   |
| `nest build [proyecto]`              | —        | Compila la aplicación o el workspace en la carpeta de salida.              |
| `nest start [proyecto]`              | —        | Compila y ejecuta la aplicación (o el proyecto por defecto del workspace). |
| `nest add <librería>`                | —        | Importa una librería empaquetada como `nest` library.                      |
| `nest info`                          | `nest i` | Muestra información del sistema y de las versiones de Nest instaladas.     |

## 2. `nest new` — Crear un proyecto

```bash
nest new mi-proyecto
# o con alias
nest n mi-proyecto
```

El comando crea una carpeta con el nombre indicado y la pobla con la estructura base: `src/` (código fuente), `test/` (pruebas e2e), archivos de configuración (`tsconfig.json`, `nest-cli.json`, `package.json`) y los componentes por defecto (`app.module.ts`, `app.controller.ts`, `app.service.ts`, `main.ts`).

**Opciones útiles:**

| Opción | Alias | Efecto |
| :--- | :--- | :--- |
| `--dry-run` | `-d` | Reporta los cambios sin escribir en el sistema de archivos. |
| `--skip-git` | `-g` | No inicializa repositorio Git. |
| `--skip-install` | `-s` | No instala dependencias. |
| `--package-manager <npm\|yarn\|pnpm>` | `-p` | Especifica el gestor de paquetes. |
| `--language <TS\|JS>` | `-l` | Especifica el lenguaje. |
| `--strict` | — | Activa flags estrictos de TypeScript (`strictNullChecks`, `noImplicitAny`, etc.). |
| `--minimal` | — | Genera un proyecto de un solo archivo, ampliable después. |

## 3. `nest generate` — Generar componentes

```bash
nest generate <schematic> <nombre> [opciones]
# o con alias
nest g <schematic> <nombre> [opciones]
```

Los esquemas más usados son:

| Schematic     | Alias | Qué genera                                                                   |
| :------------ | :---- | :--------------------------------------------------------------------------- |
| `module`      | `mo`  | Módulo (`*.module.ts`) y lo registra en el módulo padre.                     |
| `controller`  | `co`  | Controlador (`*.controller.ts`) y lo declara en el módulo correspondiente.   |
| `service`     | `s`   | Servicio (`*.service.ts`) y lo añade a `providers` del módulo.               |
| `resource`    | `res` | Recurso CRUD completo: módulo, controlador, servicio, DTOs, entidad y specs. |
| `guard`       | `gu`  | Guard (`*.guard.ts`).                                                        |
| `interceptor` | `in`  | Interceptor (`*.interceptor.ts`).                                            |
| `pipe`        | `pi`  | Pipe (`*.pipe.ts`).                                                          |
| `filter`      | `f`   | Filter de excepciones (`*.filter.ts`).                                       |
| `middleware`  | `mi`  | Middleware (`*.middleware.ts`).                                              |
| `class`       | `cl`  | Clase simple (`*.ts`).                                                       |
| `interface`   | —     | Interfaz (`*.interface.ts`).                                                 |

### 3.1. `nest g module <nombre>`

```bash
nest g module users
# o
nest g mo users
```

**Archivo generado:** `src/users/users.module.ts`

```typescript
import { Module } from '@nestjs/common';

@Module({})
export class UsersModule {}
```

Además, el CLI **importa automáticamente** `UsersModule` en `AppModule` (o en el módulo padre correspondiente) y lo añade al array `imports`.

### 3.2. `nest g controller <nombre>`

```bash
nest g controller users
# o
nest g co users
```

**Archivo generado:** `src/users/users.controller.ts`

```typescript
import { Controller } from '@nestjs/common';

@Controller('users')
export class UsersController {}
```

El controlador se declara en `controllers` del `UsersModule`. La ruta base (`'users'`) se deriva del nombre del archivo.

### 3.3. `nest g service <nombre>`

```bash
nest g service users
# o
nest g s users
```

**Archivo generado:** `src/users/users.service.ts`

```typescript
import { Injectable } from '@nestjs/common';

@Injectable()
export class UsersService {}
```

El servicio se añade a `providers` del `UsersModule`.

### 3.4. `nest g resource <nombre>` (CRUD completo)

```bash
nest g resource users
# o
nest g res users
```

El comando es **interactivo**: pregunta el nombre del recurso, la capa de transporte (REST API, GraphQL, Microservicio, WebSocket) y si se generan los *entry points* CRUD.

Para una **REST API**, genera:

| Archivo | Contenido |
| :--- | :--- |
| `users.module.ts` | Módulo del recurso. |
| `users.controller.ts` | Controlador con métodos CRUD (`create`, `findAll`, `findOne`, `update`, `remove`). |
| `users.service.ts` | Servicio con métodos placeholder para la lógica. |
| `dto/create-user.dto.ts` | DTO de creación. |
| `dto/update-user.dto.ts` | DTO de actualización (usualmente extiende `PartialType(CreateUserDto)`). |
| `entities/user.entity.ts` | Entidad de ejemplo. |
| `*.spec.ts` | Archivos de prueba. |

**Controlador generado (REST):**

```typescript
import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(+id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(+id);
  }
}
```

**Servicio generado:**

```typescript
import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  create(createUserDto: CreateUserDto) {
    return 'This action adds a new user';
  }

  findAll() {
    return `This action returns all users`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
```

> `nest g resource` **no está atado a ningún ORM**: la entidad y los DTOs son plantillas genéricas que debes adaptar a tu capa de persistencia (TypeORM, Prisma, etc.).

## 4. Opciones útiles de `nest generate`

| Opción | Alias | Efecto |
| :--- | :--- | :--- |
| `--dry-run` | `-d` | Reporta los cambios sin modificar el sistema de archivos. |
| `--no-spec` | — | Omite la generación de archivos `.spec.ts`. |
| `--flat` | — | No crea carpeta para el elemento (el archivo queda en la ruta actual). |
| `--project <nombre>` | `-p` | Especifica el proyecto del workspace al que se añade el elemento. |

**Ejemplo combinado:**

```bash
nest g service users --no-spec
nest g controller users --flat
```

## 5. Notas finales

- El CLI **modifica los módulos automáticamente** al generar controladores y servicios: los añade a `controllers` o `providers` según corresponda. No hace falta registrarlos a mano.
- `nest g resource` es el atajo más rentable para un CRUD completo; para componentes aislados, usa `module`, `controller` y `service` por separado.
- El comando `nest build` y `nest start` son los equivalentes a `npm run build` y `npm run start:dev` del `package.json` generado por `nest new`; el CLI los expone como primera clase para integración con monorepos.