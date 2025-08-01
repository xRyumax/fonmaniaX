"use client"

import { useCart, type CartItem } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const { cartItems, clearCart } = useCart();
  const router = useRouter();
  const total = cartItems.reduce((sum, item) => sum + item.precio * item.quantity, 0);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Here you would typically handle payment processing
    alert('¡Gracias por tu compra! Tu pedido ha sido realizado.');
    clearCart();
    router.push('/');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Finalizar Compra</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Order Summary */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Resumen de tu Orden</h2>
          <div className="space-y-4">
            {cartItems.map((item: CartItem) => (
              <div key={item.id} className="flex items-center justify-between">
                <div className="flex items-center">
                  <Image src={item.imagen} alt={item.nombre} width={64} height={64} className="rounded-md mr-4" />
                  <div>
                    <p className="font-semibold">{item.nombre}</p>
                    <p className="text-sm text-gray-500">Cantidad: {item.quantity}</p>
                  </div>
                </div>
                <p className="font-semibold">S/. {(item.precio * item.quantity).toLocaleString('es-PE')}</p>
              </div>
            ))}
          </div>
          <hr className="my-4" />
          <div className="flex justify-between font-bold text-lg">
            <p>Total</p>
            <p>S/. {total.toLocaleString('es-PE')}</p>
          </div>
        </div>

        {/* Shipping and Payment Form */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Datos de Envío y Pago</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Nombre Completo</Label>
              <Input id="name" placeholder="Juan Pérez" />
            </div>
            <div>
              <Label htmlFor="address">Dirección de Envío</Label>
              <Input id="address" placeholder="Av. Siempre Viva 123" />
            </div>
            <div>
              <Label htmlFor="email">Correo Electrónico</Label>
              <Input id="email" type="email" placeholder="juan.perez@example.com" />
            </div>
            <hr className="my-4" />
            <div>
              <Label htmlFor="card-number">Número de Tarjeta</Label>
              <Input id="card-number" placeholder="**** **** **** ****" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="expiry">Expiración (MM/AA)</Label>
                <Input id="expiry" placeholder="MM/AA" />
              </div>
              <div>
                <Label htmlFor="cvc">CVC</Label>
                <Input id="cvc" placeholder="123" />
              </div>
            </div>
            <Button type="submit" className="w-full bg-[#7100E4] hover:bg-[#5A00B8] mt-6" size="lg">
              Confirmar y Pagar
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
