"use client"

import { useState } from 'react';
 
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, Loader2, User, X } from 'lucide-react';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [success, setSuccess] = useState('');

  const validateForm = () => {
    const newErrors = { email: '', password: '' };
    
    if (!email) {
      newErrors.email = 'El email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email inválido';
    }
    
    if (!password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }
    
    setErrors(newErrors);
    return !newErrors.email && !newErrors.password;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        try { localStorage.setItem('token', data.token); } catch {}

        // Intentar redirigir respetando el parámetro ?next= de la URL actual
        const params = new URLSearchParams(window.location.search);
        const next = params.get('next');
        if (next && next.startsWith('/')) {
          window.location.href = next;
          return;
        }

        // Decodificar el JWT para obtener el rol
        try {
          const tokenParts = data.token.split('.');
          if (tokenParts.length === 3) {
            const payload = JSON.parse(atob(tokenParts[1]));
            // Redirigir según el rol
            if (payload.role === 'ADMIN' || payload.role === 'SUPERVISOR' || payload.role === 'VENDEDOR') {
              window.location.href = '/admin';
            } else {
              window.location.href = '/account';
            }
          } else {
            window.location.href = '/account';
          }
        } catch {
          // Si hay error decodificando, redirigir a account por defecto
          window.location.href = '/account';
        }
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.error}`);
      }
    } catch (error) {
      alert('Error de conexión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-transparent p-4 overflow-auto">
      <motion.div 
        className="relative w-full max-w-lg bg-white rounded-3xl p-8 md:p-10 shadow-2xl border border-gray-200 my-4 overflow-hidden min-h-[600px]"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Botón cerrar */}
        <div className="flex justify-end mb-4">
          <button className="text-gray-500 hover:text-gray-700 transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Avatar y mensaje de bienvenida */}
        <div className="text-center mb-6">
          <motion.div 
            className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            <User className="h-8 w-8 md:h-10 md:w-10 text-white" />
          </motion.div>
          <motion.h1 
            className="text-2xl md:text-3xl font-bold text-gray-900 mb-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            ¡Bienvenido!
          </motion.h1>
          <motion.p 
            className="text-gray-600 text-base md:text-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            Inicia sesión para continuar 💜
          </motion.p>
        </div>

        <motion.form 
          onSubmit={handleSubmit} 
          className="space-y-6 md:space-y-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-gray-700">
              Email
            </Label>
            <div className="relative">
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
                }}
                className={`h-12 md:h-14 bg-white border border-gray-300 rounded-2xl text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#7100E4] focus:ring-2 focus:ring-[#7100E4]/30 transition-all duration-300 ${
                  errors.email 
                    ? 'border-red-400 focus:border-red-400 focus:ring-red-200' 
                    : ''
                }`}
                placeholder="tu@email.com"
              />
            </div>
            {errors.email && (
              <motion.p 
                className="text-red-600 text-sm mt-1"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {errors.email}
              </motion.p>
            )}
          </div>
      
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-medium text-gray-700 flex items-center gap-1">
              Contraseña Secreta <Lock className="h-4 w-4" />
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors(prev => ({ ...prev, password: '' }));
                }}
                className={`h-12 md:h-14 bg-white border border-gray-300 rounded-2xl text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#7100E4] focus:ring-2 focus:ring-[#7100E4]/30 transition-all duration-300 pr-12 ${
                  errors.password 
                    ? 'border-red-400 focus:border-red-400 focus:ring-red-200' 
                    : ''
                }`}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {errors.password && (
              <motion.p 
                className="text-red-600 text-sm mt-1"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {errors.password}
              </motion.p>
            )}
          </div>
      

      
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button 
              type="submit" 
              className="w-full h-12 md:h-14 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 text-base md:text-lg" 
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                  Iniciando Sesión...
                </>
              ) : (
                <>
                  Iniciar Sesión ✨
                </>
              )}
            </Button>
          </motion.div>
      
          {/* Separador */}
          <div className="flex items-center justify-center my-4 md:my-6">
            <div className="w-8 h-1 bg-gray-200 rounded-full"></div>
          </div>

          {/* Enlace para crear cuenta */}
          <div className="text-center">
            <p className="text-gray-600 text-sm mb-2">
              ¿No tienes cuenta aún?
            </p>
            <button 
              type="button" 
              className="text-[#7100E4] font-bold text-base md:text-lg hover:text-[#5A00B8] transition-colors"
            >
              ¡Crear cuenta! ✨
            </button>
          </div>
        </motion.form>
      </motion.div>
    </div>
  );
}
