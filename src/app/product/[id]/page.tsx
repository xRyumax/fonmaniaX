"use client"
import { useState, useEffect, use } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Star, Heart, ShoppingCart, Minus, Plus, Shield, Truck, RotateCcw, MessageCircle, MapPin, Users, Cpu, Smartphone, HardDrive, Battery, Camera } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'
import Image from 'next/image'

interface ProductData {
  id: string
  name: string
  brand: string
  model: string
  price: number
  originalPrice: number
  discount: number
  rating: number
  reviews: number
  buyers: number
  stock: number
  badges: string[]
  images: string[]
  colors: { name: string; value: string; available: boolean }[]
  specifications: {
    pantalla: string
    procesador: string
    ram: string
    almacenamiento: string
    camara: string
    bateria: string
    sistema: string
  }
  description: string
  benefits: { icon: string; text: string; color: string }[]
}

const iconMap = {
  Truck,
  Shield,
  RotateCcw
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const router = useRouter()
  const { addToCart, updateQuantity } = useCart()
  const [product, setProduct] = useState<ProductData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedColor, setSelectedColor] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState("description")
  const [recs, setRecs] = useState<any[]>([])

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/products/${resolvedParams.id}`)
        
        if (!response.ok) {
          throw new Error('Producto no encontrado')
        }
        
        const productData = await response.json()
        setProduct(productData)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar el producto')
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [resolvedParams.id])

  // Load random recommendations (exclude current product)
  useEffect(() => {
    const loadRecs = async () => {
      try {
        const res = await fetch('/api/productos?tipo=CELULAR', { cache: 'no-store' })
        if (!res.ok) return
        const arr = await res.json()
        const filtered = Array.isArray(arr) ? arr.filter((p: any) => p?.id !== resolvedParams.id) : []
        const shuffled = filtered.sort(() => 0.5 - Math.random()).slice(0, 4)
        setRecs(shuffled)
      } catch {}
    }
    loadRecs()
  }, [resolvedParams.id])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando producto...</p>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Producto no encontrado</h1>
          <p className="text-gray-600 mb-6">{error || 'El producto que buscas no existe.'}</p>
          <Button onClick={() => router.back()} className="bg-blue-600 hover:bg-blue-700">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a la tienda
          </Button>
        </div>
      </div>
    )
  }

  const handleAddToCart = () => {
    // Agrega el producto con la imagen seleccionada y luego ajusta la cantidad deseada
    addToCart({
      id: product.id,
      nombre: product.name,
      precio: product.price,
      imagenes: [product.images[selectedImage]],
    })
    if (quantity > 1) {
      updateQuantity(product.id, quantity)
    }
  }

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta
    if (newQuantity >= 1 && newQuantity <= product.stock) {
      setQuantity(newQuantity)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a la tienda
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Product Images */}
          <div className="space-y-4">
            <motion.div
              className="relative aspect-square bg-white rounded-lg overflow-hidden shadow-lg"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <Image
                src={product.images[selectedImage]}
                alt={product.name}
                fill
                className="object-contain p-8"
              />
              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.badges.map((badge, index) => (
                  <Badge
                    key={index}
                    className={`${
                      badge === "Envío gratis" ? "bg-blue-500" :
                      badge === "Stock limitado" ? "bg-red-500" :
                      "bg-orange-500"
                    } text-white`}
                  >
                    {badge}
                  </Badge>
                ))}
              </div>
            </motion.div>

            {/* Thumbnail Images */}
            <div className="flex gap-2 justify-center">
              {product.images.map((image, index) => (
                <motion.button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 ${
                    selectedImage === index ? "border-blue-500" : "border-gray-200"
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Image
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    fill
                    className="object-contain p-2"
                  />
                </motion.button>
              ))}
            </div>
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>{product.brand}</span>
              <span>•</span>
              <span className="text-blue-600">Gama media</span>
            </div>

            {/* Product Title + Subtitle */}
            <div>
              <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight">
                {product.name}
              </h1>
              <p className="text-gray-700 mt-2">
                {product.brand} {product.model}
                {product.specifications?.ram ? ` con ${product.specifications.ram} RAM` : ''}
                {product.specifications?.almacenamiento ? ` y ${product.specifications.almacenamiento} de almacenamiento` : ''}.
              </p>
            </div>

            {/* Key specs chips */}
            <div className="flex flex-wrap items-center gap-2">
              {product.specifications?.pantalla && (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm border border-blue-200">
                  <Smartphone className="h-4 w-4" /> {product.specifications.pantalla}
                </span>
              )}
              {product.specifications?.ram && (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm border border-indigo-200">
                  <Cpu className="h-4 w-4" /> {product.specifications.ram}
                </span>
              )}
              {product.specifications?.almacenamiento && (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 text-violet-700 text-sm border border-violet-200">
                  <HardDrive className="h-4 w-4" /> {product.specifications.almacenamiento}
                </span>
              )}
              {product.specifications?.camara && (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-50 text-pink-700 text-sm border border-pink-200">
                  <Camera className="h-4 w-4" /> {product.specifications.camara}
                </span>
              )}
              {product.specifications?.bateria && (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-sm border border-emerald-200">
                  <Battery className="h-4 w-4" /> {product.specifications.bateria}
                </span>
              )}
            </div>

            {/* Price card */}
            <div className="mt-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center gap-4">
                <span className="text-gray-700 font-semibold">Precio:</span>
                <span className="text-3xl font-extrabold text-blue-600">
                  S/ {product.price.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-lg text-gray-400 line-through">
                  S/ {product.originalPrice.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </span>
                <Badge className="bg-red-500 text-white">
                  -{product.discount}%
                </Badge>
              </div>
              {product.buyers ? (
                <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                  <Users className="h-4 w-4 text-blue-600" />
                  <span>{product.buyers.toLocaleString('es-PE')} personas compraron este producto</span>
                </div>
              ) : null}
            </div>

            {/* Rating and Reviews */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium">{product.rating}</span>
              </div>
              <span className="text-blue-600 underline cursor-pointer">
                {product.buyers} personas compraron este producto
              </span>
            </div>

            {/* Color Selection */}
            <div>
              <h3 className="font-medium mb-3">Color</h3>
              <div className="flex gap-3">
                {product.colors.map((color, index) => (
                  <motion.button
                    key={index}
                    onClick={() => color.available && setSelectedColor(index)}
                    disabled={!color.available}
                    className={`px-4 py-2 rounded-lg border-2 text-sm ${
                      selectedColor === index
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : color.available
                        ? "border-gray-200 hover:border-gray-300"
                        : "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed"
                    }`}
                    whileHover={color.available ? { scale: 1.02 } : {}}
                    whileTap={color.available ? { scale: 0.98 } : {}}
                  >
                    {color.name}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div>
              <h3 className="font-medium mb-3">Cantidad</h3>
              <div className="flex items-center gap-3">
                <div className="flex items-center border rounded-lg">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="px-4 py-2 font-medium">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= product.stock}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <span className="text-sm text-gray-600">
                  {product.stock} disponibles
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={handleAddToCart}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-4 text-lg font-bold"
                size="lg"
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Te lo llevas por una inicial de S/. {(product.price / 12).toFixed(2)}
              </Button>
              <p className="text-center text-sm text-gray-600">
                Primera cuota de 12 meses sin intereses
              </p>

              <Button
                onClick={() => {
                  const mapsUrl = 'https://www.google.com/maps/search/Elías+Aguirre+304,+Arequipa+04001/@-16.3890,-71.5350,15z'
                  window.open(mapsUrl, '_blank')
                }}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-4 text-lg font-bold"
                size="lg"
              >
                <MapPin className="mr-2 h-5 w-5" />
                Visita nuestras tiendas físicas
              </Button>
            </div>

          </div>
        </div>

        {/* Procedimiento en 4 pasos (horizontal, ancho completo) */}
        <div className="mt-8 bg-white rounded-2xl border border-gray-100 p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Paso 1 */}
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-lg mb-2">1</div>
              <h4 className="font-bold text-purple-700">Prepara tus Documentos</h4>
              <p className="text-sm text-gray-600">DNI vigente, recibo de servicios y constancia de ingresos</p>
            </div>
            {/* Paso 2 */}
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-lg mb-2">2</div>
              <h4 className="font-bold text-purple-700">Selecciona tu Celular</h4>
              <p className="text-sm text-gray-600">Elige el modelo que más te guste de nuestro catálogo</p>
            </div>
            {/* Paso 3 */}
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-lg mb-2">3</div>
              <h4 className="font-bold text-purple-700">Elige tus Cuotas</h4>
              <p className="text-sm text-gray-600">Plan fijo de 12 meses sin intereses</p>
            </div>
            {/* Paso 4 */}
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-lg mb-2">4</div>
              <h4 className="font-bold text-purple-700">¡Listo! Llévalo Hoy</h4>
              <p className="text-sm text-gray-600">Aprobación rápida y entrega inmediata</p>
            </div>
          </div>
        </div>

        {/* Product Information Tabs */}
        <div className="mt-12">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="description">Descripción</TabsTrigger>
              <TabsTrigger value="specifications">Especificaciones</TabsTrigger>
            </TabsList>
            
            <TabsContent value="description" className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Descripción del producto</h3>
                  <div className="prose max-w-none">
                    <p className="text-gray-700 leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="specifications" className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-6">Especificaciones técnicas</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Object.entries(product.specifications).map(([key, value]) => (
                      <div key={key} className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                        <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide mb-2">
                          {key === 'pantalla' ? '📱 Pantalla' :
                           key === 'procesador' ? '⚙️ Procesador' :
                           key === 'ram' ? '🧠 RAM' :
                           key === 'almacenamiento' ? '💾 Almacenamiento' :
                           key === 'camara' ? '📷 Cámara' :
                           key === 'bateria' ? '🔋 Batería' :
                           key === 'sistema' ? '🖥️ Sistema' :
                           key}
                        </p>
                        <p className="text-gray-800 font-medium">{value}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Random recommendations */}
        <div className="mt-12">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Recomendados para ti</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recs.map((p: any) => (
              <div key={p.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="relative h-40 bg-gray-50">
                  <Image src={p.imagenes?.[0] || '/cat_1.png'} alt={p.nombre} fill className="object-contain p-3" />
                </div>
                <div className="p-4">
                  <h4 className="font-semibold text-gray-900 line-clamp-2 mb-1">{p.nombre}</h4>
                  <p className="text-blue-600 font-bold">S/ {Number(p.precio).toLocaleString('es-PE')}</p>
                  <Link href={`/product/${p.id}`} className="mt-3 inline-flex items-center justify-center w-full px-3 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-semibold hover:from-purple-700 hover:to-indigo-700">
                    Ver producto
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
