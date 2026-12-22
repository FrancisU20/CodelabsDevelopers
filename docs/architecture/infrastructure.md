# Infraestructura y publicación del portal

**Estado:** infraestructura desplegada y GitHub App instalada. Faltan el primer contrato de producción y la publicación del contenido.

## Recursos

Una pila nueva e independiente, `CodelabsDevelopersProdStack`, en la cuenta de la web y la región `us-east-1`. No modifica recursos existentes: usa la zona, el proveedor OIDC de GitHub y la preparación de CDK que ya están ahí.

| Recurso | Cantidad | Uso |
|---|---|---|
| S3 | 1 bucket y su política | Archivos del sitio. Privado, cifrado, con versiones y retenido si se borra la pila |
| CloudFront | 1 distribución, 1 función, 1 acceso de origen, 1 política de cabeceras | HTTPS, direcciones limpias y cabeceras de seguridad |
| ACM | 1 certificado | `developers.codelabsecuador.com` |
| Route 53 | 2 registros | A y AAAA del portal |
| IAM | 1 rol y su política | Publicar desde `master` |

ACM agrega además un CNAME de validación. En total la zona recibe tres registros, todos bajo `developers`. Los registros MX, SPF, DKIM, DMARC y los demás no cambian.

## Permisos del rol de publicación

| Permite | Sobre |
|---|---|
| Listar, subir y borrar archivos | Solo el bucket del portal |
| Crear y consultar invalidaciones | Solo la distribución del portal |

- Deniega borrar `_next/static/*`, para que una pestaña abierta siga funcionando tras publicar.
- Borrar solo oculta el archivo. La versión anterior se conserva 30 días y el rol no puede eliminarla.
- No puede leer objetos, cambiar infraestructura ni asumir otros roles.
- Solo confía en la rama `master` del repositorio, identificado por su ID. Un repositorio recreado con el mismo nombre no podría publicar.

## Costo

Estimación con precios de lista y menos de 1 GB guardado.

| Concepto | Al mes |
|---|---|
| S3 | Menos de USD 0,05 |
| CloudFront | USD 0 hasta 1 TB, 10 millones de solicitudes y 2 millones de ejecuciones de función, compartidos con la web |
| ACM y registros alias | USD 0 |
| GitHub Actions | Unos 120 minutos de los 2000 incluidos por la revisión cada seis horas, más unos 15 por publicación |

La distribución usa todas las ubicaciones de CloudFront, no solo Norteamérica y Europa como la web, porque los lectores están en Ecuador. Solo cambia el precio al superar el nivel gratuito.

## Orden de puesta en marcha

Cada paso necesita autorización de Francisco.

1. Crear el repositorio privado. Su ID forma parte de la confianza del rol, por eso va antes que la infraestructura.
2. Desplegar la pila de forma manual con SSO.
3. Crear la GitHub App `codelabs-contract-reader` y guardar las variables y el secreto.
4. Recibir del backend la primera release de contrato de producción.
5. Llevar los flujos a `master`, que publica el sitio, y dejar `master` como rama predeterminada. GitHub solo ejecuta la revisión programada en esa rama.

Las releases inmutables deben activarse en el backend antes del paso 4: una release de contrato creada antes detendría todas las publicaciones.

Llevar los flujos a `master` antes del paso 3 haría fallar la revisión programada y abriría un aviso.

Comandos del paso 2, desde `infra/`:

```bash
npx cdk diff -c repositoryId=<ID> --profile codelabs-web-prod
npx cdk deploy -c repositoryId=<ID> --profile codelabs-web-prod
```

| Configuración del repositorio | Tipo | Origen |
|---|---|---|
| `SITE_BUCKET` | Secreto | Salida `SiteBucketName` |
| `DISTRIBUTION_ID` | Secreto | Salida `DistributionId` |
| `AWS_PUBLISHER_ROLE` | Secreto | Salida `PublisherRoleArn` |
| `CONTRACT_READER_CLIENT_ID` | Variable | GitHub App |
| `CONTRACT_READER_KEY` | Secreto | GitHub App |

El bucket, la distribución y el rol se guardan como secretos para que GitHub los oculte en los registros. El flujo oculta también el número de cuenta.

## Publicación

`publish.yml` corre al cambiar `master`, cada seis horas o a mano:

1. **resolve** busca el último contrato, comprueba su origen y decide si hay algo que publicar.
2. **build** admite el contrato, ejecuta las pruebas y construye. No tiene secretos.
3. **deploy** sube los recursos, luego las páginas, compara cada página publicada y al final sube `release.json`. No corre al repetir una ejecución: se lanza una nueva.
4. **record** guarda el sitio exacto en una release `portal-*`.
5. **report** abre un issue si algo falla o si hay guías por revisar.

## Reversión

| Qué | Cómo | Efecto |
|---|---|---|
| Contenido | Escribir el nombre de la release `portal-*` en `publication/pinned-release` y llevarlo a `master` | Vuelve el sitio exacto de esa release. Borrar el archivo reanuda lo normal |
| Una versión de infraestructura | Desplegar el commit anterior de `infra/` | CloudFormation regresa los recursos |
| Todo | Quitar la protección de la pila y borrarla | Desaparecen el sitio y sus registros A y AAAA |

Al borrar la pila quedan el bucket con sus archivos y el CNAME de validación. Se eliminan a mano. Nada de esto afecta la web, el correo ni la API.
