"use client"

import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Store,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  ChevronDown,
  TrendingUp,
  DollarSign,
  UserPlus,
  Package2,
  Clock,
  AlertCircle,
  CheckCircle,
  Loader2,
  Upload,
  Video,
  Radio,
  Image as ImageIcon
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { fetchMe, MeResponse } from '@/lib/auth'
import Image from 'next/image'

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/admin' },
  { icon: Package, label: 'Productos', href: '/admin/products' },
  { icon: ShoppingCart, label: 'Pedidos', href: '/admin/orders' },
  { icon: Users, label: 'Clientes', href: '/admin/customers' },
  { icon: Store, label: 'Inventario', href: '/admin/inventory' },
  { icon: Upload, label: 'Importar Inventario', href: '/admin/inventory/import' },
  { icon: ImageIcon, label: 'Banners', href: '/admin/banners' },
  { icon: Radio, label: 'Live Stream', href: '/admin/livestream' },
  { icon: BarChart3, label: 'Reportes', href: '/admin/reports' },
  { icon: Settings, label: 'Configuración', href: '/admin/settings' },
]

function buildBreadcrumbs(pathname: string) {
  // /admin/products/123 -> [{label: 'Dashboard', href:'/admin'}, {label:'Productos',href:'/admin/products'}, {label:'123', href:''}]
  const parts = pathname.split('/').filter(Boolean)
  const crumbs: { label: string; href?: string }[] = []
  if (parts[0] !== 'admin') return crumbs
  crumbs.push({ label: 'Dashboard', href: '/admin' })
  for (let i = 1; i < parts.length; i++) {
    const href = '/' + parts.slice(0, i + 1).join('/')
    const match = menuItems.find(m => m.href === href)
    const label = match?.label || decodeURIComponent(parts[i]).replace(/\b\w/g, (c) => c.toUpperCase())
    crumbs.push({ label, href: i < parts.length - 1 ? href : undefined })
  }
  return crumbs
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<MeResponse | null>(null)
  const [notifications, setNotifications] = useState(3)
  const [searchQuery, setSearchQuery] = useState('')
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    fetchMe().then(setUser).catch(console.error)
  }, [])

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      localStorage.removeItem('token')
      router.push('/')
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // Implementar búsqueda global
    console.log('Buscando:', searchQuery)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Sidebar Desktop */}
      <motion.aside
        initial={{ x: 0 }}
        animate={{ x: sidebarOpen ? 0 : -280 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed left-0 top-0 z-40 h-screen w-72 bg-gradient-to-b from-indigo-950 via-purple-950 to-slate-900 shadow-2xl hidden lg:block"
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-20 px-6 border-b border-indigo-800/50 bg-gradient-to-r from-indigo-900/50 to-purple-900/50 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="p-3 bg-gradient-to-r from-orange-400 via-orange-500 to-red-500 rounded-2xl shadow-xl">
                  <Package2 className="h-8 w-8 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">Fonmania</h1>
                <p className="text-sm text-indigo-300 font-medium">Panel Admin</p>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const isActive = pathname === item.href || 
                (item.href !== '/admin' && pathname.startsWith(item.href))
              
              return (
                <Link key={item.href} href={item.href}>
                  <motion.div
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                      ${isActive 
                        ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm' 
                        : 'text-white/70 hover:bg-white/10 hover:text-white'
                      }
                    `}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="ml-auto w-1 h-6 bg-gradient-to-b from-yellow-400 to-orange-500 rounded-full"
                      />
                    )}
                  </motion.div>
                </Link>
              )
            })}
          </nav>

          {/* User Info */}
          <div className="p-4 border-t border-white/10">
            <div className="flex items-center gap-3 p-3 bg-white/10 rounded-xl backdrop-blur-sm">
              <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold">
                  {user?.name?.charAt(0).toUpperCase() || 'A'}
                </span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white">{user?.name || 'Admin'}</p>
                <p className="text-xs text-white/60">{user?.role || 'Administrador'}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-white/70 hover:text-white hover:bg-white/10"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 z-50 h-screen w-72 bg-gradient-to-b from-indigo-900 via-purple-900 to-indigo-900 shadow-2xl lg:hidden"
            >
              {/* Same content as desktop sidebar */}
              <div className="flex flex-col h-full">
                <div className="p-6 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                      <Package2 className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h1 className="text-xl font-bold text-white">Fonmania</h1>
                      <p className="text-xs text-white/60">Panel Admin</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-white"
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                  {menuItems.map((item) => {
                    const isActive = pathname === item.href || 
                      (item.href !== '/admin' && pathname.startsWith(item.href))
                    
                    return (
                      <Link key={item.href} href={item.href}>
                        <motion.div
                          whileHover={{ scale: 1.02, x: 4 }}
                          whileTap={{ scale: 0.98 }}
                          className={`
                            flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                            ${isActive 
                              ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm' 
                              : 'text-white/70 hover:bg-white/10 hover:text-white'
                            }
                          `}
                        >
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium">{item.label}</span>
                          {isActive && (
                            <motion.div
                              layoutId="activeIndicator"
                              className="ml-auto w-1 h-6 bg-gradient-to-b from-yellow-400 to-orange-500 rounded-full"
                            />
                          )}
                        </motion.div>
                      </Link>
                    )
                  })}
                </nav>

                <div className="p-4 border-t border-white/10">
                  <div className="flex items-center gap-3 p-3 bg-white/10 rounded-xl backdrop-blur-sm">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold">
                        {user?.name?.charAt(0).toUpperCase() || 'A'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{user?.name || 'Admin'}</p>
                      <p className="text-xs text-white/60">{user?.role || 'Administrador'}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleLogout}
                      className="text-white/70 hover:text-white hover:bg-white/10"
                    >
                      <LogOut className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-72' : 'lg:ml-0'}`}>
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200">
          <div className="flex items-center justify-between px-4 lg:px-8 py-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden"
              >
                <Menu className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="hidden lg:flex"
              >
                <Menu className="w-5 h-5" />
              </Button>
              
              {/* Search Bar */}
              <form onSubmit={handleSearch} className="hidden md:flex items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Buscar productos, clientes, pedidos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 w-80 bg-gray-50 border-gray-200 rounded-xl focus:bg-white"
                  />
                </div>
              </form>
            </div>

            <div className="flex items-center gap-3">
              {/* Notifications */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <Bell className="w-5 h-5 text-gray-600" />
                {notifications > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {notifications}
                  </span>
                )}
              </motion.button>

              {/* Quick Stats */}
              <div className="hidden xl:flex items-center gap-4 px-4 py-2 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-gray-700">Ventas Hoy:</span>
                  <span className="text-sm font-bold text-green-600">S/. 2,450</span>
                </div>
                <div className="w-px h-4 bg-gray-300" />
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">Pedidos:</span>
                  <span className="text-sm font-bold text-blue-600">12</span>
                </div>
              </div>

              {/* Quick Action */}
              {pathname.startsWith('/admin/products') && !pathname.endsWith('/new') && (
                <Link href="/admin/products/new">
                  <Button size="sm" className="bg-indigo-600 text-white hover:bg-indigo-700">Nuevo Producto</Button>
                </Link>
              )}
            </div>
          </div>
          {/* Breadcrumbs */}
          <div className="px-4 lg:px-8 pb-3 text-sm text-gray-600">
            <nav className="flex items-center gap-2">
              {buildBreadcrumbs(pathname).map((c, idx, arr) => (
                <span key={idx} className="flex items-center gap-2">
                  {c.href ? (
                    <Link href={c.href} className="hover:text-gray-900 hover:underline">{c.label}</Link>
                  ) : (
                    <span className="text-gray-800 font-medium">{c.label}</span>
                  )}
                  {idx < arr.length - 1 && <span className="text-gray-400">/</span>}
                </span>
              ))}
            </nav>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
