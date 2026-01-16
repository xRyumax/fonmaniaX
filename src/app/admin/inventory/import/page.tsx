"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

// Simple CSV parser (comma or semicolon, basic quotes, strips BOM)
function parseCSV(text: string): Array<Record<string, string>> {
  const cleaned = text.replace(/^\uFEFF/, '') // strip BOM if present
  const lines = cleaned.replace(/\r\n?/g, '\n').split('\n').filter(l => l.trim().length > 0)
  if (lines.length === 0) return []
  const delimiter = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ','
  const headers = splitCSVLine(lines[0], delimiter).map(h => h.trim())
  const rows: Array<Record<string, string>> = []
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCSVLine(lines[i], delimiter)
    const obj: Record<string, string> = {}
    headers.forEach((h, idx) => { obj[h] = (cols[idx] ?? '').trim() })
    rows.push(obj)
  }
  return rows
}

function splitCSVLine(line: string, delimiter: ',' | ';' = ','): string[] {
  const out: string[] = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { // escaped quote
        cur += '"'; i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(cur); cur = ''
    } else {
      cur += ch
    }
  }
  out.push(cur)
  return out
}

export default function ImportInventoryPage() {
  const [fileName, setFileName] = useState<string>('')
  const [raw, setRaw] = useState<string>('')
  const [items, setItems] = useState<any[]>([])
  const [errors, setErrors] = useState<any[]>([])
  const [isParsing, setIsParsing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [dryRunSummary, setDryRunSummary] = useState<any | null>(null)

  const template = 'codigoModelo,tiendaId,cantidad,stockMinimo\nIP15-128,tienda-1,10,5\nPIX8P-128,tienda-2,3,2\n'

  const handleFile = async (file: File) => {
    const text = await file.text()
    setFileName(file.name)
    setRaw(text)
    parse(text)
  }

  const downloadTemplate = () => {
    const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'plantilla_inventario.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const parse = (text: string) => {
    setIsParsing(true)
    try {
      const rows = parseCSV(text)
      // Normalize types
      const mapped = rows.map(r => ({
        codigoModelo: r.codigoModelo || r.CodigoModelo || r.codigo_modelo || '',
        productoId: r.productoId || r.ProductoId || '',
        tiendaId: r.tiendaId || r.TiendaId || '',
        cantidad: r.cantidad !== undefined ? Number(r.cantidad) : undefined,
        stockMinimo: r.stockMinimo !== undefined ? Number(r.stockMinimo) : undefined,
      }))
      setItems(mapped)
      setErrors([])
      setDryRunSummary(null)
    } catch (e: any) {
      setErrors([{ error: e?.message || 'Error al parsear CSV' }])
      setItems([])
    } finally {
      setIsParsing(false)
    }
  }

  const requestImport = async (dryRun: boolean) => {
    setIsSubmitting(true)
    setErrors([])
    setDryRunSummary(null)
    try {
      const res = await fetch('/api/admin/inventory/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, dryRun }),
      })
      const data = await res.json()
      if (!res.ok) {
        setErrors([{ error: data?.error || 'Error en importación' }])
        return
      }
      if (dryRun) {
        setDryRunSummary(data)
      } else {
        setDryRunSummary({ ok: true, importados: data.importados, errores: data.errores?.length || 0 })
      }
    } catch (e: any) {
      setErrors([{ error: e?.message || 'Error de red' }])
    } finally {
      setIsSubmitting(false)
    }
  }

  // Índices de filas con error devueltos por el dryRun
  const errorIndices = new Set<number>((dryRunSummary?.errores || []).map((e: any) => e.index))

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Importación masiva de Inventario (CSV)</h1>
      <p className="text-sm text-muted-foreground">Columnas soportadas: <b>codigoModelo</b> o <b>productoId</b>, <b>tiendaId</b>, <b>cantidad</b>, <b>stockMinimo</b>. Se aceptan separadores "," o ";".</p>

      <div className="space-y-3">
        <Label>Seleccionar archivo CSV</Label>
        <Input type="file" accept=".csv" onChange={(e) => {
          const f = e.target.files?.[0]; if (f) void handleFile(f)
        }} />
        {fileName && <div className="text-sm">Archivo: {fileName}</div>}
      </div>

      <div className="space-y-2">
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => { setRaw(template); parse(template) }}>Usar plantilla</Button>
          <Button type="button" variant="outline" onClick={downloadTemplate}>Descargar plantilla CSV</Button>
          <Button type="button" onClick={() => requestImport(true)} disabled={items.length === 0 || isSubmitting}>Validar (Dry-Run)</Button>
          <Button type="button" onClick={() => requestImport(false)} disabled={items.length === 0 || isSubmitting}>Importar</Button>
        </div>
        <textarea className="w-full h-40 border rounded-md p-2 font-mono text-sm" placeholder="Pega aquí el CSV si prefieres"
          value={raw} onChange={(e) => { setRaw(e.target.value); }} onBlur={() => parse(raw)} />
      </div>

      {isParsing && <div className="text-sm">Parseando...</div>}

      {items.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-2">Vista previa ({items.length} filas)</h2>
          <div className="overflow-auto border rounded-md">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-muted">
                  <th className="text-left p-2">codigoModelo</th>
                  <th className="text-left p-2">productoId</th>
                  <th className="text-left p-2">tiendaId</th>
                  <th className="text-left p-2">cantidad</th>
                  <th className="text-left p-2">stockMinimo</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r, idx) => (
                  <tr key={idx} className={`${idx % 2 ? 'bg-muted/30' : ''} ${errorIndices.has(idx) ? 'bg-red-50' : ''}`}>
                    <td className="p-2">{r.codigoModelo}</td>
                    <td className="p-2">{r.productoId}</td>
                    <td className="p-2">{r.tiendaId}</td>
                    <td className="p-2">{r.cantidad ?? ''}</td>
                    <td className="p-2">{r.stockMinimo ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {dryRunSummary && (
        <div className="border rounded-md p-3 space-y-2">
          <h3 className="font-semibold">Resultado de validación</h3>
          <div className="text-sm">Válidos: <b>{dryRunSummary.validos ?? dryRunSummary.importados ?? 0}</b> — Errores: <b>{dryRunSummary.errores?.length ?? 0}</b> / Total: <b>{dryRunSummary.total ?? items.length}</b></div>
          {Array.isArray(dryRunSummary.errores) && dryRunSummary.errores.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-1">Errores por fila:</p>
              <ul className="list-disc pl-5 text-sm">
                {dryRunSummary.errores.map((e: any, i: number) => (
                  <li key={i}>Fila {e.index + 2}: {e.error}</li>
                ))}
              </ul>
            </div>
          )}
          <details className="text-xs">
            <summary className="cursor-pointer">Ver respuesta completa</summary>
            <pre className="whitespace-pre-wrap">{JSON.stringify(dryRunSummary, null, 2)}</pre>
          </details>
        </div>
      )}

      {errors.length > 0 && (
        <div className="border border-red-300 bg-red-50 rounded-md p-3 text-sm text-red-700">
          <ul className="list-disc pl-4">
            {errors.map((e, i) => (<li key={i}>{e.error}</li>))}
          </ul>
        </div>
      )}
    </div>
  )
}
