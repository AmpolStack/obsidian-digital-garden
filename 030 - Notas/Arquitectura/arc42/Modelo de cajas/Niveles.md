---
status: evergreen
tags: [type/reference, type/architecture]
created: 2026-11-15
updated: 2026-11-15
banner: https://i.pinimg.com/1200x/9e/94/78/9e94780eb24b85222fdc2d2ac4998890.jpg
---
### Niveles

#### Relación con **C4**
El [[modelo C4]] tiene un manejo sobre la jerarquía basado en 4 niveles fundamentales, de los cuales son:
1. **C1:** Diagrama de contexto.
2. **C2:** Diagrama de contenedores.
3. **C3:** Diagrama de componentes.
4. **C4:** Diagrama de Código

Estos los recomienda de forma estática, y no permite ir más hacia adentro o especificar de más, si un sistema requiere de ser más específico tiene que recurrir a otros estándares o directamente ignorar el estándar.

#### Propuesta de ***[[arc42]]***
Bajo esa premisa el modelo propuesto por [[arc42]] difiere en esa apreciación, y plantea no limitar el número de niveles posibles en el ejercicio documental de un sistema, de esta forma, la jerarquía no la define un número cerrado de diagramas *(C1,C2,C3,C4)*, si no que la define el **nivel de profundidad** mediante la iteración de [[Cajas negras]] y [[Cajas Blancas]].

#### Ejemplo
##### Nivel 0 (Scope & Context)
![[Pasted image 20261115155524.png]]

> Este es el equivalente a ***C1***, un diagrama de contexto básico, en el se identifica a *System X* como caja negra, dentro del diagrama general, el cual es una caja blanca.

##### Nivel 1
![[Pasted image 20261115155627.png]]

> Al abrir el *System X*, este se convierte en una caja blanca, la cual refleja el contenido de su interior, y la relación interna de ellos, y con el exterior. Es un equivalente al nivel C2.
> Dentro de el se identifican a **A** y **B** como [[Cajas negras]].

##### Nivel 2
![[Pasted image 20261115155837.png]]

> Ahora, en este nivel se indaga más en la relación del las nuevas [[Cajas Blancas]] como son **A** y **B**, nuevamente sus componentes internos y la relación entre ellos, es un equivalente a C3.
> Se identifican a **A1, A2, A3** y **B1, B2** como [[Cajas negras]], sobre las cuales se puede seguir iterando.

##### Nivel *(n)*
![[Pasted image 20261115160058.png|280]]

> Tal y como se dijo, esta forma de exponer los diagramas no presenta un límite como tal, el límite realmente lo definen los arquitectos del sistema, y el mismo sistema al momento que se determina que ir más profundo no es relevante o no aporta a la documentación del sistema, se puede ir tan profundo como se desee bajo este modelo.
