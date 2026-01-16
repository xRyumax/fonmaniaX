import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

// Require JWT_SECRET from environment
const JWT_SECRET = process.env.JWT_SECRET as string
if (!JWT_SECRET) {
  throw new Error('La variable de entorno JWT_SECRET no está definida.')
}

// Google OAuth verification
async function verifyGoogleToken(credential: string) {
  try {
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`)
    const data = await response.json()
    
    if (response.ok && data.aud === process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
      return {
        email: data.email,
        name: data.name,
        picture: data.picture,
        email_verified: data.email_verified
      }
    }
    
    return null
  } catch (error) {
    console.error('Error verifying Google token:', error)
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    const { credential } = await request.json()

    if (!credential) {
      return NextResponse.json({ error: 'Credential is required' }, { status: 400 })
    }

    // Verify Google token
    const googleUser = await verifyGoogleToken(credential)
    
    if (!googleUser) {
      return NextResponse.json({ error: 'Invalid Google credential' }, { status: 401 })
    }

    if (!googleUser.email_verified) {
      return NextResponse.json({ error: 'Email not verified by Google' }, { status: 401 })
    }

    // Check if user exists in database
    let user = await prisma.cliente.findUnique({
      where: { email: googleUser.email }
    })

    // If user doesn't exist, create a new one
    if (!user) {
      // Generate a random password for Google users (they won't use it)
      const randomPassword = Math.random().toString(36).slice(-8)
      const hashedPassword = await bcrypt.hash(randomPassword, 10)
      
      // Generate a unique DNI placeholder (Google users might not have DNI initially)
      const uniqueDni = `GOOGLE_${Date.now()}_${Math.random().toString(36).slice(-6)}`

      user = await prisma.cliente.create({
        data: {
          nombre: googleUser.name,
          email: googleUser.email,
          dni: uniqueDni,
          hashPassword: hashedPassword,
        }
      })
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email,
        provider: 'google'
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        provider: 'google'
      }
    })

  } catch (error) {
    console.error('Google authentication error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
