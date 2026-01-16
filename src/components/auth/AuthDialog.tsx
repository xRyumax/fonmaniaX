"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { User, UserPlus, LogIn, LogOut, Eye, EyeOff, Lock, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

type View = "login" | "register"

// Modern Login Form
function ModernLoginForm({ onSuccess, onSwitchToRegister }: { onSuccess: () => void, onSwitchToRegister: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const endpoint = isAdmin ? '/api/auth/admin/login' : '/api/auth/login'
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (response.ok) {
        localStorage.setItem('token', data.token)
        
        // Decodificar el JWT para obtener el rol y redirigir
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
            return; // No llamar onSuccess() si redirigimos
          }
        } catch (err) {
          console.error('Error decodificando token:', err);
        }
        
        onSuccess()
      } else {
        setError(data.error || 'Error al iniciar sesión')
      }
    } catch (error) {
      setError('Error de conexión')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div 
      className="w-full max-w-sm bg-white/10 backdrop-blur-lg rounded-3xl p-6 shadow-2xl border border-white/20 overflow-hidden min-h-[500px]"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Avatar y mensaje de bienvenida */}
      <div className="text-center mb-6">
        <motion.div 
          className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        >
          <User className="h-8 w-8 text-white" />
        </motion.div>
        <motion.h1 
          className="text-2xl font-bold text-white mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          ¡Bienvenido!
        </motion.h1>
        <motion.p 
          className="text-white/80 text-base"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          Inicia sesión para continuar 💜
        </motion.p>
      </div>

      <motion.form 
        onSubmit={handleSubmit} 
        className="space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-3 bg-red-400/20 border border-red-400/30 rounded-2xl text-red-300 text-sm"
          >
            {error}
          </motion.div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium text-white/90">
            Email
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-12 bg-white/10 border border-white/20 rounded-2xl text-white placeholder:text-white/50 focus:bg-white/15 focus:border-white/40 transition-all duration-300"
            placeholder="tu@email.com"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-medium text-white/90 flex items-center gap-1">
            Contraseña Secreta <Lock className="h-4 w-4" />
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 bg-white/10 border border-white/20 rounded-2xl text-white placeholder:text-white/50 focus:bg-white/15 focus:border-white/40 transition-all duration-300 pr-12"
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white transition-colors"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Modo administrador */}
        <div className="flex items-center justify-between mb-2">
          <label className="flex items-center gap-2 text-white/80 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-white/30 bg-transparent"
              checked={isAdmin}
              onChange={(e) => setIsAdmin(e.target.checked)}
            />
            Soy administrador
          </label>
        </div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 text-base"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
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
        <div className="flex items-center justify-center my-4">
          <div className="w-8 h-1 bg-white/30 rounded-full"></div>
        </div>

        {/* Enlace para crear cuenta */}
        <div className="text-center">
          <p className="text-white/80 text-sm mb-2">
            ¿No tienes cuenta aún?
          </p>
          <button 
            type="button" 
            onClick={onSwitchToRegister}
            className="text-yellow-400 font-bold text-base hover:text-yellow-300 transition-colors"
          >
            ¡Crear cuenta! ✨
          </button>
        </div>
      </motion.form>
    </motion.div>
  )
}

// Modern Register Form
function ModernRegisterForm({ onSuccess, onSwitchToLogin }: { onSuccess: () => void, onSwitchToLogin: () => void }) {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    dni: '',
    password: '',
    confirmPassword: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden')
      setIsLoading(false)
      return
    }

    if (!acceptTerms) {
      setError('Debes aceptar los términos y condiciones')
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: formData.nombre,
          email: formData.email,
          dni: formData.dni,
          password: formData.password
        })
      })

      const data = await response.json()

      if (response.ok) {
        localStorage.setItem('token', data.token)
        onSuccess()
      } else {
        setError(data.error || 'Error al registrarse')
      }
    } catch (error) {
      setError('Error de conexión')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div 
      className="w-full max-w-sm bg-white/10 backdrop-blur-lg rounded-3xl p-6 shadow-2xl border border-white/20 overflow-y-auto max-h-[90vh]"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Avatar y mensaje de bienvenida */}
      <div className="text-center mb-6">
        <motion.div 
          className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        >
          <UserPlus className="h-8 w-8 text-white" />
        </motion.div>
        <motion.h1 
          className="text-2xl font-bold text-white mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          ¡Únete a nosotros!
        </motion.h1>
        <motion.p 
          className="text-white/80 text-base"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          Crea tu cuenta y empieza 🚀
        </motion.p>
      </div>

      <motion.form 
        onSubmit={handleSubmit} 
        className="space-y-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-3 bg-red-400/20 border border-red-400/30 rounded-2xl text-red-300 text-sm"
          >
            {error}
          </motion.div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="nombre" className="text-sm font-medium text-white/90">
              Nombre
            </Label>
            <Input
              id="nombre"
              type="text"
              value={formData.nombre}
              onChange={(e) => handleInputChange('nombre', e.target.value)}
              className="h-11 bg-white/10 border border-white/20 rounded-2xl text-white placeholder:text-white/50 focus:bg-white/15 focus:border-white/40 transition-all duration-300"
              placeholder="Tu nombre"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dni" className="text-sm font-medium text-white/90">
              DNI
            </Label>
            <Input
              id="dni"
              type="text"
              value={formData.dni}
              onChange={(e) => handleInputChange('dni', e.target.value)}
              className="h-11 bg-white/10 border border-white/20 rounded-2xl text-white placeholder:text-white/50 focus:bg-white/15 focus:border-white/40 transition-all duration-300"
              placeholder="12345678"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-email" className="text-sm font-medium text-white/90">
            Email
          </Label>
          <Input
            id="register-email"
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            className="h-11 bg-white/10 border border-white/20 rounded-2xl text-white placeholder:text-white/50 focus:bg-white/15 focus:border-white/40 transition-all duration-300"
            placeholder="tu@email.com"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-password" className="text-sm font-medium text-white/90 flex items-center gap-1">
            Contraseña Secreta <Lock className="h-4 w-4" />
          </Label>
          <div className="relative">
            <Input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              className="h-11 bg-white/10 border border-white/20 rounded-2xl text-white placeholder:text-white/50 focus:bg-white/15 focus:border-white/40 transition-all duration-300 pr-12"
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white transition-colors"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirm-password" className="text-sm font-medium text-white/90 flex items-center gap-1">
            Confirmar Contraseña <Lock className="h-4 w-4" />
          </Label>
          <div className="relative">
            <Input
              id="confirm-password"
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              className="h-11 bg-white/10 border border-white/20 rounded-2xl text-white placeholder:text-white/50 focus:bg-white/15 focus:border-white/40 transition-all duration-300 pr-12"
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white transition-colors"
            >
              {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div className="flex items-start space-x-3 pt-2">
          <input 
            type="checkbox" 
            id="terms"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
          />
          <label htmlFor="terms" className="text-sm text-white/80">
            Acepto los <a href="#" className="font-bold text-yellow-400 hover:underline">Términos y Condiciones</a>
          </label>
        </div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="pt-2"
        >
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 text-base"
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
        <div className="flex items-center justify-center my-3">
          <div className="w-8 h-1 bg-white/30 rounded-full"></div>
        </div>

        {/* Enlace para iniciar sesión */}
        <div className="text-center">
          <p className="text-white/80 text-sm mb-2">
            ¿Ya tienes una cuenta?
          </p>
          <button 
            type="button" 
            onClick={onSwitchToLogin}
            className="text-yellow-400 font-bold text-base hover:text-yellow-300 transition-colors"
          >
            ¡Inicia Sesión! ✨
          </button>
        </div>
      </motion.form>
    </motion.div>
  )
}


export function AuthDialog() {
  const [view, setView] = useState<View>("login")
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()
  const isLogin = view === "login"

  // Check authentication status
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token')
      setIsAuthenticated(!!token)
    }
    
    checkAuth()
    
    // Listen for storage changes (login/logout from other tabs)
    window.addEventListener('storage', checkAuth)
    
    return () => {
      window.removeEventListener('storage', checkAuth)
    }
  }, [])

  const handleAuthSuccess = () => {
    setIsAuthenticated(true)
    setIsOpen(false)
    router.refresh()
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('rememberMe')
    setIsAuthenticated(false)
    router.refresh()
  }

  if (isAuthenticated) {
    return (
      <Button
        onClick={handleLogout}
        variant="outline"
        className="flex items-center gap-2 text-gray-700 hover:text-red-600 hover:border-red-300"
      >
        <LogOut className="h-4 w-4" />
        Cerrar Sesión
      </Button>
    )
  }

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-gradient-to-r from-[#7100E4] to-[#9333EA] hover:from-[#5A00B8] hover:to-[#7C3AED] text-white font-semibold rounded-lg transition-all duration-300"
      >
        <LogIn className="h-4 w-4" />
        Iniciar Sesión
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="bg-transparent border-none p-0 w-auto max-w-none">
        <DialogDescription className="sr-only">Contenido del diálogo de autenticación, que puede ser para iniciar sesión o para registrarse.</DialogDescription>
                    <VisuallyHidden>
            <DialogTitle>Autenticación de Usuario</DialogTitle>
            <DialogDescription>
              Formulario para iniciar sesión o registrar una nueva cuenta.
            </DialogDescription>
          </VisuallyHidden>
          <AnimatePresence mode="wait">
            {isLogin ? (
              <ModernLoginForm 
                key="login"
                onSuccess={handleAuthSuccess}
                onSwitchToRegister={() => setView("register")}
              />
            ) : (
              <ModernRegisterForm 
                key="register"
                onSuccess={handleAuthSuccess}
                onSwitchToLogin={() => setView("login")}
              />
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </>
  )
}
