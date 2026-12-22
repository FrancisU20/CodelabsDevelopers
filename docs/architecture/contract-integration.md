# Contrato de integración · CodelabsElectronicInvoicing → CodelabsDevelopers

**Estado:** aprobado con cambios por la revisión independiente de arquitectura (2026-12-21), ya incorporados. Pendiente de la respuesta del backend.
**Base verificada:** CodelabsElectronicInvoicing, `dev@f14f2ec` y `master@bd19087` (2026-12-21).

## 1. Regla central

El backend es dueño del contrato OpenAPI 3.1. El portal lo consume y nunca lo edita. Un contrato en el canal de producción existe solo si su versión está desplegada, verificada y habilitada para clientes.

No hay notificación automática entre repositorios en la primera versión. El portal consulta siempre el último contrato publicado, por horario o cuando un operador lanza la sincronización.

## 2. Artefactos

| Canal | Origen | Medio | Uso |
|---|---|---|---|
| `preview` | Push a `dev` con Quality aprobado | Artefacto de Actions `contract-preview-<sha>`, 14 días | Validación y vista previa privada |
| `production` | Activación manual en `master` tras verificar el despliegue | GitHub Release inmutable `contract-<secuencia>-v<versión>`, por ejemplo `contract-0012-v1.3.0` | Portal público |

Cada publicación contiene tres archivos:

| Archivo | Contenido |
|---|---|
| `openapi.json` | OpenAPI 3.1 completo, sin referencias externas, claves ordenadas, UTF-8 y salto final. Salida determinista. |
| `manifest.json` | Procedencia, versión, digest y despliegue |
| `changes.json` | Diferencias frente al contrato de producción anterior, generadas con oasdiff |

```json
{
  "manifestVersion": 1,
  "channel": "production",
  "apiVersion": "1.3.0",
  "activationSequence": 12,
  "activationKind": "release",
  "backend": {
    "repository": "FrancisU20/CodelabsElectronicInvoicing",
    "ref": "refs/heads/master",
    "commit": "<sha de 40 caracteres>",
    "runId": "<run que generó el contrato>"
  },
  "contract": { "file": "openapi.json", "openapi": "3.1.1", "sha256": "<hex>", "bytes": 0 },
  "deployment": { "buildRunId": "<build desplegado>", "assemblyDigest": "<sha256 de cdk.out>", "verifiedAt": "<UTC ISO 8601>" }
}
```

`activationKind` vale `release` o `rollback`. Una reversión agrega `rollbackOf` con la secuencia cuyo contrato se restaura.

En `preview` se omiten `activationSequence` y `deployment`. El manifiesto no contiene cuentas, ARN, URL internas ni nombres de personas. Queda en el repositorio privado. El sitio público solo muestra versión de API, digest y fecha.

## 3. Versionamiento

- `info.version` usa SemVer. MAJOR señala un cambio incompatible, exija o no un prefijo de ruta nuevo, MINOR a adiciones compatibles y PATCH a descripciones o ejemplos.
- `activationSequence` es un entero que solo crece. Ordena activaciones, también en una reversión.
- La secuencia es independiente de la versión. Volver de 1.3.0 a 1.2.0 publica la secuencia 13 con `apiVersion` 1.2.0.

## 4. Selección pública y extensiones

El backend mantiene una lista explícita de operaciones. Lo que no figura queda fuera, y una ruta sin clasificar hace fallar sus pruebas.

| Nivel | `preview` | `production` |
|---|---|---|
| `released` | Sí | Sí |
| `preview` | Sí, con distintivo | No |
| `internal` | No | No |

El nivel aplica a operaciones, campos y esquemas. Un valor de enumeración sin liberar se omite del contrato de producción. El portal rechaza un contrato de producción con cualquier nivel distinto de `released`, en cualquier parte del documento. Extensiones que el portal entiende:

| Extensión | Ubicación | Uso |
|---|---|---|
| `x-codelabs-availability` | Operación, campo, esquema | `released` o `preview` |
| `x-codelabs-scenarios` | Operación | Escenarios del simulador |
| `x-codelabs-idempotency` | Operación | `required`, `none` y clave de negocio |
| `x-codelabs-retry` | Respuesta | `safe-same-key`, `after-header` o `do-not-retry` |

```yaml
x-codelabs-scenarios:
  - id: idempotency-key-reused
    title: Clave de idempotencia reutilizada con otro contenido
    status: 409
    example: idempotencyKeyReused
  - id: accepted
    title: Aceptada
    status: 202
    example: accepted
    request: externalNumbering
    headers:
      Location: /v1/documents/01JF0000000000000000000000
    next: { operation: getDocument, scenario: authorized }
```

`request`, `headers` y `next` son opcionales. `request` elige un ejemplo de solicitud, `headers` declara cabeceras que el código emite (`Location`, `Idempotent-Replay`, `Retry-After`) y `next` apunta a la operación y el escenario siguientes. El simulador responde una llamada a la vez.

Cada ejemplo de respuesta sin escenario declarado se ofrece igualmente en el simulador, con su `summary` como título. Cuando la solicitud no cumple el esquema, el simulador usa el ejemplo `invalidRequest` de la respuesta `400`.

`example` apunta a un ejemplo con nombre de esa misma respuesta. El backend prueba que todas las referencias existan y cumplan el esquema. Una extensión desconocida se ignora con advertencia.

El portal muestra las operaciones según el orden de `tags` y, dentro de cada una, según el recorrido que declaran los enlaces `next` de los escenarios. El orden de las rutas en el archivo no importa.

Cada operación declara todos sus parámetros. El portal rechaza `webhooks`, los parámetros comunes a una ruta y los métodos distintos de `get`, `post`, `put`, `patch` y `delete`, porque no los mostraría.

## 5. Flujo

```mermaid
sequenceDiagram
  participant B as Backend
  participant R as Release inmutable
  participant D as Portal (Actions)
  participant S as S3 y CloudFront
  B->>B: PR: exportar, validar y comparar
  B->>B: Desplegar y verificar en producción
  B->>R: Activar contrato
  D->>R: Leer mayor secuencia (horario o lanzamiento manual)
  D->>D: Verificar, generar y ejecutar QA
  D->>S: Publicar e invalidar
  D->>S: Subir release.json al final
  D->>D: Registrar release portal-<secuencia>-<run>
```

## 6. Identidades y permisos mínimos

`GITHUB_TOKEN` no accede a otro repositorio privado. Se usa una sola GitHub App.

| App | Instalada en | Permisos | Llave en | Función |
|---|---|---|---|---|
| `codelabs-contract-reader` | Solo backend | Contents: read | Secreto del portal | Leer releases `contract-*` |

Permisos de cada trabajo del portal:

| Trabajo | Accesos | Restricción |
|---|---|---|
| `fetch` | Llave de la App | No instala paquetes npm. Verifica y entrega solo los tres archivos |
| `build` | Ninguno | Ejecuta npm sin secretos |
| `deploy` | OIDC de AWS limitado a `master` | No recibe la llave |
| `record` | `contents: write` | Crea la release `portal-*` |
| `report` | `issues: write` | Abre avisos de incompatibilidad |

- **Riesgo aceptado:** Contents: read permite leer todo el código del backend. GitHub no ofrece un permiso exclusivo de releases. Por eso la llave nunca convive con dependencias de npm.
- La federación sin llave exige que la App pertenezca a una organización. `FrancisU20` es cuenta personal, por lo que se necesita llave privada. Rotación semestral o inmediata ante sospecha.
- El token de instalación caduca en una hora y se pide para un único repositorio.
- Se descartó una segunda App de aviso: ahorraría como máximo seis horas a cambio de otra llave capaz de lanzar workflows. Se reconsiderará si la activación se automatiza.

## 7. Validaciones

**En el backend, antes de publicar**

1. Exportar dos veces produce los mismos bytes.
2. Lint con Spectral y reglas propias: `operationId`, scope, ejemplo y errores en cada operación.
3. Todo ejemplo cumple su esquema y es aceptado o rechazado por el validador real según lo declarado.
4. Rutas, scopes, códigos y enumeraciones coinciden con el código.
5. `oasdiff breaking` contra la última release de producción, salvo en una reversión.
6. Búsqueda de patrones prohibidos: cuentas, ARN, dominios internos, RUC, claves de acceso de 49 dígitos y correos no sintéticos.
7. Al activar, toda operación `released` y su scope existen en la plantilla sintetizada del build desplegado. Las rutas de producción dependen de la configuración del despliegue, no solo del código.

**En el portal, antes de generar**

1. Repositorio, canal, rama y commit esperados. En producción, el tag de la release apunta al commit del manifiesto.
2. SHA-256 y tamaño correctos, y release marcada como inmutable.
3. Comparación con el `release.json` público. Una publicación se identifica por `portalCommit`, `activationSequence` y digest, y solo se omite si los tres coinciden. Igual secuencia con otro digest se rechaza. Una secuencia menor se descarta.
4. OpenAPI 3.1 válido y repetición de los controles 5 y 6 del backend. El control 5 se omite en una reversión solo si el digest es idéntico al de la secuencia indicada en `rollbackOf`.
5. QA completa y prueba de que el sitio no se conecta a otros orígenes.

## 8. Compatibilidad

Se consideran incompatibles la eliminación de operaciones o campos, los cambios de tipo, los campos nuevos obligatorios, las restricciones más estrictas y los cambios de autenticación, scopes, respuestas o enumeraciones. En respuestas, un valor de enumeración nuevo también se trata como incompatible salvo que el esquema lo declare extensible.

**Severidades de oasdiff.** Con su configuración estándar, oasdiff 1.46.0 solo informa, sin bloquear, cuando se quita un campo opcional de una respuesta, una respuesta de error, un valor de enumeración o un scope. Ambos repositorios usan `--severity-levels` con la lista de `contract/incompatible-changes.txt` del portal y bloquean errores y advertencias. La versión de oasdiff se fija por SHA-256.

**Control del portal.** `npm run contract:admit -- --candidate <carpeta> --channel <canal> --published <carpeta>` aplica las reglas de contenido, orden de activación, compatibilidad y versión. Termina con código 1 si rechaza el contrato o si falta el comparador. Admite `--decision <archivo>` y, para una reversión, `--restored <carpeta>`. `decision.json` contiene `contractSha256`, `reason` y `decidedAt`.

Un cambio incompatible detiene la publicación y abre un issue. Francisco elige una salida:

1. Corregir el contrato.
2. Publicar una ruta nueva (`/v2`) y mantener la anterior.
3. Aceptarlo mediante un archivo de decisión en el backend con el digest exacto, el motivo y la fecha. La excepción no sirve para otro digest y se adjunta a la release como `decision.json`. La versión sube MAJOR aunque la ruta siga en `/v1`.

La detención afecta solo a la documentación. Ningún paso del portal puede desplegar, detener o modificar la API.

## 9. Responsabilidades

| Tema | Backend | Portal |
|---|---|---|
| Contrato, ejemplos JSON y escenarios | Dueño | Consumidor |
| Lista de operaciones públicas | Dueño, con aprobación de Francisco | Verifica |
| Referencia, código por lenguaje, simulador, Postman y búsqueda | — | Genera |
| Guías MDX | Revisa datos fiscales | Dueño |
| Activación | Tras verificar el despliegue | Publica |

### Comprobación de los ejemplos

`npm run examples` ejecuta cada ejemplo publicado contra una API local y compara método, ruta, cabeceras y cuerpo con el contrato. También comprueba que un `401` termine en un error legible. Un lenguaje sin entorno instalado se informa como `SKIPPED`.

## 10. Documentación editorial

Cada guía MDX declara las operaciones y campos que explica:

```yaml
contractRefs:
  - operation: createInvoice
  - schema: InvoiceRequest#/properties/secuencial
```

`npm run guides:review` compara cada referencia con la huella guardada en `content/contract-fingerprints.json`. Después de revisar las guías señaladas, `npm run guides:review -- --accept` guarda las huellas nuevas.

La automatización guarda la huella de cada referencia. Si cambia, abre un issue con las guías afectadas y no edita el texto. Si la referencia desaparece, detiene la publicación.

## 11. Errores y recuperación

| Situación | Comportamiento |
|---|---|
| Contrato nuevo sin sincronizar | Revisión programada cada seis horas o lanzamiento manual |
| Ejecución repetida | Sin cambios si commit, secuencia y digest coinciden |
| Dos ejecuciones simultáneas | Grupo de concurrencia único, sin cancelar la que está en curso. Toda ejecución construye el `master` vigente con la mayor secuencia, así que reemplazar una en espera no pierde nada |
| Digest, procedencia o esquema inválido | No publica y abre un issue |
| Fallo de QA | Se conserva el sitio vigente |
| Fallo durante la subida | Primero recursos con hash sin borrar los anteriores, después HTML y al final `release.json`. Los recursos con hash no se borran, y el rol de publicación tiene denegado hacerlo. El `release.json` anterior queda vigente, así que la siguiente ejecución vuelve a publicar. Para volver atrás se fija la release anterior |
| Repetición de una ejecución de GitHub | No resuelve ni sube nada, para no deshacer una reversión. Tampoco desplaza a una ejecución en espera. Se lanza una ejecución nueva |
| El sitio no tiene `release.json` | Se publica por primera vez si no hay releases `portal-*`. Si las hay, se detiene hasta fijar una |
| Desfase mayor a 24 horas | Issue único de desincronización |

**Reversión de la API.** El backend copia byte a byte el `openapi.json` de la secuencia anterior y lo publica con una secuencia mayor, `activationKind: "rollback"` y `rollbackOf`. No se reutiliza la comprobación de HEAD de `master` del despliegue, porque una reversión parte de un commit anterior.

**Reversión del portal.** El archivo `publication/pinned-release` en `master` fija la release `portal-*` que debe servirse. Mientras exista, toda ejecución la restaura de nuevo, también las programadas, aunque `release.json` coincida. Así se completa una restauración que falló a medias. Si su contrato no corresponde a la API vigente, se exige corregir hacia adelante.

Cada release `portal-*` conserva versión del portal, commit, versión de API, commit del backend, digest, secuencia y resultado de la verificación en vivo.

## 12. Copia local del contrato

`contract/production/` guarda, byte a byte, `openapi.json` y `manifest.json` de la última release `contract-*` revisada. Se usa en desarrollo, en las pruebas y en la revisión de las guías. La publicación no la lee: siempre toma la release vigente del backend. Al revisar las guías de un contrato nuevo se reemplazan ambos archivos y se guardan las huellas.

## 13. Límites conocidos

- La API se despliega hoy de forma manual y el workflow solo verifica el build. La activación registra una comprobación del operador, no una lectura automática de AWS.
- No se ha confirmado que GitHub Free ofrezca attestations de procedencia en repositorios privados. El diseño no depende de ellas.
- Las releases inmutables deben activarse en el backend. El portal rechaza una release de contrato que no lo sea.

## 14. Criterio de aceptación conjunto

Con un contrato de prueba que añade una operación y un campo, sin tocar páginas ni componentes, aparecen ambos en navegación, referencia, búsqueda, ejemplos de cada lenguaje, simulador y Postman. Con la eliminación de un campo, la publicación se detiene.
