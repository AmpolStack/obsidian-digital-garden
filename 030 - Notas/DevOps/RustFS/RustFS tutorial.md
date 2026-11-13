---
estado: semilla
tags:
- stack/infra
- tipo/concepto
created: 2026-05-02
updated: 2026-05-02
---

---

# Tutorial completo de RustFS (2026)

---
## 1. Docker Compose

Primero, prepara los directorios con el usuario correcto (RustFS corre como UID 10001):

```bash
mkdir -p ./rustfs/data ./rustfs/logs
chown -R 10001:10001 ./rustfs/data ./rustfs/logs
```

```yaml
# docker-compose.yml
services:
  rustfs:
    image: rustfs/rustfs:latest
    container_name: rustfs
    ports:
      - "9000:9000"   # API S3 (tu Spring Boot se conecta aquí)
      - "9001:9001"   # Consola web
    environment:
      RUSTFS_ACCESS_KEY: admin
      RUSTFS_SECRET_KEY: adminpassword123   # mínimo 8 caracteres
      RUSTFS_CONSOLE_ENABLE: "true"
    volumes:
      - ./rustfs/data:/data
      - ./rustfs/logs:/logs
    command: /data
    restart: unless-stopped
```

```bash
docker-compose up -d

# Verifica que arrancó bien
docker logs rustfs
```

Deberías ver:

```
Starting RustFS server...
Console: http://0.0.0.0:9001
API: http://0.0.0.0:9000
```

Entra a **http://localhost:9001** con `admin` / `adminpassword123`.

---

## 2. Instalar el CLI (`rc`)

El CLI de RustFS se llama `rc`. Es equivalente al `mc` de MinIO.

```bash
# macOS / Linux con Homebrew
brew tap rustfs/homebrew-tap
brew install rustfs/tap/rc

# Linux sin Homebrew (descarga el binario)
curl -LO https://github.com/rustfs/cli/releases/latest/download/rustfs-cli-linux-amd64.tar.gz
tar -xzf rustfs-cli-linux-amd64.tar.gz
sudo mv rc /usr/local/bin/rc
chmod +x /usr/local/bin/rc

# Windows con Scoop
scoop bucket add rustfs https://github.com/rustfs/scoop-bucket
scoop install rustfs/rc

# Con Cargo (si tienes Rust instalado)
cargo install rustfs-cli
```

Verifica:

```bash
rc --version
```

---

## 3. Conectar el CLI al servidor (alias)

El primer paso siempre es crear un **alias** — un nombre corto que apunta a tu servidor:

```bash
# Sintaxis: rc alias set <nombre> <url> <access-key> <secret-key>
rc alias set local http://localhost:9000 admin adminpassword123

# Verificar conexión
rc admin info local
```

A partir de aquí, todos los comandos usan `local/` como prefijo del servidor.

---

## 4. Crear buckets

```bash
# Crear bucket
rc mb local/mi-app-images

# Crear bucket con región (opcional, para compatibilidad)
rc mb local/mi-app-images --region us-east-1

# Listar buckets
rc ls local

# Eliminar bucket vacío
rc rb local/mi-app-images

# Eliminar bucket con contenido (forzado)
rc rb local/mi-app-images --force
```

**En la UI:** Buckets → Create Bucket → escribes el nombre → Create.

---

## 5. Crear usuarios y políticas (IAM)

### Crear un usuario

```bash
# Crear usuario
rc admin user add local miusuario mipassword123

# Listar usuarios
rc admin user list local

# Ver info de un usuario
rc admin user info local miusuario

# Deshabilitar / habilitar usuario
rc admin user disable local miusuario
rc admin user enable local miusuario

# Eliminar usuario
rc admin user remove local miusuario
```

### Políticas disponibles por defecto

```bash
# Ver políticas disponibles
rc admin policy list local
```

Las políticas built-in son:

- `readwrite` — leer y escribir en todo
- `readonly` — solo lectura en todo
- `writeonly` — solo escritura en todo
- `diagnostics` — métricas y diagnóstico
- `consoleAdmin` — acceso completo a la consola

### Asignar política a un usuario

```bash
# Dar permisos de lectura/escritura
rc admin policy attach local readwrite --user miusuario

# Dar solo lectura
rc admin policy attach local readonly --user miusuario

# Quitar política
rc admin policy detach local readwrite --user miusuario
```

### Crear una política personalizada (JSON)

Esto es lo más potente — limitas un usuario a un bucket específico:

```bash
# Crear archivo de política
cat > policy-images.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::mi-app-images",
        "arn:aws:s3:::mi-app-images/*"
      ]
    }
  ]
}
EOF

# Crear la política en RustFS
rc admin policy create local policy-images policy-images.json

# Asignar al usuario
rc admin policy attach local policy-images --user miusuario
```

**En la UI:** Identity → Users → Create User → asignas nombre, contraseña y política.

---

## 6. Crear Access Keys para un usuario

Los Access Keys son las credenciales que usas en Spring Boot — no la contraseña del usuario.

```bash
# Crear access key para el usuario actual (root)
rc admin user svcacct add local admin

# Crear access key para un usuario específico
rc admin user svcacct add local miusuario

# Resultado:
# Access Key: ABCDEFGHIJ1234567890
# Secret Key: AbCdEfGhIj1234567890abcdefghij12345678AB
# ← Guarda el secret, no se vuelve a mostrar

# Listar access keys de un usuario
rc admin user svcacct list local miusuario

# Eliminar una access key
rc admin user svcacct remove local ABCDEFGHIJ1234567890
```

**En la UI:** Identity → Service Accounts → Create Service Account.

---

## 7. "Carpetas" por usuario (prefijos)

S3 no tiene carpetas reales, pero puedes simularlas con **prefijos en la key**. La forma profesional es dar a cada usuario acceso solo a su prefijo dentro de un bucket compartido:

```bash
cat > policy-user123.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": ["arn:aws:s3:::mi-app-images"],
      "Condition": {
        "StringLike": {
          "s3:prefix": ["users/user123/*"]
        }
      }
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": ["arn:aws:s3:::mi-app-images/users/user123/*"]
    }
  ]
}
EOF

rc admin policy create local policy-user123 policy-user123.json
rc admin policy attach local policy-user123 --user user123
```

Ahora `user123` solo puede operar en `mi-app-images/users/user123/`. Tus archivos en Spring Boot los subirías con keys como:

```
users/user123/perfil.webp
users/user123/posts/foto1.webp
```

---

## 8. Configurar CORS

Para que tu frontend web pueda acceder directamente a RustFS (cargar imágenes, etc.):

```bash
cat > cors.json << 'EOF'
{
  "CORSRules": [
    {
      "AllowedOrigins": ["http://localhost:3000", "https://tudominio.com"],
      "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
      "AllowedHeaders": ["*"],
      "ExposeHeaders": ["ETag", "Content-Length"],
      "MaxAgeSeconds": 3600
    }
  ]
}
EOF

rc cors set local/mi-app-images cors.json

# Ver la configuración actual
rc cors get local/mi-app-images
```

---

## 9. Hacer un bucket público (para imágenes públicas)

Si tus imágenes son públicas (avatares, fotos de producto, etc.):

```bash
# Política de bucket público (lectura anónima)
cat > public-read.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {"AWS": ["*"]},
      "Action": ["s3:GetObject"],
      "Resource": ["arn:aws:s3:::mi-app-images/*"]
    }
  ]
}
EOF

rc anonymous set public local/mi-app-images

# O solo una "carpeta" pública dentro de un bucket privado:
rc anonymous set public local/mi-app-images/public/
```

Con esto, las imágenes son accesibles directamente con URL:

```
http://localhost:9000/mi-app-images/users/user123/perfil.webp
```

---

## 10. Operaciones con archivos desde CLI

```bash
# Subir un archivo
rc cp ./foto.jpg local/mi-app-images/users/user123/foto.jpg

# Subir una carpeta entera (recursivo)
rc cp ./imagenes/ local/mi-app-images/backup/ --recursive

# Descargar un archivo
rc cp local/mi-app-images/users/user123/foto.jpg ./descargado.jpg

# Listar objetos en un bucket
rc ls local/mi-app-images

# Listar con prefijo (simular carpeta)
rc ls local/mi-app-images/users/user123/

# Eliminar un archivo
rc rm local/mi-app-images/users/user123/foto.jpg

# Eliminar todos los archivos con un prefijo
rc rm local/mi-app-images/users/user123/ --recursive
```

---

## 11. Configuración en Spring Boot

Con todo lo anterior, tu `application-local.yml` queda así:

```yaml
aws:
  endpoint: http://localhost:9000
  region: us-east-1
  access-key: ABCDEFGHIJ1234567890   # el access key del service account
  secret-key: AbCdEfGhIj1234567890abcdefghij12345678AB
  bucket: mi-app-images
```

Y en el bean de S3:

```java
builder
  .endpointOverride(URI.create("http://localhost:9000"))
  .forcePathStyle(true)   // imprescindible para RustFS/MinIO
```

---

## Resumen rápido de comandos

|Tarea|Comando|
|---|---|
|Conectar CLI|`rc alias set local http://localhost:9000 admin pass`|
|Crear bucket|`rc mb local/mi-bucket`|
|Crear usuario|`rc admin user add local usuario pass`|
|Asignar política|`rc admin policy attach local readwrite --user usuario`|
|Crear access key|`rc admin user svcacct add local usuario`|
|Subir archivo|`rc cp archivo.jpg local/bucket/ruta/archivo.jpg`|
|Listar|`rc ls local/bucket/`|
|Configurar CORS|`rc cors set local/bucket cors.json`|
|Bucket público|`rc anonymous set public local/bucket`|