"use client";

import { Search, Store, MapPin, Wrench, CreditCard, Heart, ShoppingCart, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function Header() {
  const [cliente, setCliente] = useState(null);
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
    <header className="flex items-center justify-between py-4 bg-white shadow-md px-4">
      <div className="w-40 sm:w-56 md:w-64 lg:w-72 xl:w-80 2xl:w-96">
        <Image src="/logo.svg" alt="Logo Fonmania" width={800} height={384} priority className="w-full h-auto" />
      </div>
      <div>
        {cliente ? (
          <div className="flex items-center gap-2">
            <User className="h-6 w-6 text-[#7100E4]" />
            <span className="text-sm font-medium text-[#7100E4]">{cliente.email}</span>
            <Button variant="outline" size="sm" onClick={handleLogout} className="ml-2">Cerrar sesión</Button>
          </div>
        ) : (
          <Button variant="outline" onClick={handleLogin}>
            <User className="h-5 w-5 mr-2" /> Iniciar sesión
          </Button>
        )}
      </div>
    </header>
  );
}
