/*
  Warnings:

  - The values [PAGADO,ENVIADO,CANCELADO] on the enum `EstadoVenta` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `telefono` on the `Cliente` table. All the data in the column will be lost.
  - You are about to alter the column `nombre` on the `Cliente` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `email` on the `Cliente` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `dni` on the `Cliente` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(20)`.
  - You are about to alter the column `hashPassword` on the `Cliente` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.
  - You are about to drop the column `precioAlVender` on the `ItemVenta` table. All the data in the column will be lost.
  - You are about to alter the column `codigoModelo` on the `Producto` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(50)`.
  - You are about to alter the column `nombre` on the `Producto` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `precio` on the `Producto` table. The data in that column could be lost. The data in that column will be cast from `Decimal(65,30)` to `Decimal(12,2)`.
  - You are about to alter the column `nombre` on the `Tienda` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `direccion` on the `Tienda` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(200)`.
  - You are about to drop the column `actualizadoEn` on the `Usuario` table. All the data in the column will be lost.
  - You are about to alter the column `nombre` on the `Usuario` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `email` on the `Usuario` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(100)`.
  - You are about to alter the column `hashPassword` on the `Usuario` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.
  - You are about to drop the column `actualizadoEn` on the `Venta` table. All the data in the column will be lost.
  - You are about to alter the column `montoTotal` on the `Venta` table. The data in that column could be lost. The data in that column will be cast from `Decimal(65,30)` to `Decimal(12,2)`.
  - You are about to drop the `InventarioTienda` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `SolicitudCredito` table. If the table is not empty, all the data it contains will be lost.
  - Made the column `hashPassword` on table `Cliente` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `precioUnitario` to the `ItemVenta` table without a default value. This is not possible if the table is not empty.
  - Added the required column `marca` to the `Producto` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tipo` to the `Producto` table without a default value. This is not possible if the table is not empty.
  - Added the required column `telefono` to the `Tienda` table without a default value. This is not possible if the table is not empty.
  - Added the required column `esOnline` to the `Venta` table without a default value. This is not possible if the table is not empty.
  - Added the required column `metodoPago` to the `Venta` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."TipoProducto" AS ENUM ('CELULAR', 'ACCESORIO');

-- AlterEnum
BEGIN;
CREATE TYPE "public"."EstadoVenta_new" AS ENUM ('PENDIENTE', 'COMPLETADA', 'CANCELADA');
ALTER TABLE "public"."Venta" ALTER COLUMN "estado" DROP DEFAULT;
ALTER TABLE "public"."Venta" ALTER COLUMN "estado" TYPE "public"."EstadoVenta_new" USING ("estado"::text::"public"."EstadoVenta_new");
ALTER TYPE "public"."EstadoVenta" RENAME TO "EstadoVenta_old";
ALTER TYPE "public"."EstadoVenta_new" RENAME TO "EstadoVenta";
DROP TYPE "public"."EstadoVenta_old";
ALTER TABLE "public"."Venta" ALTER COLUMN "estado" SET DEFAULT 'PENDIENTE';
COMMIT;

-- DropForeignKey
ALTER TABLE "public"."InventarioTienda" DROP CONSTRAINT "InventarioTienda_productoId_fkey";

-- DropForeignKey
ALTER TABLE "public"."InventarioTienda" DROP CONSTRAINT "InventarioTienda_tiendaId_fkey";

-- DropForeignKey
ALTER TABLE "public"."SolicitudCredito" DROP CONSTRAINT "SolicitudCredito_ventaId_fkey";

-- DropIndex
DROP INDEX "public"."Tienda_nombre_key";

-- AlterTable
ALTER TABLE "public"."Cliente" DROP COLUMN "telefono",
ALTER COLUMN "nombre" SET DATA TYPE VARCHAR(100),
ALTER COLUMN "email" SET DATA TYPE VARCHAR(100),
ALTER COLUMN "dni" SET DATA TYPE VARCHAR(20),
ALTER COLUMN "hashPassword" SET NOT NULL,
ALTER COLUMN "hashPassword" SET DATA TYPE VARCHAR(255);

-- AlterTable
ALTER TABLE "public"."ItemVenta" DROP COLUMN "precioAlVender",
ADD COLUMN     "descuento" DECIMAL(5,2) NOT NULL DEFAULT 0.00,
ADD COLUMN     "precioUnitario" DECIMAL(10,2) NOT NULL;

-- AlterTable
ALTER TABLE "public"."Producto" ADD COLUMN     "almacenamiento" VARCHAR(10),
ADD COLUMN     "bateria" VARCHAR(15),
ADD COLUMN     "camara" VARCHAR(30),
ADD COLUMN     "categoriaId" TEXT,
ADD COLUMN     "color" VARCHAR(20),
ADD COLUMN     "compatible_con" VARCHAR(100),
ADD COLUMN     "conectividad" VARCHAR(100),
ADD COLUMN     "marca" VARCHAR(50) NOT NULL,
ADD COLUMN     "marcaId" TEXT,
ADD COLUMN     "material" VARCHAR(30),
ADD COLUMN     "meta" JSONB,
ADD COLUMN     "ram" VARCHAR(10),
ADD COLUMN     "sistema_operativo" VARCHAR(30),
ADD COLUMN     "slug" VARCHAR(200),
ADD COLUMN     "tipo" "public"."TipoProducto" NOT NULL,
ALTER COLUMN "codigoModelo" SET DATA TYPE VARCHAR(50),
ALTER COLUMN "nombre" SET DATA TYPE VARCHAR(100),
ALTER COLUMN "precio" SET DATA TYPE DECIMAL(12,2);

-- AlterTable
ALTER TABLE "public"."Tienda" ADD COLUMN     "horario" VARCHAR(50),
ADD COLUMN     "telefono" VARCHAR(15) NOT NULL,
ADD COLUMN     "ubicacion_gps" VARCHAR(100),
ALTER COLUMN "nombre" SET DATA TYPE VARCHAR(100),
ALTER COLUMN "direccion" SET DATA TYPE VARCHAR(200);

-- AlterTable
ALTER TABLE "public"."Usuario" DROP COLUMN "actualizadoEn",
ADD COLUMN     "activo" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "telefono" VARCHAR(15),
ALTER COLUMN "nombre" SET DATA TYPE VARCHAR(100),
ALTER COLUMN "email" SET DATA TYPE VARCHAR(100),
ALTER COLUMN "hashPassword" SET DATA TYPE VARCHAR(255);

-- AlterTable
ALTER TABLE "public"."Venta" DROP COLUMN "actualizadoEn",
ADD COLUMN     "direccionEnvioId" TEXT,
ADD COLUMN     "esOnline" BOOLEAN NOT NULL,
ADD COLUMN     "metodoPago" VARCHAR(20) NOT NULL,
ALTER COLUMN "montoTotal" SET DATA TYPE DECIMAL(12,2);

-- DropTable
DROP TABLE "public"."InventarioTienda";

-- DropTable
DROP TABLE "public"."SolicitudCredito";

-- DropEnum
DROP TYPE "public"."EstadoCredito";

-- CreateTable
CREATE TABLE "public"."Categoria" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "Categoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Marca" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "Marca_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ClienteTelefono" (
    "id" TEXT NOT NULL,
    "numero" VARCHAR(20) NOT NULL,
    "tipo" VARCHAR(20) NOT NULL DEFAULT 'CELULAR',
    "clienteId" TEXT NOT NULL,

    CONSTRAINT "ClienteTelefono_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."DireccionCliente" (
    "id" TEXT NOT NULL,
    "alias" VARCHAR(50) NOT NULL,
    "direccion" VARCHAR(200) NOT NULL,
    "referencia" VARCHAR(100),
    "clienteId" TEXT NOT NULL,

    CONSTRAINT "DireccionCliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Inventario" (
    "productoId" TEXT NOT NULL,
    "tiendaId" TEXT NOT NULL,
    "cantidad" INTEGER NOT NULL DEFAULT 0,
    "stockMinimo" INTEGER NOT NULL DEFAULT 5,
    "ubicacion" VARCHAR(50),

    CONSTRAINT "Inventario_pkey" PRIMARY KEY ("productoId","tiendaId")
);

-- CreateTable
CREATE TABLE "public"."Credito" (
    "id" TEXT NOT NULL,
    "montoFinanciado" DECIMAL(12,2) NOT NULL,
    "cuotaInicial" DECIMAL(12,2) NOT NULL,
    "numeroCuotas" INTEGER NOT NULL,
    "tasaInteres" DECIMAL(5,2),
    "ventaId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Credito_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Carrito" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Carrito_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CarritoItem" (
    "id" TEXT NOT NULL,
    "cantidad" INTEGER NOT NULL DEFAULT 1,
    "carritoId" TEXT NOT NULL,
    "productoId" TEXT NOT NULL,

    CONSTRAINT "CarritoItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Favorito" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "productoId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Favorito_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Categoria_nombre_key" ON "public"."Categoria"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Marca_nombre_key" ON "public"."Marca"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Credito_ventaId_key" ON "public"."Credito"("ventaId");

-- CreateIndex
CREATE UNIQUE INDEX "Carrito_clienteId_key" ON "public"."Carrito"("clienteId");

-- CreateIndex
CREATE UNIQUE INDEX "CarritoItem_carritoId_productoId_key" ON "public"."CarritoItem"("carritoId", "productoId");

-- CreateIndex
CREATE UNIQUE INDEX "Favorito_clienteId_productoId_key" ON "public"."Favorito"("clienteId", "productoId");

-- AddForeignKey
ALTER TABLE "public"."Producto" ADD CONSTRAINT "Producto_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "public"."Categoria"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Producto" ADD CONSTRAINT "Producto_marcaId_fkey" FOREIGN KEY ("marcaId") REFERENCES "public"."Marca"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ClienteTelefono" ADD CONSTRAINT "ClienteTelefono_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "public"."Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DireccionCliente" ADD CONSTRAINT "DireccionCliente_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "public"."Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Inventario" ADD CONSTRAINT "Inventario_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "public"."Producto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Inventario" ADD CONSTRAINT "Inventario_tiendaId_fkey" FOREIGN KEY ("tiendaId") REFERENCES "public"."Tienda"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Venta" ADD CONSTRAINT "Venta_direccionEnvioId_fkey" FOREIGN KEY ("direccionEnvioId") REFERENCES "public"."DireccionCliente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Credito" ADD CONSTRAINT "Credito_ventaId_fkey" FOREIGN KEY ("ventaId") REFERENCES "public"."Venta"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Carrito" ADD CONSTRAINT "Carrito_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "public"."Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CarritoItem" ADD CONSTRAINT "CarritoItem_carritoId_fkey" FOREIGN KEY ("carritoId") REFERENCES "public"."Carrito"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CarritoItem" ADD CONSTRAINT "CarritoItem_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "public"."Producto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Favorito" ADD CONSTRAINT "Favorito_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "public"."Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Favorito" ADD CONSTRAINT "Favorito_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "public"."Producto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
