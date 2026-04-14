// Promeut un compte existant en ADMIN (ne touche pas au mot de passe)
// Usage : npx tsx scripts/promote-admin.ts
import { PrismaClient } from '@prisma/client'
import * as dotenv from 'dotenv'

dotenv.config()

const TARGET_EMAIL = 'agaolidaognimghislain@gmail.com'

async function main() {
  const prisma = new PrismaClient()

  const user = await prisma.user.findUnique({ where: { email: TARGET_EMAIL } })
  if (!user) {
    throw new Error(`Aucun utilisateur trouvé pour ${TARGET_EMAIL}`)
  }

  if (user.role === 'ADMIN') {
    console.log(`ℹ  ${TARGET_EMAIL} est déjà ADMIN — aucune modification.`)
  } else {
    const updated = await prisma.user.update({
      where: { email: TARGET_EMAIL },
      data: { role: 'ADMIN', plan: 'BUSINESS', isActive: true },
    })
    console.log(`✅ ${TARGET_EMAIL} promu ADMIN (id=${updated.id})`)
  }

  await prisma.$disconnect()
}

main().catch((e) => {
  console.error('❌ Échec promotion admin :', e)
  process.exit(1)
})
