// Script de création d'un compte admin Roofly
// Usage : npm run admin:create
import { createClient } from '@supabase/supabase-js'
import { PrismaClient } from '@prisma/client'
import * as dotenv from 'dotenv'
import { existsSync } from 'fs'
import { resolve } from 'path'

// Charge d'abord .env puis bascule sur `env` (nom sans le point) si présent
for (const name of ['.env', 'env', '.env.local']) {
  const p = resolve(process.cwd(), name)
  if (existsSync(p)) dotenv.config({ path: p, override: false })
}

const ADMIN_EMAIL = 'agaolidaognimghislain@gmail.com'
const ADMIN_PASSWORD = process.env.ADMIN_INITIAL_PASSWORD ?? 'Roofly@Admin2026!'
const ADMIN_FIRST_NAME = 'Ghislain'
const ADMIN_LAST_NAME = 'Agaolidaognim'

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceKey) {
    console.error('\n❌ Variables manquantes')
    console.error('   Renseigne SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY dans backend/.env')
    console.error('   (DATABASE_URL et DIRECT_URL aussi requises pour Prisma)')
    console.error('\n   Exemple :')
    console.error('     cp backend/env backend/.env  # puis éditer les valeurs')
    console.error('     npm run admin:create')
    process.exit(1)
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const prisma = new PrismaClient()

  console.log(`→ Création/mise à jour du compte admin ${ADMIN_EMAIL}`)

  // 1. Chercher si l'utilisateur existe déjà dans Supabase Auth
  const { data: list, error: listErr } = await supabase.auth.admin.listUsers()
  if (listErr) throw listErr
  let authUser = list.users.find((u) => u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase())

  if (!authUser) {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true,
      user_metadata: { firstName: ADMIN_FIRST_NAME, lastName: ADMIN_LAST_NAME, role: 'ADMIN' },
    })
    if (createErr) throw createErr
    authUser = created.user
    console.log(`  ✓ Compte Supabase créé (id=${authUser.id})`)
  } else {
    // Forcer reset du mot de passe et confirmer l'email
    await supabase.auth.admin.updateUserById(authUser.id, {
      password: ADMIN_PASSWORD,
      email_confirm: true,
    })
    console.log(`  ✓ Compte Supabase existant — mot de passe réinitialisé (id=${authUser.id})`)
  }

  // 2. Upsert le profil Prisma avec rôle ADMIN (id = auth id Supabase)
  const profile = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {
      role: 'ADMIN',
      plan: 'BUSINESS',
      firstName: ADMIN_FIRST_NAME,
      lastName: ADMIN_LAST_NAME,
      emailVerified: true,
      isActive: true,
    },
    create: {
      id: authUser.id,
      email: ADMIN_EMAIL,
      firstName: ADMIN_FIRST_NAME,
      lastName: ADMIN_LAST_NAME,
      phone: '+229 00000000',
      country: 'BJ',
      role: 'ADMIN',
      plan: 'BUSINESS',
      emailVerified: true,
      isActive: true,
    },
  })

  console.log(`  ✓ Profil Prisma OK (id=${profile.id}, role=${profile.role})`)
  console.log('\n✅ Admin prêt.')
  console.log(`   Email    : ${ADMIN_EMAIL}`)
  console.log(`   Mot de passe : ${ADMIN_PASSWORD}`)
  console.log('   → Change-le dès la première connexion.')

  await prisma.$disconnect()
}

main().catch((e) => {
  console.error('❌ Échec création admin :', e)
  process.exit(1)
})
