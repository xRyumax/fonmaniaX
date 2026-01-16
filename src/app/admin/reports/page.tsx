"use client"

import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { FileDown, Download } from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { generateReportPDF, generateSimpleReportPDF, ReportData } from '@/lib/pdf-generator'

interface SummaryResponse extends ReportData {}

export default function AdminReportsPage() {
  const [from, setFrom] = useState<string>('')
  const [to, setTo] = useState<string>('')
  const [data, setData] = useState<SummaryResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  const currency = useMemo(() => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }), [])

  const handlePrintPDF = async () => {
    if (!data) return
    
    try {
      await generateReportPDF(data, 'report-content')
    } catch (error) {
      console.error('Error generando PDF:', error)
      alert('Error al generar el PDF. Intenta con el formato simple.')
    }
  }

  const handlePrintSimplePDF = () => {
    if (!data) return
    
    try {
      generateSimpleReportPDF(data)
    } catch (error) {
      console.error('Error generando PDF simple:', error)
      alert('Error al generar el PDF simple.')
    }
  }

  const load = async () => {
    setLoading(true)
    setErr('')
    try {
      const params = new URLSearchParams()
      if (from) params.set('from', from)
      if (to) params.set('to', to)
      const res = await fetch(`/api/admin/reports/summary?${params.toString()}`, { cache: 'no-store' })
      if (!res.ok) throw new Error('Error cargando reportes')
      const json = (await res.json()) as SummaryResponse
      setData(json)
    } catch (e: any) {
      setErr(e.message || 'Error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Reportes</h1>
        {data && (
          <div className="flex gap-2">
            <Button 
              onClick={handlePrintPDF}
              className="bg-blue-600 hover:bg-blue-700"
              disabled={loading}
            >
              <FileDown className="w-4 h-4 mr-2" />
              Exportar PDF Completo
            </Button>
            <Button 
              onClick={handlePrintSimplePDF}
              variant="outline"
              disabled={loading}
            >
              <Download className="w-4 h-4 mr-2" />
              PDF Simple
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="border rounded-md px-3 py-2 w-full" />
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="border rounded-md px-3 py-2 w-full" />
        <div className="flex gap-2">
          <Button onClick={() => load()}>Aplicar</Button>
          <Button variant="outline" onClick={() => { setFrom(''); setTo(''); load() }}>Limpiar</Button>
        </div>
      </div>

      {err && <div className="mb-4 text-red-600 text-sm">{err}</div>}

      {loading && (
        <div className="p-6 text-center text-gray-500">Cargando...</div>
      )}

      {!loading && data && (
        <div id="report-content">
          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="p-4 border rounded-xl bg-white">
              <div className="text-sm text-gray-500">Ingresos</div>
              <div className="text-2xl font-bold">{currency.format(data.resumen.ingresosTotales)}</div>
            </div>
            <div className="p-4 border rounded-xl bg-white">
              <div className="text-sm text-gray-500">Pedidos</div>
              <div className="text-2xl font-bold">{data.resumen.pedidos}</div>
            </div>
            <div className="p-4 border rounded-xl bg-white">
              <div className="text-sm text-gray-500">Ticket Promedio</div>
              <div className="text-2xl font-bold">{currency.format(data.resumen.promedioTicket)}</div>
            </div>
          </div>

          {/* Chart */}
          <div className="p-4 border rounded-xl bg-white mb-6">
            <div className="text-sm font-medium mb-3">Ventas por día</div>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <LineChart data={data.ventasPorDia} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="dia" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2} dot={false} name="Ingresos" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top lists */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 border rounded-xl bg-white">
              <div className="text-sm font-medium mb-3">Top Productos</div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="text-left p-2">Producto</th>
                      <th className="text-left p-2">SKU</th>
                      <th className="text-right p-2">Cantidad</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topProductos.map((p) => (
                      <tr key={p.productoId} className="border-b">
                        <td className="p-2">{p.nombre} <span className="text-gray-500">({p.marca})</span></td>
                        <td className="p-2">{p.codigo}</td>
                        <td className="p-2 text-right">{p.cantidadVendida}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-4 border rounded-xl bg-white">
              <div className="text-sm font-medium mb-3">Top Clientes</div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b">
                      <th className="text-left p-2">Cliente</th>
                      <th className="text-left p-2">Email</th>
                      <th className="text-right p-2">Pedidos</th>
                      <th className="text-right p-2">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topClientes.map((c) => (
                      <tr key={c.clienteId} className="border-b">
                        <td className="p-2">{c.nombre}</td>
                        <td className="p-2">{c.email}</td>
                        <td className="p-2 text-right">{c.pedidos}</td>
                        <td className="p-2 text-right">{currency.format(c.totalGastado)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
