"use client"

import { useEffect, useMemo, useState, useCallback } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { fetchMe, MeResponse } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  MoreHorizontal, 
  PlusCircle, 
  Search, 
  AlertCircle, 
  Filter, 
  ListFilter, 
  Loader2, 
  Trash2,
  Package,
  Smartphone,
  Headphones,
  Edit,
  Eye,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Download,
  Upload,
  Grid3X3,
  List,
  SlidersHorizontal,
  Save
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

type ProductRow = {
  id: string
  nombre: string
  tipo: 'CELULAR' | 'ACCESORIO'
  precio: number
  marca: string
  imagen: string | null
  stock: number
}

type ApiResponse = {
  total: number
  skip: number
  take: number
  items: ProductRow[]
}

const PAGE_SIZE = 10

export default function AdminProductsPage() {
  // Auth state
  const [me, setMe] = useState<MeResponse | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(0)
  const [data, setData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // Filtros avanzados
  const [advOpen, setAdvOpen] = useState(false)
  const [fCodigo, setFCodigo] = useState('')
  const [fNombre, setFNombre] = useState('')
  const [fMarca, setFMarca] = useState('')
  const [fTipo, setFTipo] = useState<'CELULAR' | 'ACCESORIO' | ''>('')
  const [fStockBajo, setFStockBajo] = useState(false)
  const [fPrecioMin, setFPrecioMin] = useState('')
  const [fPrecioMax, setFPrecioMax] = useState('')

  // Quick Stock Adjust modal state
  const [stockOpen, setStockOpen] = useState(false)
  const [stockLoading, setStockLoading] = useState(false)
  const [stockErr, setStockErr] = useState('')
  const [stockOk, setStockOk] = useState('')
  const [stores, setStores] = useState<Array<{ id: string; nombre: string }>>([])
  const [selectedProduct, setSelectedProduct] = useState<ProductRow | null>(null)
  const [selectedStoreId, setSelectedStoreId] = useState('')
  const [cantidad, setCantidad] = useState('0')
  const [stockMinimo, setStockMinimo] = useState('5')
  // Delete modal state
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteErr, setDeleteErr] = useState('')
  const [productToDelete, setProductToDelete] = useState<ProductRow | null>(null)

  const currency = useMemo(() => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }), [])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      params.set('take', String(PAGE_SIZE))
      params.set('skip', String(page * PAGE_SIZE))
      if (searchTerm.trim()) params.set('q', searchTerm.trim())
      if (fCodigo.trim()) params.set('codigo', fCodigo.trim())
      if (fNombre.trim()) params.set('nombre', fNombre.trim())
      if (fMarca.trim()) params.set('marca', fMarca.trim())
      if (fTipo) params.set('tipo', fTipo)
      if (fStockBajo) params.set('stockBajo', '1')
      if (fPrecioMin.trim()) params.set('precioMin', fPrecioMin.trim())
      if (fPrecioMax.trim()) params.set('precioMax', fPrecioMax.trim())
      const res = await fetch(`/api/admin/products?${params.toString()}`, { cache: 'no-store' })
      if (!res.ok) throw new Error(`Error ${res.status}: No se pudo cargar los productos.`)
      const json = (await res.json()) as ApiResponse
      
      // Filtrar elementos duplicados por ID
      const uniqueItems = json.items.filter((item, index, self) => 
        index === self.findIndex(t => t.id === item.id)
      )
      
      setData({
        ...json,
        items: uniqueItems
      })
    } catch (e: any) {
      setError(e.message || 'Ocurrió un error inesperado.')
    } finally {
      setLoading(false)
    }
  }, [page, searchTerm, fCodigo, fNombre, fMarca, fTipo, fStockBajo, fPrecioMin, fPrecioMax])

  useEffect(() => {
    const loadUser = async () => {
      try {
        const resp = await fetchMe()
        setMe(resp)
        if (resp?.role === 'ADMIN') {
          await fetchProducts()
        }
      } finally {
        setAuthLoading(false)
      }
    }
    loadUser()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openStockModal = async (product: ProductRow) => {
    setSelectedProduct(product)
    setStockErr('')
    setStockOk('')
    setCantidad('0')
    setStockMinimo('5')
    setSelectedStoreId('')
    setStockOpen(true)
    try {
      const res = await fetch('/api/admin/stores', { cache: 'no-store' })
      if (!res.ok) throw new Error('No se pudieron cargar tiendas')
      const json = await res.json()
      setStores(json.items || [])
    } catch (e: any) {
      setStockErr(e.message || 'Error cargando tiendas')
    }
  }

  const saveQuickStock = async () => {
    if (!selectedProduct || !selectedStoreId) {
      setStockErr('Selecciona una tienda')
      return
    }
    setStockLoading(true)
    setStockErr('')
    setStockOk('')
    try {
      const c = parseInt(cantidad || '0', 10)
      const m = parseInt(stockMinimo || '5', 10)
      if (Number.isNaN(c) || Number.isNaN(m)) throw new Error('Valores inválidos')
      if (c < 0 || m < 0) throw new Error('No se permiten valores negativos')
      const res = await fetch(`/api/admin/products/${selectedProduct.id}/inventory`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: [{ tiendaId: selectedStoreId, cantidad: c, stockMinimo: m }] }),
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || 'No se pudo actualizar el inventario')
      }
      setStockOk('Stock actualizado')
      // Refresh list to reflect total stock badge
      fetchProducts()
    } catch (e: any) {
      setStockErr(e.message || 'Error')
    } finally {
      setStockLoading(false)
    }
  }

  // Delete handlers
  const openDelete = (product: ProductRow) => {
    setProductToDelete(product)
    setDeleteErr('')
    setDeleteOpen(true)
  }

  const handleDelete = async () => {
    if (!productToDelete) return
    setDeleteLoading(true)
    setDeleteErr('')
    try {
      const res = await fetch(`/api/admin/products/${productToDelete?.id}`, { method: 'DELETE' })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j?.error || 'No se pudo eliminar el producto')
      }
      setDeleteOpen(false)
      setProductToDelete(null)
      // Refresh list after deletion
      fetchProducts()
    } catch (e: any) {
      setDeleteErr(e.message || 'Error eliminando producto')
    } finally {
      setDeleteLoading(false)
    }
  }

  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 0

  const handleSearch = () => {
    setPage(0)
    fetchProducts()
  }

  const resetFilters = () => {
    setSearchTerm('')
    setFCodigo('')
    setFNombre('')
    setFMarca('')
    setFTipo('')
    setFStockBajo(false)
    setFPrecioMin('')
    setFPrecioMax('')
    setPage(0)
    fetchProducts()
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    )
  }

  if (!me || me.role !== 'ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-gray-800">Acceso Denegado</h1>
        <p className="text-gray-600 mt-2">No tienes permiso para ver esta página.</p>
        <Link href="/">
          <Button className="mt-6">Volver al Inicio</Button>
        </Link>
      </div>
    )
  }

  return (
    <>
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header Section */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Gestión de Productos
            </h1>
            <p className="text-gray-600 mt-1">Administra tu catálogo de productos y controla el inventario</p>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                <Package className="w-4 h-4" />
                {data?.total || 0} productos
              </div>
              {data && (
                <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                  <TrendingUp className="w-4 h-4" />
                  {data.items.filter(p => p.stock > 0).length} en stock
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => fetchProducts()} className="rounded-xl">
              <RefreshCw className="w-4 h-4 mr-2" />
              Actualizar
            </Button>
            <Link href="/admin/products/new">
              <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-xl">
                <PlusCircle className="w-4 h-4 mr-2" />
                Nuevo Producto
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Buscar por nombre, marca o modelo..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10 rounded-xl border-gray-200"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Select value={fTipo || "TODOS"} onValueChange={(value) => { setFTipo(value === "TODOS" ? "" : value as any); setPage(0); }}>
                <SelectTrigger className="w-40 rounded-xl">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TODOS">Todos</SelectItem>
                  <SelectItem value="CELULAR">Celulares</SelectItem>
                  <SelectItem value="ACCESORIO">Accesorios</SelectItem>
                </SelectContent>
              </Select>
              
              <Button variant="outline" onClick={() => setAdvOpen(true)} className="rounded-xl">
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                Filtros
              </Button>
              
              <Button variant="outline" onClick={resetFilters} className="rounded-xl">
                Limpiar
              </Button>
              
              <Button onClick={handleSearch} className="rounded-xl">
                <Search className="w-4 h-4 mr-2" />
                Buscar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-red-50 border border-red-200 rounded-xl p-4"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <p className="text-red-700 font-medium">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Products Table */}
      <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-gray-100">
                  <TableHead className="hidden w-[80px] sm:table-cell pl-6">Imagen</TableHead>
                  <TableHead className="font-semibold">Producto</TableHead>
                  <TableHead className="font-semibold">Tipo</TableHead>
                  <TableHead className="font-semibold">Stock</TableHead>
                  <TableHead className="font-semibold text-right">Precio</TableHead>
                  <TableHead className="w-[100px] pr-6">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: PAGE_SIZE }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell className="hidden sm:table-cell pl-6">
                        <div className="h-12 w-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl animate-pulse" />
                      </TableCell>
                      <TableCell>
                        <div className="space-y-2">
                          <div className="h-4 w-48 bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse" />
                          <div className="h-3 w-32 bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse" />
                        </div>
                      </TableCell>
                      <TableCell><div className="h-6 w-20 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full animate-pulse" /></TableCell>
                      <TableCell><div className="h-6 w-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full animate-pulse" /></TableCell>
                      <TableCell className="text-right"><div className="h-4 w-20 bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse ml-auto" /></TableCell>
                      <TableCell className="pr-6"><div className="h-8 w-8 bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg animate-pulse ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : data && data.items.length > 0 ? (
                  data.items.map((product, i) => (
                    <TableRow
                      key={product.id}
                      className="border-b border-gray-50 hover:bg-gradient-to-r hover:from-indigo-50/50 hover:to-purple-50/50 transition-all duration-200"
                    >
                      <TableCell className="hidden sm:table-cell pl-6">
                        <div className="relative">
                          {product.imagen ? (
                            <img 
                              src={product.imagen} 
                              alt={product.nombre} 
                              className="h-12 w-12 rounded-xl object-cover shadow-sm border border-gray-100"
                            />
                          ) : (
                            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                              {product.tipo === 'CELULAR' ? (
                                <Smartphone className="w-6 h-6 text-gray-400" />
                              ) : (
                                <Headphones className="w-6 h-6 text-gray-400" />
                              )}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                            {product.nombre}
                          </p>
                          <p className="text-sm text-gray-500">{product.marca}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={product.tipo === 'CELULAR' ? 'default' : 'secondary'}
                          className={`rounded-full ${
                            product.tipo === 'CELULAR' 
                              ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' 
                              : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                          }`}
                        >
                          {product.tipo === 'CELULAR' ? (
                            <><Smartphone className="w-3 h-3 mr-1" /> Celular</>
                          ) : (
                            <><Headphones className="w-3 h-3 mr-1" /> Accesorio</>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={product.stock > 10 ? 'outline' : product.stock > 0 ? 'secondary' : 'destructive'}
                          className={`rounded-full ${
                            product.stock > 10 
                              ? 'bg-green-50 text-green-700 border-green-200' 
                              : product.stock > 0 
                                ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          {product.stock > 10 ? (
                            <><TrendingUp className="w-3 h-3 mr-1" /> {product.stock}</>
                          ) : product.stock > 0 ? (
                            <><AlertCircle className="w-3 h-3 mr-1" /> {product.stock}</>
                          ) : (
                            <><TrendingDown className="w-3 h-3 mr-1" /> Agotado</>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold text-gray-900">
                        {currency.format(product.precio)}
                      </TableCell>
                      <TableCell className="pr-6">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="rounded-lg hover:bg-gray-100"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl">
                            <Link href={`/admin/products/${product.id}`}>
                              <DropdownMenuItem className="rounded-lg">
                                <Edit className="w-4 h-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                            </Link>
                            <DropdownMenuItem onClick={() => openStockModal(product)} className="rounded-lg">
                              <Package className="w-4 h-4 mr-2" />
                              Ajustar Stock
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600 rounded-lg" 
                              onClick={() => openDelete(product)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <Package className="w-12 h-12 text-gray-300 mb-4" />
                        <p className="text-gray-500 font-medium">No se encontraron productos</p>
                        <p className="text-gray-400 text-sm">Intenta ajustar los filtros de búsqueda</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          
          {/* Pagination */}
          {data && totalPages > 1 && (
            <div className="flex items-center justify-between p-6 border-t border-gray-100">
              <div className="text-sm text-gray-600">
                Mostrando {data.items.length} de {data.total} productos
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setPage((p) => Math.max(0, p - 1))} 
                  disabled={page === 0}
                  className="rounded-lg"
                >
                  Anterior
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = Math.max(0, Math.min(totalPages - 5, page - 2)) + i
                    return (
                      <Button
                        key={pageNum}
                        variant={pageNum === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => setPage(pageNum)}
                        className={`rounded-lg w-8 h-8 p-0 ${
                          pageNum === page 
                            ? 'bg-gradient-to-r from-indigo-600 to-purple-600' 
                            : ''
                        }`}
                      >
                        {pageNum + 1}
                      </Button>
                    )
                  })}
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setPage((p) => (p + 1 < totalPages ? p + 1 : p))} 
                  disabled={page + 1 >= totalPages}
                  className="rounded-lg"
                >
                  Siguiente
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>

    {/* Buscador Avanzado */}
    <Dialog open={advOpen} onOpenChange={setAdvOpen}>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg">
              <SlidersHorizontal className="w-5 h-5 text-white" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-gray-900">Filtros Avanzados</DialogTitle>
              <DialogDescription className="text-gray-600">Filtra productos por múltiples criterios</DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="codigo">Código / Modelo</Label>
            <Input id="codigo" value={fCodigo} onChange={(e) => setFCodigo(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="nombre">Nombre</Label>
            <Input id="nombre" value={fNombre} onChange={(e) => setFNombre(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="marca">Marca</Label>
            <Input id="marca" value={fMarca} onChange={(e) => setFMarca(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="tipo">Tipo</Label>
            <Select value={fTipo || "TODOS"} onValueChange={(value) => setFTipo(value === "TODOS" ? "" : value as any)}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Seleccionar tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TODOS">Todos</SelectItem>
                <SelectItem value="CELULAR">Celular</SelectItem>
                <SelectItem value="ACCESORIO">Accesorio</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="pmin">Precio mín.</Label>
            <Input id="pmin" type="number" min={0} value={fPrecioMin} onChange={(e) => setFPrecioMin(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="pmax">Precio máx.</Label>
            <Input id="pmax" type="number" min={0} value={fPrecioMax} onChange={(e) => setFPrecioMax(e.target.value)} />
          </div>
          <div className="col-span-1 md:col-span-2">
            <label className="inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={fStockBajo} onChange={(e) => setFStockBajo(e.target.checked)} />
              Solo stock bajo
            </label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { setAdvOpen(false) }} className="rounded-xl">
            Cerrar
          </Button>
          <Button 
            onClick={() => { setPage(0); setAdvOpen(false); fetchProducts() }}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-xl"
          >
            Aplicar Filtros
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog open={stockOpen} onOpenChange={setStockOpen}>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 shadow-lg">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-gray-900">Ajuste Rápido de Stock</DialogTitle>
              <DialogDescription className="text-gray-600">
                {selectedProduct ? `Producto: ${selectedProduct.nombre}` : 'Selecciona un producto'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        {stockErr && <div className="text-sm text-red-600">{stockErr}</div>}
        {stockOk && <div className="text-sm text-green-600">{stockOk}</div>}
        <div className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="store">Tienda</Label>
            <Select value={selectedStoreId || "NONE"} onValueChange={(value) => setSelectedStoreId(value === "NONE" ? "" : value)}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Selecciona tienda" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NONE">Selecciona tienda</SelectItem>
                {stores.map((s) => (
                  <SelectItem key={s.id} value={s.id}>{s.nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="cantidad">Cantidad</Label>
              <input
                id="cantidad"
                type="number"
                min={0}
                className="border rounded px-3 py-2"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="minimo">Stock mínimo</Label>
              <input
                id="minimo"
                type="number"
                min={0}
                className="border rounded px-3 py-2"
                value={stockMinimo}
                onChange={(e) => setStockMinimo(e.target.value)}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setStockOpen(false)} className="rounded-xl">
            Cerrar
          </Button>
          <Button 
            onClick={saveQuickStock} 
            disabled={stockLoading || !selectedStoreId || selectedStoreId === "NONE"}
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl"
          >
            {stockLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Guardar
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Eliminar producto */}
    <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar producto</DialogTitle>
          <DialogDescription>
            {productToDelete ? `¿Seguro que deseas eliminar "${productToDelete.nombre}"? Esta acción no se puede deshacer.` : ''}
          </DialogDescription>
        </DialogHeader>
        {deleteErr && <div className="text-sm text-red-600">{deleteErr}</div>}
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancelar</Button>
          <Button className="bg-red-600 hover:bg-red-700 text-white" onClick={handleDelete} disabled={deleteLoading}>
            <Trash2 className="mr-2 h-4 w-4" /> {deleteLoading ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  )
}
