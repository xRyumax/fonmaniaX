"use client";

import { Search, Store, MapPin, Wrench, CreditCard, Heart, ShoppingCart, User, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Cliente {
  email: string;
}

export function Header() {
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        // Decodificar el token (base64) para obtener el email
        try {
          const [_id, email] = atob(token).split(":");
          setCliente({ email });
        } catch {
          setCliente(null);
        }
      } else {
        setCliente(null);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setCliente(null);
    router.push("/login");
  };

  const handleLogin = () => {
    router.push("/login");
  };

  return (
    <>
      <header className="flex items-center justify-between py-2 sm:py-4 bg-white shadow-md px-2 sm:px-4 relative">
        {/* Logo - Responsive sizing */}
        <div className="flex-shrink-0 w-24 sm:w-32 md:w-40 lg:w-48">
          <Image 
            src="/logo.svg" 
            alt="Logo Fonmania" 
            width={800} 
            height={384} 
            priority 
            className="w-full h-auto" 
          />
        </div>
        
        {/* Desktop Navigation & User section */}
        <div className="hidden sm:flex items-center gap-4">
          <nav className="flex items-center gap-6">
            <a href="/" className="text-gray-700 hover:text-[#7100E4] transition-colors">Inicio</a>
            <a href="/productos" className="text-gray-700 hover:text-[#7100E4] transition-colors">Productos</a>
            <a href="/contacto" className="text-gray-700 hover:text-[#7100E4] transition-colors">Contacto</a>
          </nav>
          
          {/* User section */}
          <div className="flex-shrink-0">
            {cliente ? (
              <div className="flex items-center gap-2">
                <User className="h-6 w-6 text-[#7100E4]" />
                <span className="text-sm font-medium text-[#7100E4] max-w-[100px] truncate">
                  {cliente.email}
                </span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleLogout} 
                  className="ml-2 text-sm px-3 py-2"
                >
                  Cerrar sesión
                </Button>
              </div>
            ) : (
              <Button 
                variant="outline" 
                onClick={handleLogin}
                className="text-sm px-4 py-2"
              >
                <User className="h-5 w-5 mr-2" /> 
                Iniciar sesión
              </Button>
            )}
          </div>
        </div>

        {/* Mobile Menu Button & User */}
        <div className="flex sm:hidden items-center gap-2">
          {/* Mobile User Section */}
          {cliente ? (
            <div className="flex items-center gap-1">
              <User className="h-5 w-5 text-[#7100E4]" />
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleLogout} 
                className="text-xs px-2 py-1"
              >
                Salir
              </Button>
            </div>
          ) : (
            <Button 
              variant="outline" 
              onClick={handleLogin}
              className="text-xs px-2 py-1"
            >
              <User className="h-4 w-4 mr-1" /> 
              Login
            </Button>
          )}
          
          {/* Hamburger Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2"
            aria-label="Menú"
          >
            {isMenuOpen ? (
              <X className="h-6 w-6 text-[#7100E4]" />
            ) : (
              <Menu className="h-6 w-6 text-[#7100E4]" />
            )}
          </Button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="sm:hidden bg-white border-t border-gray-200 shadow-lg">
          <nav className="flex flex-col py-4 px-4 space-y-4">
            <a 
              href="/" 
              className="text-gray-700 hover:text-[#7100E4] transition-colors py-2 border-b border-gray-100"
              onClick={() => setIsMenuOpen(false)}
            >
              Inicio
            </a>
            <a 
              href="/productos" 
              className="text-gray-700 hover:text-[#7100E4] transition-colors py-2 border-b border-gray-100"
              onClick={() => setIsMenuOpen(false)}
            >
              Productos
            </a>
            <a 
              href="/contacto" 
              className="text-gray-700 hover:text-[#7100E4] transition-colors py-2 border-b border-gray-100"
              onClick={() => setIsMenuOpen(false)}
            >
              Contacto
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
