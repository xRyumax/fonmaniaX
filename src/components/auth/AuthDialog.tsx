"use client"

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';
import { User, UserPlus, LogIn, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type View = "login" | "register"

export function AuthDialog() {
  const [view, setView] = useState<View>("login")
  const isLogin = view === "login"

  return (
    <Dialog>
      <DialogTrigger asChild>
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Button variant="outline" className="bg-transparent border-2 border-white text-white hover:bg-gradient-to-r hover:from-white hover:to-gray-100 hover:text-[#7100E4] transition-all duration-300 shadow-lg hover:shadow-xl">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              <User className="mr-2 h-4 w-4" />
            </motion.div>
            Ingresar
          </Button>
        </motion.div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] bg-gradient-to-br from-white via-gray-50 to-white border-0 shadow-2xl">
        <DialogHeader className="text-center pb-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-4"
          >
            <div className="relative">
              <div className="p-4 bg-gradient-to-r from-[#7100E4] to-[#9333EA] rounded-full shadow-lg">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="h-8 w-8 text-white" />
                </motion.div>
              </div>
              <motion.div
                className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
            <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-[#7100E4] to-[#9333EA] bg-clip-text text-transparent">
              {isLogin ? 'Bienvenido de vuelta' : 'Únete a Fonmania'}
            </DialogTitle>
            <p className="text-gray-600">
              {isLogin ? 'Ingresa a tu cuenta para continuar' : 'Crea tu cuenta y descubre ofertas exclusivas'}
            </p>
          </motion.div>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex bg-gray-100 rounded-xl p-1 relative">
            <motion.div
              className="absolute top-1 bottom-1 bg-white rounded-lg shadow-md"
              animate={{
                left: isLogin ? '4px' : '50%',
                width: 'calc(50% - 4px)'
              }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
            <Button
              variant="ghost"
              onClick={() => setView("login")}
              className={`flex-1 relative z-10 transition-colors duration-200 ${
                isLogin ? 'text-[#7100E4] font-semibold' : 'text-gray-600'
              }`}
            >
              <LogIn className="mr-2 h-4 w-4" />
              Iniciar Sesión
            </Button>
            <Button
              variant="ghost"
              onClick={() => setView("register")}
              className={`flex-1 relative z-10 transition-colors duration-200 ${
                !isLogin ? 'text-[#7100E4] font-semibold' : 'text-gray-600'
              }`}
            >
              <UserPlus className="mr-2 h-4 w-4" />
              Registrarse
            </Button>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={isLogin ? 'login' : 'register'}
              initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isLogin ? 20 : -20 }}
              transition={{ duration: 0.3 }}
            >
              {isLogin ? <LoginForm /> : <RegisterForm />}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="text-center text-sm">
          {isLogin ? (
            <>
              ¿No tienes una cuenta?{" "}
              <Button variant="link" className="p-0 h-auto" onClick={() => setView("register")}>
                Regístrate
              </Button>
            </>
          ) : (
            <>
              ¿Ya tienes una cuenta?{" "}
              <Button variant="link" className="p-0 h-auto" onClick={() => setView("login")}>
                Inicia Sesión
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
