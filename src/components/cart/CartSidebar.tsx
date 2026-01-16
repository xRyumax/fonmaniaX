"use client"

import { useCart, type CartItem } from '@/context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Trash2, Plus, Minus, ShoppingBag, CreditCard } from "lucide-react";
import Image from 'next/image';

export function CartSidebar() {
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartCount } = useCart();
  const router = useRouter();

  const handleCheckout = () => {
    router.push('/checkout');
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.precio * item.quantity, 0);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Button variant="outline" size="icon" className="relative bg-transparent border-2 border-white text-white hover:bg-gradient-to-r hover:from-white hover:to-gray-100 hover:text-[#7100E4] transition-all duration-300 shadow-lg hover:shadow-xl">
            <motion.div
              animate={{ 
                rotate: cartCount > 0 ? [0, -10, 10, 0] : 0 
              }}
              transition={{ duration: 0.5 }}
            >
              <ShoppingCart className="h-5 w-5" />
            </motion.div>
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span 
                  className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-bold shadow-lg"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 180 }}
                  transition={{ type: "spring", stiffness: 500, damping: 15 }}
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </Button>
        </motion.div>
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[540px] bg-gradient-to-br from-white to-gray-50 flex flex-col">
        <SheetHeader className="pb-6 flex-shrink-0">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3"
          >
            <div className="p-2 bg-gradient-to-r from-[#7100E4] to-[#9333EA] rounded-full">
              <ShoppingBag className="h-6 w-6 text-white" />
            </div>
            <div>
              <SheetTitle className="text-2xl font-bold bg-gradient-to-r from-[#7100E4] to-[#9333EA] bg-clip-text text-transparent">
                Mi Carrito
              </SheetTitle>
              <p className="text-sm text-gray-500">{cartCount} {cartCount === 1 ? 'producto' : 'productos'}</p>
            </div>
          </motion.div>
        </SheetHeader>
        <div className="flex-1 flex flex-col min-h-0">
          {cartItems.length === 0 ? (
            <motion.div 
              className="flex-1 flex flex-col items-center justify-center text-center"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="p-8 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full mb-6">
                <ShoppingCart className="h-16 w-16 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Tu carrito está vacío</h3>
              <p className="text-gray-500 mb-4">¡Agrega algunos productos increíbles!</p>
            </motion.div>
          ) : (
            <>
              {/* Scrollable Products List */}
              <div className="flex-1 overflow-y-auto pr-2 space-y-4 min-h-0">
                <AnimatePresence>
                  {cartItems.map((item: CartItem, index) => (
                    <motion.div 
                      key={`${item.id}-${index}`}
                      className="bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-shadow duration-300 border border-gray-100"
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 50, scale: 0.8 }}
                      transition={{ delay: index * 0.1 }}
                      layout
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <Image 
                            src={item.imagenes?.[0] || '/icono.png'} 
                            alt={item.nombre} 
                            width={80} 
                            height={80} 
                            className="rounded-lg object-cover shadow-sm" 
                          />
                          <div className="absolute -top-2 -right-2 bg-gradient-to-r from-[#7100E4] to-[#9333EA] text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-bold">
                            {item.quantity}
                          </div>
                        </div>
                        <div className="flex-grow">
                          <h4 className="font-semibold text-gray-800 mb-1 line-clamp-2">{item.nombre}</h4>
                          <p className="text-lg font-bold text-[#7100E4] mb-3">S/. {item.precio.toLocaleString('es-PE')}</p>
                          <div className="flex items-center gap-3">
                            <motion.div className="flex items-center bg-gray-100 rounded-full p-1">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 rounded-full hover:bg-red-100 hover:text-red-600"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span className="mx-3 font-semibold min-w-[2rem] text-center">{item.quantity}</span>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 rounded-full hover:bg-green-100 hover:text-green-600"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </motion.div>
                            <motion.div
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 rounded-full hover:bg-red-100 hover:text-red-600 transition-colors"
                                onClick={() => removeFromCart(item.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </motion.div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              
              {/* Fixed Bottom Section - Subtotal and Buttons */}
              <motion.div 
                className="flex-shrink-0 border-t border-gray-200 pt-4 space-y-4 bg-white sticky bottom-0"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                {/* Subtotal Section */}
                <div className="bg-gradient-to-r from-gray-50 to-white rounded-xl p-5 border border-gray-200 shadow-sm">
                  <div className="flex justify-between items-center">
                    <div className="flex flex-col">
                      <span className="text-sm text-gray-500 uppercase tracking-wide font-medium">Subtotal</span>
                      <span className="text-xs text-gray-400">Impuestos incluidos</span>
                    </div>
                    <div className="text-right">
                      <span className="text-3xl font-bold text-[#7100E4] tracking-tight">
                        S/. {subtotal.toLocaleString('es-PE')}
                      </span>
                    </div>
                  </div>
                </div>
                {/* Action Buttons */}
                <div className="space-y-3">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button 
                      onClick={handleCheckout} 
                      className="w-full bg-gradient-to-r from-[#7100E4] to-[#9333EA] hover:from-[#5A00B8] hover:to-[#7C3AED] text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 text-lg" 
                      size="lg"
                    >
                      <CreditCard className="mr-2 h-5 w-5" />
                      Proceder al Pago
                    </Button>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button 
                      variant="outline" 
                      className="w-full border-2 border-gray-300 hover:border-red-400 hover:text-red-600 hover:bg-red-50 transition-all duration-300 rounded-xl py-3" 
                      onClick={clearCart}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Vaciar Carrito
                    </Button>
                  </motion.div>
                </div>
              </motion.div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
