# AGENTS.md

Instrucciones para agentes de IA y personas que trabajen en este repositorio.
Leerlas antes de editar código, infraestructura o workflows.

## Reglas generales

- No hacer `commit`, `push`, `terraform apply`, `destroy` ni despliegues salvo que el usuario lo pida explícitamente.
- Nunca imprimir ni copiar secretos: `.env`, `*.tfvars`, `secrets.auto.tfvars`, `infra/backend.hcl`, claves Stripe, JWT, SMTP, contraseñas de BD o tokens. Usar siempre los archivos `*.example` como plantilla.
- Preferir editar archivos existentes; crear archivos nuevos solo cuando sea necesario.
- Mantener el estilo existente de cada módulo. No añadir comentarios redundantes.
- Después de cualquier cambio, ejecutar las comprobaciones del área tocada: build/tests de Java o Angular, y `terraform fmt` / `validate` / `plan` si se toca Terraform.
- Las operaciones destructivas requieren confirmación explícita. En `destroy`, revisar siempre el plan antes de aplicarlo y nunca ejecutar `-auto-approve` sin autorización.
- Si un comando se interrumpe y deja un lock de Terraform, liberarlo solo con `terraform force-unlock <ID>` después de confirmar que no hay otro proceso activo.

## Estructura del monorepo

- `web/`: frontend Angular 22 (standalone components, signals, Tailwind CSS 4, RxJS), npm 11, Vitest, Prettier. Salida de build: `web/dist/web/browser`.
- `services/`: seis microservicios Spring Boot 3.3.3 / Java 21 / Maven, sin pom agregador:
  - `discovery`, `gateway`, `auth`, `catalog`, `orders`, `notifications`.
  - Paquete base: `com.nexo.ecommerce.<servicio>`.
  - Capas habituales: `domain`, `application`, `infrastructure`, `presentation`.
  - DTOs de entrada/salida como `record`.
  - Persistencia JPA con Flyway y `ddl-auto: validate`; los cambios de esquema van en migraciones, no en `ddl-auto: update`.
- `infra/`: Terraform raíz para Azure.
- `infra/bootstrap/`: Terraform separado que crea el resource group y storage del estado remoto.
- `.github/workflows/`: CI de Java y CD a ACR. El CD reutilizable espera los secrets `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET` y `AZURE_REGISTRY_NAME`; no asumir que están configurados.
- `docker-compose.yml` y `docker/`: entorno local.
- `docs/openapi/` y `docs/uml/`: contratos y diagramas.
- `README.md`: guía local heredada (menciona AWS/S3/CloudFront). Para Azure y Terraform, priorizar este archivo y `infra/`.

## Comandos útiles

### Entorno local

Desde la raíz:

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f orders notifications
```

URLs locales:

| Servicio | URL |
| --- | --- |
| Frontend Angular | http://localhost:4200 |
| Gateway | http://localhost:8082 |
| Discovery | http://localhost:8761 |
| RabbitMQ Management | http://localhost:15672 |

### Frontend

```bash
cd web
npm install
npm start
npm run build
npm test -- --watch=false
```

No hay scripts `lint` ni `typecheck`; `npm run build` hace la comprobación de tipos. Prettier está configurado en `web/.prettierrc` (`printWidth: 100`, `singleQuote: true`, parser Angular para HTML).

La URL de la API se hornea en el build desde `web/src/environments/environment.ts`. Angular no puede leer variables del servidor después de compilar.

### Microservicios Java

Para cada servicio modificado:

```bash
cd services/<servicio>
mvn test
```

Algunos tests usan Testcontainers; Docker debe estar disponible.

### Terraform

Orden para levantar desde cero:

```bash
cd infra/bootstrap
terraform init
terraform fmt
terraform validate
terraform plan -out=tfplan
terraform apply tfplan
# Copiar el output backend_config a infra/backend.hcl y los valores a secrets.auto.tfvars desde su .example
cd ../infra
terraform init -backend-config=backend.hcl
terraform fmt
terraform validate
terraform plan -out=tfplan
terraform apply tfplan
```

Orden para destruir todo:

```bash
cd infra
terraform init -backend-config=backend.hcl
terraform plan -destroy -out=destroy.tfplan
terraform show destroy.tfplan
terraform apply destroy.tfplan

cd bootstrap
terraform init
terraform plan -destroy -out=destroy-bootstrap.tfplan
terraform show destroy-bootstrap.tfplan
terraform apply destroy-bootstrap.tfplan
```

Siempre destruir `infra/` antes que `infra/bootstrap/`. Al revés se pierde el backend del estado.

Al revisar un plan: `+` crea, `~` modifica, `-` borra. Parar si aparece un `-` inesperado, un secreto en claro, un cambio de `image`, `min_replicas`, `role_assignment` o firewall que no se pidió.

## Convenciones y decisiones importantes

### Frontend

- Componentes `standalone: true`, preferentemente con template y estilos inline en el `.ts`.
- Estado local con `signal()` / `computed()`; servicios inyectados con `inject()`.
- Servicios de API en `web/src/app/core/`; guards en `web/src/app/core/guards/`; pantallas en `web/src/app/features/`.
- Usar modelos de `web/src/app/core/models.ts` en lugar de duplicar interfaces.
- El frontend se sirve en App Service con `server.js` desde Kudu para el fallback de rutas de Angular. Si se redespliega el bundle, conservar ese archivo.

### Backend

- Un `application.yaml` base y perfiles `application-dev.yaml` / `application-prod.yaml`.
- Las variables de entorno productivas se inyectan desde Key Vault en `infra/locals.tf`; no escribir valores reales en YAML ni en Terraform.
- Para añadir una variable nueva a un servicio en Azure: agregarla en `env` o `env_secrets` de `local.services`, y si es secreto, añadirla también a `local.secret_values` y a la lista `secrets` del servicio.
- Contrato multipart de Catalog: la parte `product` debe enviarse como JSON con `Content-Type: application/json` y la parte de archivo debe llamarse `image`. Enviar `file` o JSON como `text/plain` produce `415`.

### Terraform / Azure

- Nombres globales usan `local.name_prefix = "${var.project_name}-${var.environment}"` más un `random_string.suffix` para ACR, Storage y Key Vault. Cambiar ese sufijo implica reemplazo de recursos.
- `catalog` necesita `AZURE_CLIENT_ID` con el client id de la identidad asignada para autenticarse contra Blob Storage desde Container Apps.
- `AZURE_STORAGE_CDN_URL` debe incluir el nombre del contenedor (`.../product-images`); si solo apunta al account, las imágenes guardadas devuelven `404`.
- La URL pública del gateway para el frontend debe usar `ingress[0].fqdn`, no `latest_revision_fqdn`, porque la FQDN de revisión cambia en cada apply.
- `notifications` usa `MANAGEMENT_HEALTH_RABBIT_ENABLED=false` y RabbitMQ con `vm_memory_high_watermark 0.75` como ajustes operativos conocidos; no eliminarlos sin validar health.
- Los contenedores usan imágenes `:latest`. Para producción real, fijar versión o digest antes de promover.
- El webhook de Stripe se crea fuera de Terraform con Stripe CLI; gestionarlo desde Stripe, no desde `infra/`.

## Estado actual

La infraestructura Azure de desarrollo fue destruida por completo el 2026-11-25: RG `nexo-ecommerce-dev-rg`, RG `nexo-ecommerce-dev-tfstate-rg` y el RG vacío heredado `nexo-ecommerce-dev-aca2-rg`.

Para volver a desplegar hay que ejecutar primero `infra/bootstrap`, generar `infra/backend.hcl` a partir de su output `backend_config`, rellenar `infra/secrets.auto.tfvars` desde el example y después aplicar `infra/`.

No se hizo commit de estos cambios; el repositorio puede tener cambios locales sin versionar. Revisar `git status` antes de cualquier commit.
