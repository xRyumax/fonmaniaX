import { NextRequest, NextResponse } from 'next/server'

function decodeJwtPayload(token: string): any | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = atob(base64)
    return JSON.parse(json)
  } catch {
    return null
  }
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const token = req.cookies.get('token')?.value || ''

  // Protege /account/* (requiere estar autenticado)
  if (pathname.startsWith('/account')) {
    if (!token) {
      const url = new URL('/login', req.url)
      url.searchParams.set('next', pathname)
      return NextResponse.redirect(url)
    }
    return NextResponse.next()
  }

  // Protege /admin/* (requiere rol ADMIN)
  if (pathname.startsWith('/admin')) {
    // Si el usuario ya está en la página de login de admin, no hacer nada
    if (pathname === '/admin/login') {
      return NextResponse.next();
    }

    if (!token) {
      const url = new URL('/admin/login', req.url)
      url.searchParams.set('next', pathname)
      return NextResponse.redirect(url)
    }
    
    const payload = decodeJwtPayload(token)
    // Si el token no es válido o el rol no es ADMIN, redirigir al login de admin
    if (!payload || payload.role !== 'ADMIN') {
      const url = new URL('/admin/login', req.url)
      url.searchParams.set('from', pathname) // Opcional: para mostrar un error
      // Limpiamos la cookie inválida para forzar el re-login
      const response = NextResponse.redirect(url);
      response.cookies.delete('token');
      return response;
    }

    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  // No aplicar middleware a rutas de API, assets de Next.js, o archivos públicos
  matcher: [
    '/admin/:path*',
    '/account/:path*',
    // Excluir la página de login de admin de la protección de /admin/*
    // Aunque ya se maneja en la lógica, es buena práctica ser explícito si es posible
    // Nota: Negative lookaheads no son soportados en `matcher`.
    // La lógica dentro del middleware se encargará de la exclusión.
  ],
}
