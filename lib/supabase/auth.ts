import { createBrowserClient } from './client'

// Función para autenticación con Google
export async function signInWithGoogle() {
  const supabase = createBrowserClient()
  
  const redirectUrl = process.env.NEXT_PUBLIC_APP_URL 
    ? `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback` 
    : `${window.location.origin}/auth/callback`
  
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: redirectUrl,
    },
  })

  if (error) {
    console.error('Error signing in with Google:', error)
    throw error
  }

  return data
}
// Función para cerrar sesión
export async function signOut() {
  const supabase = createBrowserClient()
  
  const { error } = await supabase.auth.signOut()
  
  if (error) {
    console.error('Error signing out:', error)
    throw error
  }

  // Redireccionar a la página principal
  window.location.href = '/'
}

// Obtener usuario actual (para cliente)
export async function getUser() {
  const supabase = createBrowserClient()
  
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error) {
    // AuthSessionMissingError es esperado cuando no hay sesión activa
    // No es un error, simplemente significa que el usuario no está autenticado
    return null
  }

  return user
}

// Obtener sesión actual (para cliente)
export async function getSession() {
  const supabase = createBrowserClient()
  
  const { data: { session }, error } = await supabase.auth.getSession()
  
  if (error) {
    // No loggear error, simplemente retornar null
    return null
  }

  return session
}