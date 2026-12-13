# Despliegue en Google Cloud (VM e2-micro)

Arquitectura: **una máquina virtual con una sola URL**.

- El back (`node servidor.mjs`) entrega la API en `/api/...` y las pantallas del front ya compiladas (`ruta-academica-front/dist`).
- Caddy se pone delante y da HTTPS.
- SQLite vive en el disco de la máquina, así que encuestas, sesiones y eventos sobreviven a los reinicios.

Por qué una VM y no un contenedor (Cloud Run): la app guarda estado en un archivo SQLite. En Cloud Run el disco se borra cada vez que el servicio se apaga por inactividad. El siguiente paso, si la app crece, sería un contenedor con una base administrada.

**Costo:** la e2-micro es gratis siempre en `us-central1`, `us-east1` o `us-west1`, con 30 GB de disco estándar. La IP pública puede cobrar unos centavos al día, y el crédito de 300 USD de cuenta nueva lo cubre.

---

## 1. Cuenta y presupuesto

1. Entra a <https://console.cloud.google.com>, crea un proyecto (por ejemplo `ruta-academica`) y activa la facturación.
2. Ve a **Facturación → Presupuestos y alertas** y crea un presupuesto de **1 USD** con alertas al 50 % y al 100 %.

## 2. Crear la máquina

En **Compute Engine → Instancias de VM → Crear instancia**:

| Campo | Valor |
|---|---|
| Nombre | `ruta` |
| Región / zona | `us-central1` / `us-central1-a` |
| Tipo de máquina | `e2-micro` (serie E2) |
| Disco de arranque | Ubuntu 24.04 LTS, **disco persistente estándar**, 30 GB |
| Firewall | ✔ Permitir tráfico HTTP · ✔ Permitir tráfico HTTPS |

Después de crearla:
- **Fija la IP:** ve a **Red de VPC → Direcciones IP**, busca la IP externa de `ruta` y elige **Promover a dirección IP estática**. Así no cambia si reinicias la máquina.
- **Arma tu dirección:** cambia los puntos de la IP por guiones y agrega `.sslip.io`. Si la IP es `34.123.45.67`, tu URL es `34-123-45-67.sslip.io`. Ese servicio gratuito apunta cualquier nombre así a esa IP, sin comprar dominio.

## 3. Instalar Node 22 y Caddy

En la lista de instancias, botón **SSH**. Se abre una terminal en el navegador. Ahí corres:

```bash
# Node 22 (node:sqlite necesita 22.5 o superior)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs git caddy
node -v   # debe decir v22.x
```

## 4. Bajar el código y compilar el front

Los dos repos van en la misma carpeta, porque el back busca el front en `../ruta-academica-front/dist`.

```bash
cd ~
git clone -b dev https://github.com/S4V4CH/ruta-academica-back.git
git clone -b dev https://github.com/S4V4CH/ruta-academica-front.git
cd ruta-academica-front && npm ci && npm run build && cd ~
```

Si los repos aún son privados, GitHub pide usuario y contraseña. En la contraseña pega un **token** (GitHub → Settings → Developer settings → Fine-grained tokens, con lectura de los dos repos). El lunes, cuando sean públicos, ya no hace falta.

## 5. Dejar el back encendido (systemd)

Esto crea un servicio que arranca el back al prender la máquina y lo reinicia si se cae. Reemplaza `TU-URL` por tu dirección `xx-xx-xx-xx.sslip.io`.

```bash
sudo tee /etc/systemd/system/ruta.service > /dev/null <<EOF
[Unit]
Description=Ruta académica
After=network.target

[Service]
User=$USER
WorkingDirectory=/home/$USER/ruta-academica-back
Environment=PORT=3000
Environment=ORIGEN=https://TU-URL
ExecStart=/usr/bin/node servidor.mjs
Restart=always

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable --now ruta
systemctl status ruta --no-pager    # debe decir "active (running)" y "front .../dist"
```

La base `ruta.db` se crea sola en la máquina, con los eventos simulados de `datos/`. La de tu computador no se sube.

## 6. HTTPS con Caddy

```bash
echo 'TU-URL {
  reverse_proxy localhost:3000
}' | sudo tee /etc/caddy/Caddyfile
sudo systemctl restart caddy
```

Abre `https://TU-URL`. La primera vez Caddy tarda unos segundos en obtener el certificado.

Si el certificado falla (puedes verlo con `journalctl -u caddy -n 50`), cambia `TU-URL` por `:80` en el Caddyfile, reinicia Caddy y usa `http://IP` mientras tanto.

## 7. Comprobar

1. Abre `https://TU-URL`, entra como estudiante, responde la encuesta y explora un rol en la Ruta.
2. Sal y entra como administrador: la cifra de eventos del tablero debe haber subido.
3. Reinicia la máquina con `sudo reboot`, espera un minuto y vuelve a entrar como el mismo estudiante: la encuesta debe seguir ahí.

## 8. Actualizar después de un push a `dev`

```bash
cd ~/ruta-academica-back && git pull
cd ~/ruta-academica-front && git pull && npm run build
sudo systemctl restart ruta
```

Para ver errores del back: `journalctl -u ruta -n 50`.

## 9. Después de la entrega

Para no pagar la IP:
- **Recomendado:** borra la instancia `ruta` y libera la IP estática en **Red de VPC → Direcciones IP**.
- **Si quieres conservarla:** detén la instancia y libera la IP. Una IP reservada sin usar también cobra.
