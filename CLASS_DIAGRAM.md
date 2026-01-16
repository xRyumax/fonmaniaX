# 📐 Diagrama de Clases — Fonmania

Este diagrama de clases está derivado del esquema Prisma en `prisma/schema.prisma`.

```mermaid
classDiagram
  %% Enums
  class Rol {
    <<enumeration>>
    ADMIN
    SUPERVISOR
    VENDEDOR
  }
  class TipoProducto {
    <<enumeration>>
    CELULAR
    ACCESORIO
  }
  class EstadoVenta {
    <<enumeration>>
    PENDIENTE
    COMPLETADA
    CANCELADA
  }

  %% Clases principales
  class Tienda {
    +String id
    +String nombre
    +String direccion
    +String telefono
    +String horario?
    +String ubicacion_gps?
    +Date creadoEn
  }

  class Usuario {
    +String id
    +String nombre
    +String email (unique)
    +String hashPassword
    +String telefono?
    +Rol rol = VENDEDOR
    +Boolean activo = true
    +String tiendaId
    +Date creadoEn
  }

  class Cliente {
    +String id
    +String nombre
    +String email (unique)
    +String dni (unique)
    +String hashPassword
    +Date creadoEn
  }

  class Producto {
    +String id
    +String codigoModelo (unique)
    +String nombre
    +String descripcion?
    +String marca
    +Decimal precio
    +String[] imagenes
    +TipoProducto tipo
    %% Celular
    +String sistema_operativo?
    +String ram?
    +String almacenamiento?
    +String bateria?
    +String camara?
    +String conectividad?
    %% Accesorio
    +String compatible_con?
    +String color?
    +String material?
    +Date creadoEn
    +Date actualizadoEn
    +String proveedorId?
  }

  class Proveedor {
    +String id
    +String nombre (unique)
    +String infoContacto?
  }

  class Inventario {
    +String productoId
    +String tiendaId
    +Int cantidad = 0
    +Int stockMinimo = 5
    +String ubicacion?
    @@id([productoId, tiendaId])
  }

  class Venta {
    +String id
    +Decimal montoTotal
    +EstadoVenta estado = PENDIENTE
    +String metodoPago
    +String clienteId
    +String vendedorId
    +String tiendaId
    +String direccionEnvioId?
    +Boolean esOnline
    +Date creadoEn
  }

  class ItemVenta {
    +String id
    +Int cantidad
    +Decimal precioUnitario
    +Decimal descuento = 0.00
    +String ventaId
    +String productoId
  }

  class Credito {
    +String id
    +Decimal montoFinanciado
    +Decimal cuotaInicial
    +Int numeroCuotas
    +Decimal tasaInteres?
    +String ventaId (unique)
    +Date creadoEn
  }

  class Carrito {
    +String id
    +String clienteId (unique)
    +Date actualizadoEn
  }

  class CarritoItem {
    +String id
    +Int cantidad = 1
    +String carritoId
    +String productoId
    @@unique([carritoId, productoId])
  }

  class Favorito {
    +String id
    +String clienteId
    +String productoId
    +Date creadoEn
    @@unique([clienteId, productoId])
  }

  %% Relaciones
  Tienda "1" o-- "*" Usuario : empleados
  Tienda "1" o-- "*" Inventario
  Tienda "1" o-- "*" Venta

  Usuario "1" --> "*" Venta : vendedor
  Usuario --> Rol

  Cliente "1" o-- "*" Venta
  Cliente "1" o-- "*" ClienteTelefono
  Cliente "1" o-- "*" DireccionCliente
  Cliente "1" o-- "1" Carrito
  Cliente "1" o-- "*" Favorito

  class ClienteTelefono {
    +String id
    +String numero
    +String tipo = "CELULAR"
    +String clienteId
  }

  class DireccionCliente {
    +String id
    +String alias
    +String direccion
    +String referencia?
    +String clienteId
  }

  DireccionCliente "1" <-- "*" Venta : direccionEnvio

  Producto "1" o-- "*" Inventario
  Producto "1" o-- "*" ItemVenta
  Producto "1" o-- "*" CarritoItem
  Producto "1" o-- "*" Favorito
  Producto "*" --> "0..1" Proveedor
  Producto --> TipoProducto

  Inventario "*" --> "1" Tienda
  Inventario "*" --> "1" Producto

  Venta "1" o-- "*" ItemVenta
  Venta "1" o-- "0..1" Credito
  Venta "*" --> "1" Cliente
  Venta "*" --> "1" Usuario : vendedor
  Venta "*" --> "1" Tienda

  ItemVenta "*" --> "1" Producto
  ItemVenta "*" --> "1" Venta

  Credito "*" --> "1" Venta

  Carrito "1" o-- "*" CarritoItem
  Carrito "*" --> "1" Cliente

  CarritoItem "*" --> "1" Carrito
  CarritoItem "*" --> "1" Producto

  Favorito "*" --> "1" Cliente
  Favorito "*" --> "1" Producto
```

## Notas
- Las multiplicidades reflejan las claves y relaciones definidas en Prisma.
- Se incluyen enums `Rol`, `TipoProducto` y `EstadoVenta` como enumeraciones.
- Los campos opcionales se marcan con `?` y los defaults se anotan cuando son relevantes.
