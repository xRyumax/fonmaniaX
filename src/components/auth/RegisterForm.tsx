"use client"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, UserPlus, Loader2, X } from 'lucide-react';

export function RegisterForm() {
  const [errors, setErrors] = useState({
    nombre: '',
    email: '',
    telefono: '',
    dni: '',
    password: '',
    confirmPassword: ''
  });
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [dni, setDni] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors = { 
      nombre: '', 
      email: '', 
      telefono: '', 
      dni: '',
      password: '', 
      confirmPassword: '' 
    };
    
    if (!nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    } else if (nombre.trim().length < 2) {
      newErrors.nombre = 'El nombre debe tener al menos 2 caracteres';
    }
    
    if (!email) {
      newErrors.email = 'El email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email inválido';
    }
    
    if (!telefono) {
      newErrors.telefono = 'El teléfono es requerido';
    } else if (!/^[0-9]{9}$/.test(telefono)) {
      newErrors.telefono = 'Teléfono debe tener 9 dígitos';
    }

    if (!dni.trim()) {
      newErrors.dni = 'El DNI es requerido';
    } else if (!/^[0-9]{8}$/.test(dni)) {
      newErrors.dni = 'DNI inválido, debe tener 8 dígitos';
    }
    
    if (!password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }
    
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirma tu contraseña';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
    }
    
    setErrors(newErrors);
    return Object.values(newErrors).every(error => !error) && acceptTerms;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      if (!acceptTerms) {
        alert('Debes aceptar los términos y condiciones');
      }
      return;
    }
    
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nombre, email, telefono, dni, password }),
      });

      if (response.ok) {
        const data = await response.json();
        alert('¡Bienvenido a Fonmania! Tu cuenta ha sido creada exitosamente.');
        // Aquí podrías redirigir o limpiar el formulario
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
        className="relative w-full max-w-xl bg-white rounded-3xl p-6 md:p-8 shadow-2xl border border-gray-200 my-4 overflow-hidden"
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
            <UserPlus className="h-8 w-8 md:h-10 md:w-10 text-white" />
          </motion.div>
          <motion.h1 
            className="text-2xl md:text-3xl font-bold text-gray-900 mb-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            ¡Únete a nosotros!
          </motion.h1>
          <motion.p 
            className="text-gray-600 text-base md:text-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            Crea tu cuenta y empieza 🚀
          </motion.p>
        </div>

        <motion.form 
          onSubmit={handleSubmit} 
          className="space-y-3 md:space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <div className="space-y-2">
            <Label htmlFor="nombre" className="text-sm font-medium text-gray-700">
              Nombre Completo
            </Label>
            <div className="relative">
              <Input
                id="nombre"
                type="text"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  if (errors.nombre) setErrors(prev => ({ ...prev, nombre: '' }));
                }}
                className={`h-11 md:h-12 bg-white border border-gray-300 rounded-2xl text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#7100E4] focus:ring-2 focus:ring-[#7100E4]/30 transition-all duration-300 ${
                  errors.nombre 
                    ? 'border-red-400 focus:border-red-400' 
                    : ''
                }`}
                placeholder="Juan Pérez"
              />
            </div>
            {errors.nombre && (
              <motion.p 
                className="text-red-600 text-sm mt-1"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {errors.nombre}
              </motion.p>
            )}
          </div>
      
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
                className={`h-11 md:h-12 bg-white border border-gray-300 rounded-2xl text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#7100E4] focus:ring-2 focus:ring-[#7100E4]/30 transition-all duration-300 ${
                  errors.email 
                    ? 'border-red-400 focus:border-red-400' 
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
            <Label htmlFor="telefono" className="text-sm font-medium text-gray-700">
              Teléfono
            </Label>
            <div className="relative">
              <Input
                id="telefono"
                type="tel"
                value={telefono}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 9);
                  setTelefono(value);
                  if (errors.telefono) setErrors(prev => ({ ...prev, telefono: '' }));
                }}
                className={`h-11 md:h-12 bg-white border border-gray-300 rounded-2xl text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#7100E4] focus:ring-2 focus:ring-[#7100E4]/30 transition-all duration-300 ${
                  errors.telefono 
                    ? 'border-red-400 focus:border-red-400' 
                    : ''
                }`}
                placeholder="987654321"
              />
            </div>
            {errors.telefono && (
              <motion.p 
                className="text-red-600 text-sm mt-1"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {errors.telefono}
              </motion.p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="dni" className="text-sm font-medium text-gray-700">
              DNI
            </Label>
            <div className="relative">
              <Input
                id="dni"
                type="text"
                value={dni}
                onChange={(e) => {
                  setDni(e.target.value);
                  if (errors.dni) setErrors(prev => ({ ...prev, dni: '' }));
                }}
                className={`h-11 md:h-12 bg-white border border-gray-300 rounded-2xl text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#7100E4] focus:ring-2 focus:ring-[#7100E4]/30 transition-all duration-300 ${
                  errors.dni
                    ? 'border-red-400 focus:border-red-400'
                    : ''
                }`}
                placeholder="Tu número de DNI"
                maxLength={8}
              />
            </div>
            {errors.dni && (
              <motion.p
                className="text-red-600 text-sm mt-1"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {errors.dni}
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
                className={`h-11 md:h-12 bg-white border border-gray-300 rounded-2xl text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#7100E4] focus:ring-2 focus:ring-[#7100E4]/30 transition-all duration-300 pr-12 ${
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

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700 flex items-center gap-1">
              Confirmar Contraseña <Lock className="h-4 w-4" />
            </Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: '' }));
                }}
                className={`h-11 md:h-12 bg-white border border-gray-300 rounded-2xl text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-[#7100E4] focus:ring-2 focus:ring-[#7100E4]/30 transition-all duration-300 pr-12 ${
                  errors.confirmPassword 
                    ? 'border-red-400 focus:border-red-400 focus:ring-red-200' 
                    : ''
                }`}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <motion.p 
                className="text-red-600 text-sm mt-1"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {errors.confirmPassword}
              </motion.p>
            )}
          </div>
      
          <div className="flex items-start space-x-3 pt-2">
            <input 
              type="checkbox" 
              id="terms"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-1 rounded border-gray-300 bg-white text-[#7100E4] focus:ring-[#7100E4]" 
            />
            <label htmlFor="terms" className="text-sm text-gray-600 leading-relaxed cursor-pointer">
              Acepto los{' '}
              <button type="button" className="text-[#7100E4] hover:text-[#5A00B8] font-medium underline">
                términos y condiciones
              </button>
              {' '}y la{' '}
              <button type="button" className="text-[#7100E4] hover:text-[#5A00B8] font-medium underline">
                política de privacidad
              </button>
            </label>
          </div>
      
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button 
              type="submit" 
              className="w-full h-11 md:h-12 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 text-base md:text-lg" 
              disabled={isLoading || !acceptTerms}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creando cuenta...
                </>
              ) : (
                <>
                  Crear Cuenta ✨
                </>
              )}
            </Button>
          </motion.div>
      
          {/* Separador */}
          <div className="flex items-center justify-center my-3 md:my-4">
            <div className="w-8 h-1 bg-gray-200 rounded-full"></div>
          </div>

          {/* Enlace para iniciar sesión */}
          <div className="text-center">
            <p className="text-gray-600 text-sm mb-2">
              ¿Ya tienes cuenta?
            </p>
            <button 
              type="button" 
              className="text-[#7100E4] font-bold text-base md:text-lg hover:text-[#5A00B8] transition-colors"
            >
              ¡Iniciar sesión! 🔑
            </button>
          </div>
        </motion.form>
      </motion.div>
    </div>
  );
}
