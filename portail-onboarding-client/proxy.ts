import { type NextRequest } from 'next/server'
import { updateSession } from '@/utils/supabase/middleware'

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Matcher pour toutes les requêtes sauf celles commençant par :
     * - _next/static (fichiers statiques)
     * - _next/image (images optimisées)
     * - favicon.ico (favicon)
     * - tous les fichiers d'images/assets
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
