# Modo 24/7: Echother DM en un VPS

En tu computador, Echother DM solo responde mientras el equipo está encendido. Si lo quieres funcionando siempre, súbelo a un VPS: un servidor Linux pequeño que está prendido todo el día. Es el mismo programa y la misma carpeta; solo cambia dónde corre.

## Qué necesitas

- Un VPS con Ubuntu 24.04. Con el plan más pequeño basta (1 vCPU, 1–2 GB de RAM). Proveedores como Hetzner, DigitalOcean, Vultr o Contabo los tienen desde unos 4–6 USD al mes.
- Una de estas dos opciones para la dirección pública:
  - **Tu dominio** (por ejemplo `dm.tumarca.com`). PocketBase saca el certificado HTTPS solo.
  - **Tailscale Funnel**, igual que en local. No necesitas dominio.

Si usas Claude Code, dale acceso por SSH al VPS y pídele "instala Echother DM en el VPS siguiendo docs/vps.md".

## 1. Sube la carpeta e instala

En el VPS, como root o con sudo:

```bash
apt update && apt install -y git unzip curl
useradd --system --create-home --home-dir /opt/echother-dm echother
git clone <URL-de-tu-repo> /opt/echother-dm/app
cd /opt/echother-dm/app
./scripts/install.sh tu@correo.com "una-clave-larga"
chown -R echother:echother /opt/echother-dm
```

## 2a. Con tu dominio

1. En tu proveedor de dominio, crea un registro **A** de `dm.tumarca.com` apuntando a la IP del VPS.
2. Crea el servicio:

```bash
cat > /etc/systemd/system/echother-dm.service <<'EOF'
[Unit]
Description=Echother DM
After=network-online.target

[Service]
User=echother
WorkingDirectory=/opt/echother-dm/app
ExecStart=/opt/echother-dm/app/scripts/start.sh dm.tumarca.com
Restart=always
AmbientCapabilities=CAP_NET_BIND_SERVICE

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable --now echother-dm
```

PocketBase escucha en los puertos 80 y 443 y saca el certificado HTTPS al primer acceso. Tu dirección pública es `https://dm.tumarca.com`.

## 2b. Con Tailscale Funnel (sin dominio)

```bash
cat > /etc/systemd/system/echother-dm.service <<'EOF'
[Unit]
Description=Echother DM
After=network-online.target

[Service]
User=echother
WorkingDirectory=/opt/echother-dm/app
ExecStart=/opt/echother-dm/app/scripts/start.sh
Restart=always

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable --now echother-dm

curl -fsSL https://tailscale.com/install.sh | sh
tailscale up          # abre el enlace que imprime e inicia sesión
tailscale funnel --bg 8090
tailscale funnel status   # aquí está tu dirección pública
```

## 3. Guarda la dirección y conecta

```bash
sudo -u echother /opt/echother-dm/app/bin/pocketbase edm-url https://<tu-direccion> \
  --dir=/opt/echother-dm/app/pb_data --migrationsDir=/opt/echother-dm/app/pb_migrations \
  --hooksDir=/opt/echother-dm/app/pb_hooks
```

Después sigue [meta.md](meta.md) desde el paso 3. Si ya tenías la app de Meta configurada en tu computador, solo cambia en Meta la URL del webhook y la URL de redireccionamiento de OAuth por las nuevas, y vuelve a conectar Instagram desde el panel del VPS.

## Mantenimiento

- Ver lo que pasa: `journalctl -u echother-dm -f`
- Actualizar: `cd /opt/echother-dm/app && sudo -u echother git pull && systemctl restart echother-dm`
- Copia de seguridad: todo está en `/opt/echother-dm/app/pb_data`. Copia esa carpeta (con el servicio detenido) o usa las copias automáticas del panel de PocketBase en `https://<tu-direccion>/_/` › Settings › Backups.
