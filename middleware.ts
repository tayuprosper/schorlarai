import { type NextRequest } from 'next/server'
import { updateSession } from './utils/supabase/middleware'

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/projects/:path*',
    '/citations/:path*',
    '/analysis/:path*',
    '/settings/:path*',
    '/login',
    '/signup'
  ],
}
