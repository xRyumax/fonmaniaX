"use client"

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  Image as ImageIcon,
  Calendar,
  Link as LinkIcon,
  ArrowUp,
  ArrowDown
} from 'lucide-react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

type Banner = {
  id: string
  titulo: string
  descripcion: string | null
  imagen: string
  enlace: string | null
  orden: number
  activo: boolean
  fechaInicio: string | null
  fechaFin: string | null
  creadoEn: string
}

export default function BannersPage() {
  const router = useRouter()
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all')

  useEffect(() => {
    loadBanners()
  }, [])

  const loadBanners = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/admin/banners')
      if (res.ok) {
        const data = await res.json()
        setBanners(data)
      }
    } catch (error) {
      console.error('Error loading banners:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleActivo = async (id: string, activo: boolean) => {
    try {
      const res = await fetch(`/api/admin/banners/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activo: !activo })
      })
      
      if (res.ok) {
        loadBanners()
      }
    } catch (error) {
      console.error('Error toggling banner:', error)
    }
  }

  const deleteBanner = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este banner?')) return

    try {
      const res = await fetch(`/api/admin/banners/${id}`, {
        method: 'DELETE'
      })
      
      if (res.ok) {
        loadBanners()
      }
    } catch (error) {
      console.error('Error deleting banner:', error)
    }
  }

  const updateOrden = async (id: string, newOrden: number) => {
    try {
      const res = await fetch(`/api/admin/banners/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orden: newOrden })
      })
      
      if (res.ok) {
        loadBanners()
      }
    } catch (error) {
      console.error('Error updating orden:', error)
    }
  }

  const filteredBanners = banners.filter(b => {
    if (filter === 'active') return b.activo
    if (filter === 'inactive') return !b.activo
    return true
  })

  const isExpired = (banner: Banner) => {
    if (!banner.fechaFin) return false
    return new Date(banner.fechaFin) < new Date()
  }

  const isScheduled = (banner: Banner) => {
    if (!banner.fechaInicio) return false
    return new Date(banner.fechaInicio) > new Date()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando banners...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
            Gestión de Banners
          </h1>
          <p className="text-gray-600 mt-1">
            Administra la publicidad del sitio web
          </p>
        </div>
        <Button
          onClick={() => router.push('/admin/banners/nuevo')}
          className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Banner
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-2">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
              size="sm"
            >
              Todos ({banners.length})
            </Button>
            <Button
              variant={filter === 'active' ? 'default' : 'outline'}
              onClick={() => setFilter('active')}
              size="sm"
            >
              Activos ({banners.filter(b => b.activo).length})
            </Button>
            <Button
              variant={filter === 'inactive' ? 'default' : 'outline'}
              onClick={() => setFilter('inactive')}
              size="sm"
            >
              Inactivos ({banners.filter(b => !b.activo).length})
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Banners List */}
      {filteredBanners.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              No hay banners
            </h3>
            <p className="text-gray-500 mb-4">
              Crea tu primer banner publicitario
            </p>
            <Button onClick={() => router.push('/admin/banners/nuevo')}>
              <Plus className="w-4 h-4 mr-2" />
              Crear Banner
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredBanners.map((banner, index) => (
            <motion.div
              key={banner.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="flex">
                  {/* Image Preview */}
                  <div className="w-48 h-32 relative bg-gray-100 flex-shrink-0">
                    {banner.imagen ? (
                      <Image
                        src={banner.imagen}
                        alt={banner.titulo}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <ImageIcon className="w-12 h-12 text-gray-300" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-semibold">{banner.titulo}</h3>
                          <Badge variant={banner.activo ? 'default' : 'secondary'}>
                            {banner.activo ? 'Activo' : 'Inactivo'}
                          </Badge>
                          {isExpired(banner) && (
                            <Badge variant="destructive">Expirado</Badge>
                          )}
                          {isScheduled(banner) && (
                            <Badge variant="outline">Programado</Badge>
                          )}
                        </div>
                        {banner.descripcion && (
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {banner.descripcion}
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 ml-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleActivo(banner.id, banner.activo)}
                          title={banner.activo ? 'Desactivar' : 'Activar'}
                        >
                          {banner.activo ? (
                            <Eye className="w-4 h-4" />
                          ) : (
                            <EyeOff className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => router.push(`/admin/banners/${banner.id}`)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteBanner(banner.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Meta Info */}
                    <div className="flex gap-4 text-xs text-gray-500 mt-2">
                      <div className="flex items-center gap-1">
                        <span className="font-semibold">Orden:</span>
                        <span>{banner.orden}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-5 w-5 p-0"
                          onClick={() => updateOrden(banner.id, banner.orden - 1)}
                          disabled={banner.orden === 0}
                        >
                          <ArrowUp className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-5 w-5 p-0"
                          onClick={() => updateOrden(banner.id, banner.orden + 1)}
                        >
                          <ArrowDown className="w-3 h-3" />
                        </Button>
                      </div>
                      {banner.enlace && (
                        <div className="flex items-center gap-1">
                          <LinkIcon className="w-3 h-3" />
                          <a 
                            href={banner.enlace} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="hover:underline truncate max-w-xs"
                          >
                            {banner.enlace}
                          </a>
                        </div>
                      )}
                      {(banner.fechaInicio || banner.fechaFin) && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {banner.fechaInicio && (
                            <span>Desde: {new Date(banner.fechaInicio).toLocaleDateString()}</span>
                          )}
                          {banner.fechaFin && (
                            <span>Hasta: {new Date(banner.fechaFin).toLocaleDateString()}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
