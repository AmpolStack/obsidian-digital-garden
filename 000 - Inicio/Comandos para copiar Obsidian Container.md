---
status: seed
tags:
  - type/reference
  - digital-garden
created: 2026-11-30
updated: 2026-11-30
---

# Comandos para copiar Obsidian Container desde GitHub

Referencia rápida para clonar o extraer partes de este vault desde GitHub, preservando el historial de Git cuando se necesite.

- **Repo**: `https://github.com/AmpolStack/obsidian-digital-garden.git`
- **Rama principal**: `master`

> Requisitos: Git instalado. En PowerShell, ejecuta los comandos línea por línea. Para sparse checkout, usa una versión moderna de Git.

## 1) Copiar SOLO la configuración de Obsidian (sin contenido/notas)

Usa sparse checkout para traer principalmente `.obsidian/` y archivos base, sin descargar el contenido completo del vault.

```powershell
git clone --filter=blob:none --no-checkout https://github.com/AmpolStack/obsidian-digital-garden.git obsidian-config
cd obsidian-config

git sparse-checkout init --no-cone
git sparse-checkout set /.obsidian /.gitignore /README.md
git checkout master
```

Verificación:

```powershell
git sparse-checkout list
Get-ChildItem -Name
```

Notas:

- Esto conserva la carpeta `.git`, así que puedes hacer `git pull`, commits y demás operaciones normales.
- Si quieres incluir también las convenciones/meta del vault, agrega rutas: `git sparse-checkout add "/000 - Inicio"`.
- `_private/`, `workspace.json`, `workspace-mobile.json` y `obsidian-git/data.json` están ignorados por diseño; no se esperan desde GitHub.

## 2) Copiar una carpeta, subcarpeta o varias carpetas

### Opción A — Nuevo clone con sparse checkout (recomendado)

```powershell
git clone --filter=blob:none --no-checkout https://github.com/AmpolStack/obsidian-digital-garden.git obsidian-parcial
cd obsidian-parcial

git sparse-checkout init --no-cone

# Ejemplo: una carpeta
git sparse-checkout set "/040 - Proyectos/jobby"

# Ejemplo: una subcarpeta
# git sparse-checkout set "/040 - Proyectos/jobby/docs"

# Ejemplo: varias carpetas/subcarpetas
# git sparse-checkout set "/000 - Inicio" "/030 - Notas/HTTP" "/040 - Proyectos/jobby/docs"

git checkout master
```

Agregar más rutas después:

```powershell
git sparse-checkout add "/070 - Media"
git checkout master
```

### Opción B — Traer rutas puntuales a un clone ya existente

Usa esto cuando ya tienes el repo y solo quieres actualizar/traer paths específicos desde el remoto.

```powershell
git fetch origin

# Una carpeta
git checkout origin/master -- "040 - Proyectos/jobby"

# Varias rutas
git checkout origin/master -- "040 - Proyectos/jobby/docs" "030 - Notas/HTTP"
```

> Cuidado: `git checkout origin/master -- <ruta>` sobreescribe esos paths en tu working tree con la versión del remoto.

### Opción C — Exportar solo archivos, sin historial Git

```powershell
git clone --depth 1 https://github.com/AmpolStack/obsidian-digital-garden.git temp-vault
robocopy "temp-vault\040 - Proyectos\jobby" ".\jobby" /E
Remove-Item -Recurse -Force temp-vault
```

Útil para copiar contenido puntual, pero **no** conserva historial Git.

## 3) Preservar el historial del repo

Para conservar historial y poder seguir haciendo commits/push/pull normalmente:

- **No uses** exportaciones sin `.git` si necesitas historial.
- Prefiere `git clone` normal o `git clone --filter=blob:none --no-checkout` + sparse checkout.
- Evita reescribir historial (`git filter-repo`, `git rebase` interactivo sobre commits publicados, `git push --force`) salvo necesidad real.
- Para quitar archivos que ya estaban rastreados pero no deberían estar en GitHub, usa `git rm --cached <ruta>`: los quita del índice/GitHub en el próximo commit, pero **conserva el archivo local** y **no reescribe el historial**.

Ejemplo seguro (preserva historial):

```powershell
# Ignorar localmente en .gitignore y des-rastrear sin borrar del disco
git rm -r --cached .dashboard-backup
git add .gitignore
git commit -m "chore: stop tracking local dashboard backups"
git push origin master
```

## 4) Comprobaciones útiles

```powershell
git remote -v
git branch --show-current
git status --short
git sparse-checkout list   # si aplica
git log --oneline --max-count=10
```
