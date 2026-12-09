# Despliegue Estático en GitHub Pages (`europa.fenix.ninja`)

## 1. Configuración del Repositorio (`fenixninja`)
1. Crea el repositorio en tu cuenta de GitHub `fenixninja` (por ejemplo `fenixninja/europa-fenix-ninja`).
2. Inicializa Git y sube el contenido de `/home/fenix/Documentos/europa-fenix-ninja`:
   ```bash
   cd /home/fenix/Documentos/europa-fenix-ninja
   git init -b main
   git add .
   git commit -m "feat: initial release europa.fenix.ninja (verified by kernel-engine)"
   git remote add origin git@github.com:fenixninja/europa-fenix-ninja.git
   git push -u origin main
   ```
3. En GitHub → **Settings → Pages**:
   - **Source:** selecciona **GitHub Actions** (el workflow `.github/workflows/deploy.yml` ya está incluido).
   - **Custom domain:** `europa.fenix.ninja` (coincide con `public/CNAME`).
   - Activa **Enforce HTTPS** en cuanto el DNS propague.

## 2. Configuración DNS para `europa.fenix.ninja`
En el proveedor DNS donde gestionas `fenix.ninja`, crea el registro:

| Tipo | Nombre / Host | Valor / Destino | TTL |
| :--- | :--- | :--- | :--- |
| `CNAME` | `europa` | `fenixninja.github.io` | Automático / 300 |

## 3. Verificación Local antes de cada Push
Antes de subir cambios, ejecuta el motor determinista del Kernel:
```bash
python3 kernel/engine.py verify-all
```
Solo cuando todos los requisitos $r \in R$ devuelvan `ok`, el build estático `dist/` está certificado para producción.
