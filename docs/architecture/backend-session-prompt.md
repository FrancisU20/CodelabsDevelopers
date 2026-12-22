# Prompt para la sesión del backend

Copiar desde la línea siguiente.

---

Implementa en CodelabsElectronicInvoicing la generación y publicación del contrato público OpenAPI 3.1 que consumirá el portal CodelabsDevelopers.

**Prioridad y límites**

- No interrumpas la apertura fiscal ni C106. Empieza cuando no haya una maniobra en curso y usa issue, rama desde `dev`, worktree y ExecPlan propios.
- No cambies el comportamiento de la API, las rutas, los permisos, las series ni la infraestructura AWS. Si el contrato revela un defecto, regístralo aparte.
- No despliegues, no crees secretos y no actives releases sin autorización expresa de Francisco.
- El acuerdo completo está en `/Volumes/KINGSTON/Codelabs/Proyectos/CodelabsDevelopers/docs/architecture/contract-integration.md`. Léelo antes de diseñar. Si algo no encaja con el backend, propón el cambio en ese acuerdo y no implementes una variante. No edites ese repositorio.

**Situación verificada en `dev@f14f2ec`**

- No existe OpenAPI. La validación está escrita a mano, sin Pydantic ni JSON Schema.
- Rutas y scopes: `src/invoicing/handlers/m2m_route.py` e `infra/pilot_api.py`.
- Errores: `ADMISSION_ERROR_RESPONSES` en `invoice_handler.py`, `STATUS` en `m2m_handler.py`, `ERROR_STATUS` en `feed_handler.py`, `RESOLUTION_RESPONSES` en `gap_resolution_handler.py` y `STATUSES` en `document_action_handler.py`.
- Esas tablas no son completas. En `invoice_handler.py`, `_error` devuelve 409 para todo código ausente, como `IDEMPOTENCY_KEY_REUSED`, `BUSINESS_KEY_CONFLICT` y `ADMISSION_ABANDONED`. Los lotes convierten 403 en 422 y `SigningError` devuelve 422.
- Las pruebas de aceptación son la mejor fuente de ejemplos.

**1. Fuente del contrato**

Crea un módulo de contrato en Python dentro de la estructura del repositorio. Toma rutas, scopes, códigos HTTP, límites y enumeraciones importando las constantes reales. Declara a mano solo lo que el código no expresa: descripciones, formas de los cuerpos y ejemplos. No agregues un framework web ni reemplaces los validadores. Si añades una dependencia, que sea de desarrollo.

Las descripciones públicas van en español y los identificadores en inglés, salvo los nombres fiscales existentes (`secuencial`, `ptoEmi`).

**2. Selección pública**

Lista explícita con nivel `released`, `preview` o `internal` para cada operación, y para campos o valores cuando haga falta. Una ruta sin clasificar hace fallar las pruebas. Excluye siempre custodia de certificados, webhooks, alta de series, recuperación y cierre administrativo.

Propuesta inicial para que Francisco la confirme: ninguna operación `released` hasta la apertura, y `preview` para las rutas M2M de cliente. Al abrir el piloto pasarían a `released` factura individual, consulta de documento, enlaces de descarga, capacidad de entrega, cambios y snapshot. `secuencial` opcional sigue como `preview` hasta que AUTOMATIC esté en producción.

**3. Exactitud**

- Documenta por separado los rechazos de API Gateway (cuerpo `{"message": ...}`) y los de la aplicación (`{"code": ...}`). Confirma ambos con una respuesta real de dev si está autorizada, o márcalos como no verificados.
- Expresa como descripción las reglas que JSON Schema no cubre, por ejemplo que los totales coincidan con líneas y pagos.
- Los importes son cadenas decimales. Los números JSON con decimales se rechazan.
- Incluye `Location`, `Idempotent-Replay`, `Retry-After` y `Cache-Control` donde el código los emite.
- No publiques dominios actuales de API ni de tokens. El de tokens contiene el identificador de cuenta. Usa variables de servidor hasta que Francisco decida un dominio propio.
- Ejemplos con datos sintéticos y evidentes.

**4. Pruebas**

- Todo ejemplo válido pasa por el validador real y todo ejemplo inválido devuelve el código declarado.
- Rutas, scopes, códigos y enumeraciones del contrato coinciden con el código en ambos sentidos. Los errores se comprueban ejecutando los handlers por operación, no comparando tablas.
- Exportar dos veces produce bytes idénticos.
- Cada escenario de `x-codelabs-scenarios` apunta a ejemplos, cabeceras y escenarios siguientes que existen.
- Ninguna operación `internal` aparece en un canal y ninguna `preview` en producción.
- El contrato no contiene cuentas, ARN, dominios internos, RUC reales ni correos reales.

**5. CI**

- En `quality.yml`: exportar, validar con Spectral y ejecutar `oasdiff breaking` contra la última release `contract-*`. Sin releases previas, informar que es la línea base. Fija versiones y verifica el checksum del binario. Usa `--severity-levels` con la lista `contract/incompatible-changes.txt` del portal y bloquea errores y advertencias: con la configuración estándar, quitar un campo opcional de una respuesta no hace fallar oasdiff.
- En push a `dev`, después de las pruebas: artefacto `contract-preview-<sha>` con 14 días de retención.
- Nuevo workflow manual `publish-contract.yml`, solo desde `master`: recibe el commit y el build desplegados, comprueba que el commit pertenezca a `master` y corresponda al build, genera el canal `production`, calcula `activationSequence` como máximo existente más uno dentro de un grupo de concurrencia, crea la release en borrador con sus tres archivos y la publica al final.
- Solo el trabajo que crea la release recibe `contents: write`. Los demás conservan `contents: read`.
- Antes de activar, comprueba que cada operación `released` y su scope existan en la plantilla sintetizada del build desplegado, y guarda el digest de ese ensamblado. `infra/pilot_api.py` filtra rutas según la configuración del despliegue.
- Modo `rollback`: recibe una secuencia anterior, copia su `openapi.json` byte a byte y emite una secuencia nueva con `rollbackOf`. No exige que el commit sea el HEAD de `master`.
- No se notifica al portal: sincroniza por horario o por lanzamiento manual.
- `CmvPlatform` ya usa oasdiff con un archivo de cambios aprobados (`.github/workflows/ci.yml`). Reutiliza ese patrón, con la excepción atada al digest.
- Un cambio incompatible requiere el archivo de decisión descrito en la sección 8 del acuerdo.

**6. Consultas que debes responder sin cambiar el comportamiento**

1. ¿Cómo conoce el cliente el motivo de un `RETURNED` o `NOT_AUTHORIZED`? Las respuestas revisadas no exponen los mensajes del SRI.
2. ¿Existe una consulta pública del estado de entrega del correo? Solo se encontró `DELIVERY_DEFERRED` en el feed.
3. ¿`400 INVALID_REQUEST` puede identificar el campo erróneo?
4. ¿Qué límite de frecuencia tiene la API? La configuración revisada no define uno propio y el único `429` encontrado corresponde a capacidad masiva.
5. ¿Los campos desconocidos se aceptan, se ignoran o cambian el hash de idempotencia?

**Entrega**

PR hacia `dev` con el contrato de preview generado, resultado de las pruebas, respuestas a las cinco consultas y diferencias respecto al acuerdo. Demuestra que añadir una operación y un campo de prueba cambia el contrato sin editar JSON a mano, y que eliminar un campo hace fallar oasdiff. No incluyas el cambio de prueba en el PR.
