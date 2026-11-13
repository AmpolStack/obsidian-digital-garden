---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2026-10-03
updated: 2026-10-03
---

Es un archivo que funciona como un equivalente a un `packages.json`, tiene la finalidad de definir los paquetes que usa el proyecto junto con las versiones de los mismos (opcional), un ejemplo de ellos es el siguiente: 
```txt
asgiref==3.12.1
Django==6.1.1
djangorestframework==3.18.1
sqlparse==0.6.0
tzdata==2026.4
```

Se puede crear de 2 formas:
- **Manual:** Escribiéndolo directamente en el root del proyecto.
- **Generado con `pip`:** El proyecto usa un comando el cual detecta las librerías utilizadas en el proyecto y crea el archivo en la carpeta de ejecución del comando 
```bash
pip freeze > requeriments.txt
```

Y se corre de la siguiente manera:
```bash
pip install -r requeriments.txt
```

