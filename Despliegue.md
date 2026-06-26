# Guía de Despliegue: Glouu Workspace (XML Editor & Doc Splitter)

Esta guía detalla los pasos para desplegar la aplicación web estática de alto rendimiento en un servidor Debian en AWS y exponerla utilizando un túnel seguro de Cloudflare hacia `xmleditor.ebillia.dpdns.org`.

## Requisitos Previos en el Servidor Debian

1. **Node.js y npm**: Necesarios para compilar el proyecto.
2. **PM2** o **serve**: Para mantener el servidor estático encendido en background.
3. **Cloudflared**: El daemon de Cloudflare para crear el túnel.

---

## 🚀 Fase 1: Clonar y Compilar (Primera Vez)

**1. Conéctate por SSH a tu servidor AWS:**
```bash
ssh -i /ruta/a/tu/llave.pem admin@IP_DE_AWS
```

**2. Clona el repositorio desde GitHub:**
```bash
git clone https://github.com/tu-usuario/glouu-workspace.git
cd glouu-workspace
```

**3. Instala las dependencias:**
```bash
npm install
```

**4. Construye el proyecto (Genera la PWA optimizada):**
```bash
npm run build
```
*(Esto creará una carpeta `/dist` que contiene todo el frontend pre-renderizado y minificado).*

---

## 🔌 Fase 2: Servir Localmente (Puerto 10243)

Usaremos `serve` y `pm2` para levantar los archivos estáticos en un puerto poco común que no interfiera con otros servicios.

**1. Instala pm2 y serve globalmente (si no los tienes):**
```bash
sudo npm install -g pm2 serve
```

**2. Levanta la aplicación apuntando a la carpeta dist en el puerto 10243:**
```bash
pm2 start "serve -s dist -l 10243" --name "glouu-xml-editor"
```

**3. Guarda la configuración de pm2 para que inicie con el sistema:**
```bash
pm2 save
pm2 startup
```

En este punto, la aplicación está corriendo localmente en tu servidor en `http://localhost:10243`.

---

## 🌐 Fase 3: Túnel de Cloudflare

Vamos a enrutar el tráfico de `xmleditor.ebillia.dpdns.org` directo al puerto local `10243` de forma segura, sin abrir puertos en el firewall de AWS.

**1. Instala cloudflared (si no lo tienes):**
```bash
curl -L --output cloudflared.deb https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb
sudo dpkg -i cloudflared.deb
```

**2. Autentícate en tu cuenta de Cloudflare:**
```bash
cloudflared tunnel login
```
*(Se abrirá un enlace que debes copiar y pegar en tu navegador para autorizar la conexión).*

**3. Crea el túnel:**
```bash
cloudflared tunnel create glouu-xml-editor
```
*(Copia el UUID del túnel que te devolverá este comando).*

**4. Enruta el DNS al túnel:**
```bash
cloudflared tunnel route dns glouu-xml-editor xmleditor.ebillia.dpdns.org
```

**5. Crea el archivo de configuración del túnel:**
```bash
nano ~/.cloudflared/config.yml
```
Añade lo siguiente (reemplaza `TU_UUID` por el UUID real):
```yaml
tunnel: TU_UUID
credentials-file: /home/admin/.cloudflared/TU_UUID.json

ingress:
  - hostname: xmleditor.ebillia.dpdns.org
    service: http://localhost:10243
  - service: http_status:404
```

**6. Instala y arranca el túnel como un servicio de sistema:**
```bash
sudo cloudflared service install
sudo systemctl start cloudflared
sudo systemctl enable cloudflared
```

¡Listo! La aplicación ahora es accesible en `https://xmleditor.ebillia.dpdns.org`.

---

## 🔄 Proceso de Redespliegue (Actualizaciones)

Cuando subas nuevos cambios a GitHub, solo tienes que seguir estos sencillos pasos en tu servidor para actualizar la aplicación en vivo sin cortes (Zero-Downtime):

```bash
cd /ruta/a/glouu-workspace

# 1. Obtener los últimos cambios
git pull origin main

# 2. Instalar nuevas dependencias (por si acaso)
npm install

# 3. Re-compilar la aplicación
npm run build

# 4. (Opcional) Si la aplicación no se actualiza sola mediante 'serve', reinicia el proceso:
pm2 restart glouu-xml-editor
```
*(Al recargar la página, los Service Workers de la PWA detectarán la nueva versión y se actualizarán automáticamente).*
