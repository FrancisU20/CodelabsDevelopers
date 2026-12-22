# Fuentes del contrato provisional

Transcripción de `CodelabsElectronicInvoicing@f14f2ec`. No es un contrato publicado: todas las operaciones están marcadas como `preview` y el canal `provisional` no puede llegar a producción.

| Tema | Fuente en el backend |
|---|---|
| Rutas y scopes | `src/invoicing/handlers/m2m_route.py`, `infra/pilot_api.py` |
| Errores de acceso y descargas | `src/invoicing/handlers/m2m_handler.py`, `src/invoicing/application/security/download_urls.py` |
| Admisión, cabeceras y errores | `src/invoicing/handlers/invoice_handler.py`, `src/invoicing/application/admission/admission_error.py` |
| Campos de la respuesta | `src/invoicing/application/admission/admission_resolution.py`, `src/invoicing/application/admission/admission_outcome.py` |
| Decimales y textos | `src/invoicing/domain/invoice/invoice_payload.py`, `src/invoicing/domain/hashing/scaled_decimal.py`, `src/invoicing/domain/hashing/canonical_json.py` |
| Numeración | `src/invoicing/application/admission/admission_service.py`, `src/invoicing/application/series/series_error_code.py` |
| Campos y límites de la factura | `src/invoicing/domain/invoice/`, `src/invoicing/application/admission/invoice_request.py` |
| Estados | `src/invoicing/domain/states/fiscal_status.py` |
| Cambios y copia completa | `src/invoicing/handlers/feed_handler.py`, `src/invoicing/application/feed/` |
| Capacidad de entrega | `src/invoicing/application/delivery/delivery_capacity.py` |

Los controladores y la admisión no cambiaron entre `f14f2ec` y `31f3dda` (21/12/2026).

## Sin verificar

- El cuerpo de los rechazos que emite API Gateway antes de llegar a la aplicación. El ejemplo de token inválido usa el cuerpo de la aplicación.
- Los dominios de API y de tokens. Se usan `api.example.com` y `auth.example.com`.
- `basis` de la capacidad de entrega expone hoy el nombre del proveedor de correo.
