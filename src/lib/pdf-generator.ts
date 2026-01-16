import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export interface ReportData {
  from: string
  to: string
  resumen: {
    ingresosTotales: number
    pedidos: number
    promedioTicket: number
  }
  porEstado: {
    PENDIENTE: number
    COMPLETADA: number
    CANCELADA: number
  }
  ventasPorDia: Array<{
    dia: string
    total: number
    pedidos: number
  }>
  topProductos: Array<{
    productoId: string
    nombre: string
    marca: string
    codigo: string
    cantidadVendida: number
  }>
  topClientes: Array<{
    clienteId: string
    nombre: string
    email: string
    pedidos: number
    totalGastado: number
  }>
}

export async function generateReportPDF(
  data: ReportData,
  elementId: string = 'report-content'
): Promise<void> {
  try {
    // Obtener el elemento del reporte
    const element = document.getElementById(elementId)
    if (!element) {
      throw new Error('No se encontró el elemento del reporte')
    }

    // Crear canvas del elemento
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      width: element.scrollWidth,
      height: element.scrollHeight,
    })

    // Crear PDF
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    
    // Calcular dimensiones
    const imgWidth = 210 // A4 width in mm
    const pageHeight = 295 // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width
    let heightLeft = imgHeight

    let position = 0

    // Agregar título y fecha
    pdf.setFontSize(20)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Reporte de Ventas - Fonmania', 20, 20)
    
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`Período: ${new Date(data.from).toLocaleDateString('es-PE')} - ${new Date(data.to).toLocaleDateString('es-PE')}`, 20, 30)
    pdf.text(`Generado: ${new Date().toLocaleDateString('es-PE')} ${new Date().toLocaleTimeString('es-PE')}`, 20, 35)

    // Agregar resumen ejecutivo
    pdf.setFontSize(14)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Resumen Ejecutivo', 20, 50)
    
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    const currency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
    
    pdf.text(`• Ingresos Totales: ${currency.format(data.resumen.ingresosTotales)}`, 20, 60)
    pdf.text(`• Total de Pedidos: ${data.resumen.pedidos}`, 20, 65)
    pdf.text(`• Ticket Promedio: ${currency.format(data.resumen.promedioTicket)}`, 20, 70)
    
    pdf.text(`• Pedidos Completados: ${data.porEstado.COMPLETADA}`, 20, 75)
    pdf.text(`• Pedidos Pendientes: ${data.porEstado.PENDIENTE}`, 20, 80)
    pdf.text(`• Pedidos Cancelados: ${data.porEstado.CANCELADA}`, 20, 85)

    // Agregar imagen del gráfico y tablas
    pdf.addImage(imgData, 'PNG', 0, 100, imgWidth, imgHeight)
    heightLeft -= pageHeight - 100

    // Si el contenido es muy largo, agregar páginas adicionales
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight
    }

    // Descargar el PDF
    const fileName = `reporte-ventas-${new Date().toISOString().slice(0, 10)}.pdf`
    pdf.save(fileName)

  } catch (error) {
    console.error('Error generando PDF:', error)
    throw new Error('Error al generar el PDF del reporte')
  }
}

export function generateSimpleReportPDF(data: ReportData): void {
  try {
    const pdf = new jsPDF('p', 'mm', 'a4')
    const currency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
    
    // Título
    pdf.setFontSize(20)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Reporte de Ventas - Fonmania', 20, 20)
    
    // Fecha del reporte
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`Período: ${new Date(data.from).toLocaleDateString('es-PE')} - ${new Date(data.to).toLocaleDateString('es-PE')}`, 20, 30)
    pdf.text(`Generado: ${new Date().toLocaleDateString('es-PE')} ${new Date().toLocaleTimeString('es-PE')}`, 20, 35)

    // Resumen Ejecutivo
    pdf.setFontSize(14)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Resumen Ejecutivo', 20, 50)
    
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`Ingresos Totales: ${currency.format(data.resumen.ingresosTotales)}`, 20, 60)
    pdf.text(`Total de Pedidos: ${data.resumen.pedidos}`, 20, 65)
    pdf.text(`Ticket Promedio: ${currency.format(data.resumen.promedioTicket)}`, 20, 70)
    
    // Estados de pedidos
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Estados de Pedidos', 20, 85)
    
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`• Completados: ${data.porEstado.COMPLETADA}`, 20, 95)
    pdf.text(`• Pendientes: ${data.porEstado.PENDIENTE}`, 20, 100)
    pdf.text(`• Cancelados: ${data.porEstado.CANCELADA}`, 20, 105)

    // Top Productos
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Top Productos Vendidos', 20, 120)
    
    pdf.setFontSize(9)
    pdf.setFont('helvetica', 'normal')
    data.topProductos.slice(0, 10).forEach((producto, index) => {
      const y = 130 + (index * 5)
      pdf.text(`${index + 1}. ${producto.nombre} (${producto.marca}) - ${producto.cantidadVendida} unidades`, 20, y)
    })

    // Top Clientes
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Top Clientes', 20, 200)
    
    pdf.setFontSize(9)
    pdf.setFont('helvetica', 'normal')
    data.topClientes.slice(0, 10).forEach((cliente, index) => {
      const y = 210 + (index * 5)
      pdf.text(`${index + 1}. ${cliente.nombre} - ${cliente.pedidos} pedidos - ${currency.format(cliente.totalGastado)}`, 20, y)
    })

    // Descargar
    const fileName = `reporte-ventas-${new Date().toISOString().slice(0, 10)}.pdf`
    pdf.save(fileName)

  } catch (error) {
    console.error('Error generando PDF simple:', error)
    throw new Error('Error al generar el PDF del reporte')
  }
}



