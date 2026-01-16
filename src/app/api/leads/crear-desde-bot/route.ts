// src/app/api/leads/crear-desde-bot/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { notificarVendedorWhatsApp } from '@/lib/whatsapp/twilioClient'

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  try {
    const { nombre, telefono, producto, conversacionId } = await req.json()
    
    console.log('📝 Creando lead desde bot:', { nombre, telefono, producto })
    
    // Validar datos
    if (!nombre || !telefono || !producto) {
      return NextResponse.json({ 
        error: 'Datos incompletos' 
      }, { status: 400 })
    }
    
    // Crear lead
    const lead = await prisma.lead.create({
      data: {
        nombre,
        telefono,
        producto,
        conversacionId,
        estado: 'PENDIENTE_LLAMADA',
        prioridad: 'ALTA',
        origen: 'WhatsApp Bot'
      }
    })
    
    console.log('✅ Lead creado:', lead.id)
    
    // Buscar vendedor disponible (con menor carga de leads)
    const vendedor = await prisma.usuario.findFirst({
      where: {
        rol: 'VENDEDOR',
        activo: true
      },
      include: {
        _count: {
          select: {
            leadsAsignados: {
              where: {
                estado: 'PENDIENTE_LLAMADA'
              }
            }
          }
        }
      },
      orderBy: {
        leadsAsignados: {
          _count: 'asc'
        }
      }
    })
    
    if (vendedor) {
      // Asignar vendedor al lead
      await prisma.lead.update({
        where: { id: lead.id },
        data: { vendedorAsignado: vendedor.id }
      })
      
      console.log('👤 Vendedor asignado:', vendedor.nombre)
      
      // Crear notificación en BD
      await prisma.notificacionVendedor.create({
        data: {
          vendedorId: vendedor.id,
          leadId: lead.id,
          tipo: 'DASHBOARD',
          mensaje: `Nuevo lead: ${nombre} - ${telefono} - ${producto}`,
          enviado: true
        }
      })
      
      // Notificar por WhatsApp (si el vendedor tiene teléfono)
      if (vendedor.telefono) {
        await notificarVendedorWhatsApp(
          vendedor.telefono,
          nombre,
          telefono,
          producto
        )
        console.log('📱 Notificación WhatsApp enviada al vendedor')
      }
      
      // TODO: Enviar notificación por Socket.io
      // TODO: Enviar email
      // TODO: Enviar SMS
      
      return NextResponse.json({ 
        success: true, 
        leadId: lead.id,
        vendedorAsignado: vendedor.nombre
      })
    } else {
      console.warn('⚠️ No hay vendedores disponibles')
      
      return NextResponse.json({ 
        success: true, 
        leadId: lead.id,
        vendedorAsignado: null,
        warning: 'No hay vendedores disponibles'
      })
    }
    
  } catch (error: any) {
    console.error('❌ Error al crear lead:', error)
    return NextResponse.json({ 
      error: error.message 
    }, { status: 500 })
  }
}

// Endpoint GET para listar leads (opcional)
export async function GET(req: NextRequest) {
  try {
    const leads = await prisma.lead.findMany({
      where: {
        estado: 'PENDIENTE_LLAMADA'
      },
      include: {
        vendedor: {
          select: {
            nombre: true,
            telefono: true
          }
        }
      },
      orderBy: {
        creadoEn: 'desc'
      },
      take: 50
    })
    
    return NextResponse.json({ leads })
  } catch (error: any) {
    return NextResponse.json({ 
      error: error.message 
    }, { status: 500 })
  }
}
