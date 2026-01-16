"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { ArrowLeft, Save, Image as ImageIcon } from 'lucide-react'
import Image from 'next/image'

export default function NuevoBannerPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    imagen: '',
    enlace: '',
    orden: 0,
    activo: true,
    fechaInicio: '',
    fechaFin: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/admin/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (res.ok) {
        router.push('/admin/banners')
      } else {
        const error = await res.json()
        alert(error.error || 'Error al crear banner')
      }
    } catch (error) {
      console.error('Error creating banner:', error)
      alert('Error al crear banner')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </Button>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
            Nuevo Banner
          </h1>
          <p className="text-gray-600 mt-1">
            Crea un nuevo banner publicitario
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Información Básica */}
        <Card>
          <CardHeader>
            <CardTitle>Información Básica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="titulo">Título *</Label>
              <Input
                id="titulo"
                value={formData.titulo}
                onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                placeholder="Ej: Oferta Especial Samsung Galaxy"
                required
              />
            </div>

            <div>
              <Label htmlFor="descripcion">Descripción</Label>
              <Textarea
                id="descripcion"
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                placeholder="Descripción opcional del banner"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Imagen */}
        <Card>
          <CardHeader>
            <CardTitle>Imagen</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="imagen">URL de la Imagen *</Label>
              <Input
                id="imagen"
                type="url"
                value={formData.imagen}
                onChange={(e) => setFormData({ ...formData, imagen: e.target.value })}
                placeholder="https://ejemplo.com/imagen.jpg"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Recomendado: 1920x600px (formato 16:5)
              </p>
            </div>

            {/* Preview */}
            {formData.imagen && (
              <div className="border rounded-lg overflow-hidden">
                <div className="relative w-full h-48 bg-gray-100">
                  <Image
                    src={formData.imagen}
                    alt="Preview"
                    fill
                    className="object-cover"
                    onError={() => {
                      // Handle image error
                    }}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Enlace y Orden */}
        <Card>
          <CardHeader>
            <CardTitle>Configuración</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="enlace">Enlace (URL de destino)</Label>
              <Input
                id="enlace"
                type="url"
                value={formData.enlace}
                onChange={(e) => setFormData({ ...formData, enlace: e.target.value })}
                placeholder="https://ejemplo.com/oferta"
              />
              <p className="text-xs text-gray-500 mt-1">
                URL a la que redirige al hacer click en el banner
              </p>
            </div>

            <div>
              <Label htmlFor="orden">Orden de visualización</Label>
              <Input
                id="orden"
                type="number"
                value={formData.orden}
                onChange={(e) => setFormData({ ...formData, orden: parseInt(e.target.value) || 0 })}
                min="0"
              />
              <p className="text-xs text-gray-500 mt-1">
                Menor número = mayor prioridad (0 es el primero)
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="activo">Estado</Label>
                <p className="text-xs text-gray-500">
                  Activar o desactivar el banner
                </p>
              </div>
              <Switch
                id="activo"
                checked={formData.activo}
                onCheckedChange={(checked: boolean) => setFormData({ ...formData, activo: checked })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Programación */}
        <Card>
          <CardHeader>
            <CardTitle>Programación (Opcional)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="fechaInicio">Fecha de inicio</Label>
              <Input
                id="fechaInicio"
                type="datetime-local"
                value={formData.fechaInicio}
                onChange={(e) => setFormData({ ...formData, fechaInicio: e.target.value })}
              />
              <p className="text-xs text-gray-500 mt-1">
                El banner se mostrará a partir de esta fecha
              </p>
            </div>

            <div>
              <Label htmlFor="fechaFin">Fecha de fin</Label>
              <Input
                id="fechaFin"
                type="datetime-local"
                value={formData.fechaFin}
                onChange={(e) => setFormData({ ...formData, fechaFin: e.target.value })}
              />
              <p className="text-xs text-gray-500 mt-1">
                El banner dejará de mostrarse después de esta fecha
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Guardando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Crear Banner
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
