/**
 * Contrôleur de génération PDF — Reçus de paiement et contrats de bail
 */
import { Request, Response } from 'express'
import PDFDocument from 'pdfkit'
import { prisma } from '../lib/prisma'

// Formater un montant
function formatAmount(amount: number, currency: string): string {
  return `${new Intl.NumberFormat('fr-FR').format(amount)} ${currency}`
}

// Formater une date
function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// ─── GET /api/pdf/receipt/:paymentId ────────────────────────
// Générer un reçu de paiement en PDF

export async function generateReceipt(req: Request, res: Response): Promise<void> {
  try {
    const { paymentId } = req.params

    const payment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        OR: [
          { lease: { ownerId: req.user!.id } },
          { tenant: { userId: req.user!.id } },
        ],
      },
      include: {
        tenant: true,
        lease: {
          include: {
            property: true,
            owner: { select: { firstName: true, lastName: true, email: true, phone: true } },
          },
        },
      },
    })

    if (!payment) {
      res.status(404).json({ error: 'Paiement introuvable' })
      return
    }

    if (payment.status !== 'PAID') {
      res.status(400).json({ error: 'Le paiement doit être confirmé pour générer un reçu' })
      return
    }

    const doc = new PDFDocument({ size: 'A4', margin: 60 })

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `inline; filename=recu-${payment.month}-${payment.id.slice(-6)}.pdf`)
    doc.pipe(res)

    const owner = payment.lease.owner
    const prop = payment.lease.property
    const tenant = payment.tenant

    // ── En-tête ──
    doc.fontSize(24).font('Helvetica-Bold').fillColor('#1E3A5F')
       .text('ROOFLY', { align: 'left' })
    doc.fontSize(10).font('Helvetica').fillColor('#999999')
       .text('Plateforme de gestion immobilière', { align: 'left' })

    doc.moveDown(0.5)
    doc.moveTo(60, doc.y).lineTo(535, doc.y).strokeColor('#E5E7EB').stroke()
    doc.moveDown(1)

    // ── Titre ──
    doc.fontSize(18).font('Helvetica-Bold').fillColor('#1E3A5F')
       .text('Reçu de paiement', { align: 'center' })
    doc.moveDown(0.3)
    doc.fontSize(10).font('Helvetica').fillColor('#6B7280')
       .text(`N° ${payment.id.slice(-8).toUpperCase()} — ${payment.month}`, { align: 'center' })
    doc.moveDown(1.5)

    // ── Infos propriétaire / locataire ──
    const yInfo = doc.y
    doc.fontSize(9).font('Helvetica-Bold').fillColor('#1E3A5F').text('PROPRIÉTAIRE', 60, yInfo)
    doc.fontSize(10).font('Helvetica').fillColor('#374151')
       .text(`${owner.firstName} ${owner.lastName}`, 60, yInfo + 15)
    if (owner.email) doc.text(owner.email, 60, doc.y + 2)
    if (owner.phone) doc.text(owner.phone, 60, doc.y + 2)

    doc.fontSize(9).font('Helvetica-Bold').fillColor('#1E3A5F').text('LOCATAIRE', 320, yInfo)
    doc.fontSize(10).font('Helvetica').fillColor('#374151')
       .text(`${tenant.firstName} ${tenant.lastName}`, 320, yInfo + 15)
    if (tenant.email) doc.text(tenant.email, 320, doc.y + 2)
    if (tenant.phone) doc.text(tenant.phone, 320, doc.y + 2)

    doc.y = Math.max(doc.y, yInfo + 60)
    doc.moveDown(1.5)

    // ── Détails du paiement ──
    doc.moveTo(60, doc.y).lineTo(535, doc.y).strokeColor('#E5E7EB').stroke()
    doc.moveDown(0.8)

    const details = [
      ['Bien immobilier', `${prop.name} — ${prop.address}, ${prop.city}`],
      ['Période', payment.month],
      ['Date de paiement', payment.paidAt ? formatDate(payment.paidAt) : '—'],
      ['Méthode', payment.method ?? 'Non spécifié'],
      ['Référence', payment.gatewayTransactionId ?? '—'],
    ]

    for (const [label, value] of details) {
      const y = doc.y
      doc.fontSize(9).font('Helvetica-Bold').fillColor('#6B7280').text(label, 60, y)
      doc.fontSize(10).font('Helvetica').fillColor('#374151').text(value, 200, y)
      doc.moveDown(0.6)
    }

    doc.moveDown(0.5)
    doc.moveTo(60, doc.y).lineTo(535, doc.y).strokeColor('#E5E7EB').stroke()
    doc.moveDown(1)

    // ── Montant ──
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#1E3A5F')
       .text('MONTANT TOTAL', 60, doc.y)
    doc.fontSize(22).font('Helvetica-Bold').fillColor('#D4AF37')
       .text(formatAmount(payment.amount, payment.currency), 60, doc.y + 5)

    doc.moveDown(2)

    // ── Pied de page ──
    doc.moveTo(60, doc.y).lineTo(535, doc.y).strokeColor('#E5E7EB').stroke()
    doc.moveDown(0.5)
    doc.fontSize(8).font('Helvetica').fillColor('#9CA3AF')
       .text('Ce reçu est généré automatiquement par Roofly. Il fait office de justificatif de paiement.', { align: 'center' })
    doc.text(`Généré le ${formatDate(new Date())}`, { align: 'center' })

    doc.end()
  } catch (error) {
    console.error('Receipt PDF error:', error)
    res.status(500).json({ error: 'Erreur lors de la génération du reçu' })
  }
}

// ─── GET /api/pdf/contract/:leaseId ─────────────────────────
// Générer un contrat de bail en PDF

export async function generateContract(req: Request, res: Response): Promise<void> {
  try {
    const { leaseId } = req.params

    const lease = await prisma.lease.findFirst({
      where: {
        id: leaseId,
        OR: [
          { ownerId: req.user!.id },
          { tenant: { userId: req.user!.id } },
        ],
      },
      include: {
        property: true,
        tenant: true,
        owner: { select: { firstName: true, lastName: true, email: true, phone: true, country: true } },
      },
    })

    if (!lease) {
      res.status(404).json({ error: 'Contrat introuvable' })
      return
    }

    const doc = new PDFDocument({ size: 'A4', margin: 60 })

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `inline; filename=contrat-${lease.id.slice(-6)}.pdf`)
    doc.pipe(res)

    const { owner, tenant, property } = lease

    // ── En-tête ──
    doc.fontSize(24).font('Helvetica-Bold').fillColor('#1E3A5F')
       .text('ROOFLY', { align: 'center' })
    doc.fontSize(10).font('Helvetica').fillColor('#999999')
       .text('Plateforme de gestion immobilière', { align: 'center' })
    doc.moveDown(1.5)

    // ── Titre ──
    doc.fontSize(20).font('Helvetica-Bold').fillColor('#1E3A5F')
       .text('CONTRAT DE BAIL', { align: 'center' })
    doc.moveDown(0.3)
    doc.fontSize(10).font('Helvetica').fillColor('#6B7280')
       .text(`Réf. ${lease.id.slice(-8).toUpperCase()}`, { align: 'center' })
    doc.moveDown(1.5)

    doc.moveTo(60, doc.y).lineTo(535, doc.y).strokeColor('#1E3A5F').lineWidth(2).stroke()
    doc.lineWidth(1)
    doc.moveDown(1)

    // ── Article 1 — Parties ──
    doc.fontSize(13).font('Helvetica-Bold').fillColor('#1E3A5F')
       .text('Article 1 — Les parties')
    doc.moveDown(0.5)

    doc.fontSize(10).font('Helvetica').fillColor('#374151')
    doc.text(`Le Bailleur : ${owner.firstName} ${owner.lastName}`)
    if (owner.email) doc.text(`Email : ${owner.email}`)
    if (owner.phone) doc.text(`Téléphone : ${owner.phone}`)
    doc.moveDown(0.5)
    doc.text(`Le Preneur : ${tenant.firstName} ${tenant.lastName}`)
    if (tenant.email) doc.text(`Email : ${tenant.email}`)
    if (tenant.phone) doc.text(`Téléphone : ${tenant.phone}`)
    doc.moveDown(1)

    // ── Article 2 — Objet du bail ──
    doc.fontSize(13).font('Helvetica-Bold').fillColor('#1E3A5F')
       .text('Article 2 — Objet du bail')
    doc.moveDown(0.5)
    doc.fontSize(10).font('Helvetica').fillColor('#374151')
    doc.text(`Le Bailleur loue au Preneur le bien immobilier suivant :`)
    doc.moveDown(0.3)
    doc.font('Helvetica-Bold').text(`${property.name}`)
    doc.font('Helvetica').text(`${property.address}, ${property.city}, ${property.country}`)
    if (property.surface) doc.text(`Surface : ${property.surface} m²`)
    if (property.rooms) doc.text(`Nombre de pièces : ${property.rooms}`)
    doc.moveDown(1)

    // ── Article 3 — Durée ──
    doc.fontSize(13).font('Helvetica-Bold').fillColor('#1E3A5F')
       .text('Article 3 — Durée')
    doc.moveDown(0.5)
    doc.fontSize(10).font('Helvetica').fillColor('#374151')
    doc.text(`Date de début : ${formatDate(lease.startDate)}`)
    if (lease.endDate) doc.text(`Date de fin : ${formatDate(lease.endDate)}`)
    else doc.text('Durée : indéterminée')
    doc.moveDown(1)

    // ── Article 4 — Loyer ──
    doc.fontSize(13).font('Helvetica-Bold').fillColor('#1E3A5F')
       .text('Article 4 — Loyer et charges')
    doc.moveDown(0.5)
    doc.fontSize(10).font('Helvetica').fillColor('#374151')
    doc.text(`Loyer mensuel : ${formatAmount(lease.rentAmount, lease.currency)}`)
    doc.text(`Dépôt de garantie : ${formatAmount(lease.deposit, lease.currency)}`)
    doc.text(`Jour de paiement : le ${lease.paymentDay} de chaque mois`)
    doc.moveDown(1)

    // ── Article 5 — Conditions ──
    doc.fontSize(13).font('Helvetica-Bold').fillColor('#1E3A5F')
       .text('Article 5 — Conditions g��nérales')
    doc.moveDown(0.5)
    doc.fontSize(9).font('Helvetica').fillColor('#6B7280')
    doc.text(
      'Le Preneur s\'engage à utiliser les lieux conformément à leur destination, à maintenir le bien en bon état ' +
      'd\'entretien et à signaler toute dégradation ou dysfonctionnement au Bailleur dans les meilleurs délais. ' +
      'Le Bailleur s\'engage à assurer la jouissance paisible du bien au Preneur pendant toute la durée du bail.',
      { lineGap: 3 },
    )
    doc.moveDown(1.5)

    // ── Signatures ──
    doc.moveTo(60, doc.y).lineTo(535, doc.y).strokeColor('#E5E7EB').stroke()
    doc.moveDown(1)

    const ySign = doc.y
    doc.fontSize(10).font('Helvetica-Bold').fillColor('#1E3A5F')
    doc.text('Le Bailleur', 60, ySign)
    doc.text('Le Preneur', 320, ySign)
    doc.moveDown(0.3)
    doc.fontSize(9).font('Helvetica').fillColor('#6B7280')
    doc.text(`${owner.firstName} ${owner.lastName}`, 60, ySign + 15)
    doc.text(`${tenant.firstName} ${tenant.lastName}`, 320, ySign + 15)

    // Lignes de signature
    doc.moveTo(60, ySign + 50).lineTo(240, ySign + 50).strokeColor('#D1D5DB').stroke()
    doc.moveTo(320, ySign + 50).lineTo(500, ySign + 50).strokeColor('#D1D5DB').stroke()

    doc.moveDown(5)

    // ── Footer ──
    doc.fontSize(7).font('Helvetica').fillColor('#9CA3AF')
       .text(`Document généré automatiquement par Roofly le ${formatDate(new Date())}. Ce document fait office de contrat de bail entre les parties.`, { align: 'center' })

    doc.end()
  } catch (error) {
    console.error('Contract PDF error:', error)
    res.status(500).json({ error: 'Erreur lors de la génération du contrat' })
  }
}
