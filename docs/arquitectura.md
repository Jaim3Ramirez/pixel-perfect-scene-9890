# Brasa ERP — documentación técnica

## Estado de entrega
Esta es una primera versión operativa, no el ERP completo certificado para producción del documento original. El flujo de comanda → preparación → registro de pago está conectado a Lovable Cloud. Una cuenta nueva recibe un restaurante y sucursal privados. El catálogo, inventario, mesas y estadísticas del dashboard son de demostración. Un pago con tarjeta aquí es un registro manual; no realiza un cargo bancario.

## Arquitectura
```text
React 19 / TanStack Start
 ├── Rutas públicas: dashboard y módulos con demostración sin sesión
 ├── Contexto ERP: sesión, sucursal, consultas y mutaciones
 ├── TanStack Query: caché de comandas por sucursal
 ├── Cloud Auth: correo, contraseña, confirmación y recuperación
 └── Lovable Cloud PostgreSQL
     ├── RLS: aislamiento por sucursal y rol
     ├── Funciones transaccionales: avance, cancelación y cobro
     ├── Auditoría de cambios
     └── Realtime: inserciones y actualizaciones de comandas
```
El framework fijo es TanStack Start, no React Router. Lovable Cloud reemplaza Express, Prisma y Socket.io por PostgreSQL administrado, Auth y Realtime. No se entrega Docker Compose ni un backend Express independiente: no corresponden al entorno de despliegue de este proyecto.

## Carpetas
- `src/routes`: páginas y metadatos individuales.
- `src/features/erp`: presentación, contexto y lógica de operaciones.
- `src/components/ui`: controles del diseño.
- `src/assets`: referencias CDN a fotos optimizadas.
- `src/integrations/supabase`: clientes y tipos administrados por Lovable Cloud.
- `drizzle/migrations`: cambios de esquema generados y aplicados mediante la plataforma.
- `docs`: manuales y estado de implementación.

## Modelo entidad-relación implementado
```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : profile
  AUTH_USERS ||--o{ USER_ROLES : membership
  RESTAURANTS ||--o{ BRANCHES : contains
  BRANCHES ||--o{ USER_ROLES : access
  BRANCHES ||--o{ ORDERS : receives
  ORDERS ||--o| PAYMENTS : collects
  BRANCHES ||--o{ PAYMENTS : accounts
  BRANCHES ||--o{ AUDIT_LOGS : records
```
`profiles`: nombre visible, usuario opcional, avatar y preferencias; sin roles. `user_roles`: rol por usuario y sucursal. `restaurants`: dueño. `branches`: restaurante. `orders`: productos JSON, total calculado al insertar, estado y pago. `payments`: un registro por orden. `audit_logs`: actor, acción y entidad.

## Seguridad
- El dueño de una nueva cuenta administra únicamente su propio restaurante; no existe administrador global otorgado por metadatos editables.
- Perfiles: lectura y actualización solo por su usuario.
- Roles: lectura propia; sin escrituras desde cliente.
- Comandas: lectura de miembros de la sucursal; inserción por administración, caja o meseros.
- Preparación: administración, meseros, cocina y bar. El avance actualmente afecta a toda la comanda; separar estaciones por producto queda pendiente.
- Cancelación: administración o meseros; no se cancelan órdenes pagadas.
- Cobro: administración o caja; importe tomado de la orden bloqueada, no del cliente. Restricción única evita cobro duplicado.
- Las aplicaciones cliente no tienen permiso para actualizar directamente estado, total o pago de una orden.
- Contraseñas y tokens están gestionados por Cloud Auth. No se guardan contraseñas en perfiles.

## Contratos de datos implementados
No se ha creado una API REST pública propia. Se utiliza el API de datos de Cloud con sesión validada y RLS:
- Crear orden: `orders.insert` con sucursal, autor, mesa y artículos. Cada artículo contiene `productId`, `name`, `quantity`, `price`, `note`.
- Consultar: `orders.select` filtrado por sucursal, últimos 100 registros.
- Avanzar: `change_order_status(order_number)`.
- Cancelar: `cancel_order(order_number)`.
- Cobrar: `collect_payment(order_number, payment_method)`; métodos: Efectivo, Tarjeta y Transferencia.
- Perfil: lectura y actualización del `display_name` del usuario.

Los precios proceden del catálogo de ejemplo del cliente. Antes de producción deben provenir de productos y recetas versionados en el servidor; los roles de caja y mesero no deben poder definir precios arbitrarios. La lista aún no tiene paginación más allá de los últimos 100 registros.

## Variables y despliegue
Lovable genera `.env` con configuración pública del cliente. No modificar los archivos generados ni exponer claves privadas. Los secretos futuros se administran mediante Project Settings → Secrets. Publicar desde Lovable después de revisar seguridad y terminar los pendientes; guardar código no publica el sitio.

## Validación y rendimiento
Pruebas unitarias de totales y transiciones en `src/features/erp/data.test.ts`. Prueba de rutas en `src/test/app-routing.test.tsx`. Se verificó en navegador con una cuenta temporal: comanda de $168, preparación, entrega, pago con $200, cambio $32, persistencia de estado pagado tras recargar. Las fotografías se alojan como WebP por CDN. Las rutas se dividen automáticamente por TanStack.

No se han demostrado las metas de carga <2 segundos, API <200 ms ni 100 usuarios concurrentes. Requieren pruebas de carga, índices y métricas bajo volumen representativo.

## Pendientes antes de producción
Catálogo persistente, precios seguros, materias primas y recetas, compras/proveedores, caja con apertura/cierre/arqueo, meseros y asignaciones, división de cuentas, modificadores con precio, ticket e impresión, facturación fiscal, pagos externos/QR/mixtos, devoluciones, clientes y recompensas, administración de empleados y permisos, multisucursal real en la interfaz, sesiones/bitácora de accesos, métricas reales completas, PDF/Excel y paginación. También queda pendiente comprobar recuperación de contraseña por email real y hacer auditoría de seguridad y carga.
