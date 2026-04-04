import { supabase } from './supabase'

// Helpers d'authentification Supabase (côté serveur, service_role_key)

/**
 * Valide un access token Supabase et retourne l'utilisateur auth
 */
export async function validateToken(token: string) {
  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) return null
  return data.user
}

/**
 * Crée un utilisateur dans Supabase Auth (admin)
 */
export async function createAuthUser(email: string, password: string, metadata?: Record<string, unknown>) {
  return supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: metadata,
  })
}

/**
 * Supprime un utilisateur Supabase Auth (admin)
 */
export async function deleteAuthUser(userId: string) {
  return supabase.auth.admin.deleteUser(userId)
}

/**
 * Génère un lien de réinitialisation de mot de passe (admin)
 */
export async function generatePasswordResetLink(email: string, redirectTo: string) {
  return supabase.auth.admin.generateLink({
    type: 'recovery',
    email,
    options: { redirectTo },
  })
}
