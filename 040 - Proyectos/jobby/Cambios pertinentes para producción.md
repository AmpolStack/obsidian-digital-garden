---
status: seed
tags:
  - type/project
created: 2026-06-09
updated: 2026-06-23
---

Para con el proyecto se listan los siguientes cambios necesarios para exponer en producción:

### **Migrar los offsets de *Debezium* a *Redis**
- [ ] Completado

Se refiere con *offsets* a la posición actual que tiene [[Debezium]] sobre los logs de las distintas fuentes, ello con la razón de evitar hacer relecturas de cambios ya realizados.

Esto se logra para la producción local y en maquinas virtuales haciendo uso del siguiente *volume* en `docker`
```yml
volumes:
	- ./debezium/data:/debezium/data
```

Sin embargo si se quiere evitar el uso de maquinas virtuales en conjunto con `docker` se plantea realizar un *deployment* agnóstico el cual como consecuencia no dependa de los datos almacenados por la maquina.
Es por ello que es necesario almacenar los *offsets* en una base de datos de poco almacenaje y alta respuesta, se escoge [[Redis]] como la herramienta ideal para dicha implementación, y esto se logra montando o reutilizando un servidor y relacionarlo en el archivo  `debezium/conf/application.properties` con los siguiente campos:   
```properties
# debezium/conf/application.properties debezium.source.offset.storage=io.debezium.storage.redis.offset.RedisOffsetBackingStore debezium.source.offset.storage.redis.address=redis:6379
```
Y posterior a ello eliminar el *volume* de `./debezium/data`

### Hacer que RustFS o AWS cree el  `bucket`  de forma automática y no manual
Actualmente el `bucket` se crea de forma manual, se podría implementar lógica para crearlo desde **docker** de forma manual, o desde el mismo código.