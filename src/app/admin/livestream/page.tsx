"use client"

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { fetchMe, MeResponse } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
// import { Switch } from '@/components/ui/switch' // Component not available
import { 
  Radio, 
  Video, 
  Users, 
  Eye, 
  Play, 
  Pause, 
  Square, 
  Settings, 
  Share2, 
  MessageCircle,
  Heart,
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle,
  Loader2,
  Camera,
  Mic,
  MicOff,
  VideoOff,
  Monitor,
  Smartphone,
  Tablet,
  ExternalLink,
  Link as LinkIcon
} from 'lucide-react'
import Link from 'next/link'

type StreamStatus = 'offline' | 'starting' | 'live' | 'ending'
type Platform = 'tiktok' | 'youtube' | 'facebook' | 'instagram'

type StreamStats = {
  viewers: number
  likes: number
  comments: number
  duration: string
  peakViewers: number
}

export default function AdminLiveStreamPage() {
  const [me, setMe] = useState<MeResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [streamStatus, setStreamStatus] = useState<StreamStatus>('offline')
  const [streamTitle, setStreamTitle] = useState('')
  const [streamDescription, setStreamDescription] = useState('')
  const [cameraEnabled, setCameraEnabled] = useState(true)
  const [micEnabled, setMicEnabled] = useState(true)
  const [chatEnabled, setChatEnabled] = useState(true)
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('tiktok')
  const [tiktokConnected, setTiktokConnected] = useState(false)
  const [tiktokUsername, setTiktokUsername] = useState('fontec.aqp')
  const [streamKey, setStreamKey] = useState('')
  const [streamStats, setStreamStats] = useState<StreamStats>({
    viewers: 0,
    likes: 0,
    comments: 0,
    duration: '00:00:00',
    peakViewers: 0
  })

  useEffect(() => {
    const loadUser = async () => {
      try {
        const resp = await fetchMe()
        setMe(resp)
      } catch (e) {
        setMe(null)
      } finally {
        setLoading(false)
      }
    }
    loadUser()
  }, [])

  // Simular estadísticas en vivo
  useEffect(() => {
    if (streamStatus === 'live') {
      const interval = setInterval(() => {
        setStreamStats(prev => ({
          ...prev,
          viewers: Math.floor(Math.random() * 50) + 10,
          likes: prev.likes + Math.floor(Math.random() * 3),
          comments: prev.comments + Math.floor(Math.random() * 2),
          peakViewers: Math.max(prev.peakViewers, prev.viewers + Math.floor(Math.random() * 10))
        }))
      }, 3000)
      return () => clearInterval(interval)
    }
  }, [streamStatus])

  const handleConnectTikTok = () => {
    // Simular conexión con TikTok
    setTiktokConnected(true)
    alert(`Conectado a TikTok: @${tiktokUsername}\n\nAhora puedes transmitir en vivo a tu cuenta de TikTok.`)
  }

  const handleDisconnectTikTok = () => {
    setTiktokConnected(false)
    setStreamKey('')
  }

  const handleStartStream = () => {
    if (!streamTitle.trim()) {
      alert('Por favor ingresa un título para el stream')
      return
    }
    if (selectedPlatform === 'tiktok' && !tiktokConnected) {
      alert('Por favor conecta tu cuenta de TikTok primero')
      return
    }
    setStreamStatus('starting')
    setTimeout(() => {
      setStreamStatus('live')
      setStreamStats(prev => ({ ...prev, viewers: 5, peakViewers: 5 }))
      // Abrir TikTok en nueva pestaña si está conectado
      if (selectedPlatform === 'tiktok' && tiktokConnected) {
        window.open(`https://www.tiktok.com/@${tiktokUsername}/live`, '_blank')
      }
    }, 2000)
  }

  const handleEndStream = () => {
    setStreamStatus('ending')
    setTimeout(() => {
      setStreamStatus('offline')
      setStreamStats({
        viewers: 0,
        likes: 0,
        comments: 0,
        duration: '00:00:00',
        peakViewers: 0
      })
    }, 1000)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando módulo de streaming...</p>
        </div>
      </div>
    )
  }

  if (!me || me.role !== 'ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="bg-red-50 p-8 rounded-2xl border border-red-100">
          <AlertCircle className="h-16 w-16 text-red-500 mb-6 mx-auto" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Acceso Denegado</h1>
          <p className="text-gray-600 mb-6">No tienes permisos para acceder al módulo de streaming.</p>
          <Link href="/">
            <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700">
              Volver al Inicio
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const getStatusConfig = (status: StreamStatus) => {
    switch (status) {
      case 'live':
        return { color: 'bg-red-500', text: 'EN VIVO', pulse: true }
      case 'starting':
        return { color: 'bg-yellow-500', text: 'INICIANDO', pulse: true }
      case 'ending':
        return { color: 'bg-orange-500', text: 'FINALIZANDO', pulse: true }
      default:
        return { color: 'bg-gray-500', text: 'DESCONECTADO', pulse: false }
    }
  }

  const statusConfig = getStatusConfig(streamStatus)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-red-50 via-pink-50 to-purple-50 rounded-2xl p-6 border border-red-100">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-r from-red-500 to-pink-600 shadow-lg">
              <Radio className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
                Live Stream
              </h1>
              <p className="text-gray-600 mt-1">Transmite en vivo y conecta con tus clientes</p>
              <div className="flex items-center gap-3 mt-3">
                <Badge 
                  className={`${statusConfig.color} text-white ${statusConfig.pulse ? 'animate-pulse' : ''}`}
                >
                  <Radio className="w-3 h-3 mr-1" />
                  {statusConfig.text}
                </Badge>
                {streamStatus === 'live' && (
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4 text-red-500" />
                      <span className="font-medium">{streamStats.viewers} viendo</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart className="w-4 h-4 text-pink-500" />
                      <span className="font-medium">{streamStats.likes}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {streamStatus === 'offline' ? (
              <Button 
                onClick={handleStartStream}
                className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 rounded-xl"
                disabled={!streamTitle.trim()}
              >
                <Play className="w-4 h-4 mr-2" />
                Iniciar Stream
              </Button>
            ) : streamStatus === 'live' ? (
              <Button 
                onClick={handleEndStream}
                variant="destructive"
                className="rounded-xl"
              >
                <Square className="w-4 h-4 mr-2" />
                Finalizar Stream
              </Button>
            ) : (
              <Button disabled className="rounded-xl">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {streamStatus === 'starting' ? 'Iniciando...' : 'Finalizando...'}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stream Preview */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-600 shadow-lg">
                    <Video className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-gray-900">Vista Previa</CardTitle>
                    <CardDescription className="text-gray-600">Configuración de cámara y audio</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant={cameraEnabled ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCameraEnabled(!cameraEnabled)}
                    className="rounded-lg"
                  >
                    {cameraEnabled ? <Camera className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                  </Button>
                  <Button
                    variant={micEnabled ? "default" : "outline"}
                    size="sm"
                    onClick={() => setMicEnabled(!micEnabled)}
                    className="rounded-lg"
                  >
                    {micEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="aspect-video bg-gradient-to-br from-gray-900 to-gray-700 rounded-xl flex items-center justify-center relative overflow-hidden">
                {streamStatus === 'live' && (
                  <div className="absolute top-4 left-4 z-10">
                    <Badge className="bg-red-500 text-white animate-pulse">
                      <Radio className="w-3 h-3 mr-1" />
                      EN VIVO
                    </Badge>
                  </div>
                )}
                {cameraEnabled ? (
                  <div className="text-center text-white">
                    <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">Vista previa de cámara</p>
                    <p className="text-sm opacity-75">Resolución: 1920x1080</p>
                  </div>
                ) : (
                  <div className="text-center text-gray-400">
                    <VideoOff className="w-16 h-16 mx-auto mb-4" />
                    <p className="text-lg font-medium">Cámara desactivada</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* TikTok Integration */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-pink-50 to-purple-50">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 shadow-lg">
                  <Video className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900">Integración TikTok</CardTitle>
                  <CardDescription className="text-gray-600">Conecta con @fontec.aqp</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {!tiktokConnected ? (
                <>
                  <div className="bg-white rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
                        <Video className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">TikTok Live</p>
                        <p className="text-sm text-gray-500">@{tiktokUsername}</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      Conecta tu cuenta de TikTok para transmitir en vivo directamente a tus seguidores.
                    </p>
                  </div>
                  <Button 
                    onClick={handleConnectTikTok}
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 rounded-xl"
                  >
                    <LinkIcon className="w-4 h-4 mr-2" />
                    Conectar con TikTok
                  </Button>
                </>
              ) : (
                <>
                  <div className="bg-white rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
                          <CheckCircle className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">Conectado</p>
                          <p className="text-sm text-gray-500">@{tiktokUsername}</p>
                        </div>
                      </div>
                      <Badge className="bg-green-500 text-white">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Activo
                      </Badge>
                    </div>
                    <div className="pt-2 border-t">
                      <p className="text-xs text-gray-500 mb-2">URL del perfil:</p>
                      <a 
                        href={`https://www.tiktok.com/@${tiktokUsername}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-pink-600 hover:text-pink-700 flex items-center gap-1"
                      >
                        tiktok.com/@{tiktokUsername}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => window.open(`https://www.tiktok.com/@${tiktokUsername}`, '_blank')}
                      variant="outline"
                      className="flex-1 rounded-xl"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Ver Perfil
                    </Button>
                    <Button 
                      onClick={handleDisconnectTikTok}
                      variant="outline"
                      className="rounded-xl text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      Desconectar
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Stream Configuration */}
          <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 shadow-lg">
                  <Settings className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900">Configuración del Stream</CardTitle>
                  <CardDescription className="text-gray-600">Título, descripción y opciones</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3">
                <Label htmlFor="title">Título del Stream *</Label>
                <Input
                  id="title"
                  placeholder="¡Nuevos productos en Fonmania! 📱"
                  value={streamTitle}
                  onChange={(e) => setStreamTitle(e.target.value)}
                  className="rounded-xl"
                  disabled={streamStatus !== 'offline'}
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  placeholder="Describe de qué tratará tu transmisión..."
                  value={streamDescription}
                  onChange={(e) => setStreamDescription(e.target.value)}
                  className="rounded-xl"
                  disabled={streamStatus !== 'offline'}
                  rows={3}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Chat en vivo</Label>
                  <p className="text-sm text-gray-500">Permitir comentarios durante el stream</p>
                </div>
                <Button
                  variant={chatEnabled ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChatEnabled(!chatEnabled)}
                  disabled={streamStatus === 'live'}
                  className="rounded-lg"
                >
                  {chatEnabled ? 'Activado' : 'Desactivado'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats and Controls */}
        <div className="space-y-6">
          {/* Live Stats */}
          {streamStatus === 'live' && (
            <Card className="border-0 shadow-lg bg-gradient-to-br from-red-50 to-pink-50">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-gradient-to-r from-red-500 to-pink-600 shadow-lg">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-gray-900">Estadísticas en Vivo</CardTitle>
                    <CardDescription className="text-gray-600">Métricas de tu transmisión</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-white rounded-xl">
                    <Eye className="w-6 h-6 text-red-500 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-gray-900">{streamStats.viewers}</p>
                    <p className="text-xs text-gray-500">Espectadores</p>
                  </div>
                  <div className="text-center p-3 bg-white rounded-xl">
                    <TrendingUp className="w-6 h-6 text-green-500 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-gray-900">{streamStats.peakViewers}</p>
                    <p className="text-xs text-gray-500">Pico máximo</p>
                  </div>
                  <div className="text-center p-3 bg-white rounded-xl">
                    <Heart className="w-6 h-6 text-pink-500 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-gray-900">{streamStats.likes}</p>
                    <p className="text-xs text-gray-500">Me gusta</p>
                  </div>
                  <div className="text-center p-3 bg-white rounded-xl">
                    <MessageCircle className="w-6 h-6 text-blue-500 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-gray-900">{streamStats.comments}</p>
                    <p className="text-xs text-gray-500">Comentarios</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Device Preview */}
          <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 shadow-lg">
                  <Monitor className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900">Vista en Dispositivos</CardTitle>
                  <CardDescription className="text-gray-600">Cómo se ve tu stream</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div className="text-center p-3 bg-gray-50 rounded-xl">
                  <Monitor className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                  <p className="text-xs font-medium">Desktop</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-xl">
                  <Tablet className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                  <p className="text-xs font-medium">Tablet</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-xl">
                  <Smartphone className="w-6 h-6 text-gray-600 mx-auto mb-2" />
                  <p className="text-xs font-medium">Móvil</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Share Options */}
          <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-600 shadow-lg">
                  <Share2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900">Compartir Stream</CardTitle>
                  <CardDescription className="text-gray-600">Promociona tu transmisión</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {tiktokConnected && (
                <Button 
                  variant="outline" 
                  className="w-full justify-start rounded-xl bg-gradient-to-r from-pink-50 to-purple-50 border-pink-200 hover:border-pink-300"
                  onClick={() => window.open(`https://www.tiktok.com/@${tiktokUsername}`, '_blank')}
                >
                  <Video className="w-4 h-4 mr-2 text-pink-600" />
                  <span className="text-pink-600 font-medium">Abrir en TikTok</span>
                  <ExternalLink className="w-3 h-3 ml-auto text-pink-600" />
                </Button>
              )}
              <Button 
                variant="outline" 
                className="w-full justify-start rounded-xl"
                onClick={() => {
                  const url = tiktokConnected 
                    ? `https://www.tiktok.com/@${tiktokUsername}/live`
                    : window.location.href
                  navigator.clipboard.writeText(url)
                  alert('Enlace copiado al portapapeles')
                }}
              >
                <Share2 className="w-4 h-4 mr-2" />
                Copiar enlace del stream
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start rounded-xl"
                onClick={() => {
                  const url = tiktokConnected 
                    ? `https://www.tiktok.com/@${tiktokUsername}/live`
                    : window.location.href
                  const text = `¡Estamos en vivo! ${streamTitle || 'Mira nuestro stream'}`
                  window.open(`https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`, '_blank')
                }}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Compartir en WhatsApp
              </Button>
              <Button variant="outline" className="w-full justify-start rounded-xl">
                <Users className="w-4 h-4 mr-2" />
                Invitar clientes
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  )
}
