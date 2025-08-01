"use client"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, UserPlus, Loader2, Phone } from 'lucide-react';

export function RegisterForm() {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    dni: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <motion.form 
      onSubmit={handleSubmit} 
      className="space-y-5"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="space-y-2">
        <Label htmlFor="nombre" className="text-sm font-semibold text-gray-700">
          Nombre Completo
        </Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            id="nombre"
            type="text"
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value);
              if (errors.nombre) setErrors(prev => ({ ...prev, nombre: '' }));
            }}
            className={`pl-10 h-12 border-2 rounded-xl transition-all duration-300 focus:ring-2 focus:ring-[#7100E4]/20 ${
              errors.nombre 
                ? 'border-red-300 focus:border-red-500' 
                : 'border-gray-200 focus:border-[#7100E4]'
            }`}
            placeholder="Juan Pérez"
          />
        </div>
        {errors.nombre && (
          <motion.p 
            className="text-red-500 text-sm mt-1"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.nombre}
          </motion.p>
        )}
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-semibold text-gray-700">
          Correo Electrónico
        </Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
            }}
            className={`pl-10 h-12 border-2 rounded-xl transition-all duration-300 focus:ring-2 focus:ring-[#7100E4]/20 ${
              errors.email 
                ? 'border-red-300 focus:border-red-500' 
                : 'border-gray-200 focus:border-[#7100E4]'
            }`}
            placeholder="tu@email.com"
          />
        </div>
        {errors.email && (
          <motion.p 
            className="text-red-500 text-sm mt-1"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.email}
          </motion.p>
        )}
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="telefono" className="text-sm font-semibold text-gray-700">
          Teléfono
        </Label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            id="telefono"
            type="tel"
            value={telefono}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '').slice(0, 9);
              setTelefono(value);
              if (errors.telefono) setErrors(prev => ({ ...prev, telefono: '' }));
            }}
            className={`pl-10 h-12 border-2 rounded-xl transition-all duration-300 focus:ring-2 focus:ring-[#7100E4]/20 ${
              errors.telefono 
                ? 'border-red-300 focus:border-red-500' 
                : 'border-gray-200 focus:border-[#7100E4]'
            }`}
            placeholder="987654321"
          />
        </div>
        {errors.telefono && (
          <motion.p 
            className="text-red-500 text-sm mt-1"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.telefono}
          </motion.p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="dni" className="text-sm font-semibold text-gray-700">
          DNI
        </Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            id="dni"
            type="text"
            value={dni}
            onChange={(e) => {
              setDni(e.target.value);
              if (errors.dni) setErrors(prev => ({ ...prev, dni: '' }));
            }}
            className={`pl-10 pr-4 h-12 border-2 rounded-xl transition-all duration-300 focus:ring-2 focus:ring-[#7100E4]/20 ${
              errors.dni
                ? 'border-red-300 focus:border-red-500'
                : 'border-gray-200 focus:border-[#7100E4]'
            }`}
            placeholder="Tu número de DNI"
            maxLength={8}
          />
        </div>
        {errors.dni && (
          <motion.p
            className="text-red-500 text-sm mt-1"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.dni}
          </motion.p>
        )}
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="password" className="text-sm font-semibold text-gray-700">
          Contraseña
        </Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors(prev => ({ ...prev, password: '' }));
            }}
            className={`pl-10 pr-12 h-12 border-2 rounded-xl transition-all duration-300 focus:ring-2 focus:ring-[#7100E4]/20 ${
              errors.password 
                ? 'border-red-300 focus:border-red-500' 
                : 'border-gray-200 focus:border-[#7100E4]'
            }`}
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
        {errors.password && (
          <motion.p 
            className="text-red-500 text-sm mt-1"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.password}
          </motion.p>
        )}
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="confirmPassword" className="text-sm font-semibold text-gray-700">
          Confirmar Contraseña
        </Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            id="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: '' }));
            }}
            className={`pl-10 pr-12 h-12 border-2 rounded-xl transition-all duration-300 focus:ring-2 focus:ring-[#7100E4]/20 ${
              errors.confirmPassword 
                ? 'border-red-300 focus:border-red-500' 
                : 'border-gray-200 focus:border-[#7100E4]'
            }`}
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
        {errors.confirmPassword && (
          <motion.p 
            className="text-red-500 text-sm mt-1"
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
          className="mt-1 rounded border-gray-300 text-[#7100E4] focus:ring-[#7100E4]" 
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
          className="w-full h-12 bg-gradient-to-r from-[#7100E4] to-[#9333EA] hover:from-[#5A00B8] hover:to-[#7C3AED] text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300" 
          disabled={isLoading || !acceptTerms}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Creando cuenta...
            </>
          ) : (
            <>
              <UserPlus className="mr-2 h-5 w-5" />
              Crear Cuenta
            </>
          )}
        </Button>
      </motion.div>
      
      <div className="text-center">
        <p className="text-gray-600 text-sm">
          ¿Ya tienes cuenta? 
          <span className="text-[#7100E4] font-semibold">¡Inicia sesión y continúa comprando!</span>
        </p>
      </div>
    </motion.form>
  );
}
