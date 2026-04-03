import TelegramBot from 'node-telegram-bot-api'

let bot: TelegramBot | null = null

// Initialisation lazy du bot Telegram
function getBot(): TelegramBot | null {
  if (!process.env.TELEGRAM_BOT_TOKEN) return null
  if (!bot) {
    bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: false })
  }
  return bot
}

// Envoi silencieux — ne propage jamais l'erreur
export async function sendTelegramNotification(message: string): Promise<void> {
  try {
    if (process.env.NODE_ENV !== 'production') {
      if (process.env.NODE_ENV !== 'test') {
        console.log('[TELEGRAM]', message)
      }
      return
    }
    const telegramBot = getBot()
    if (!telegramBot || !process.env.TELEGRAM_CHAT_ID) return
    await telegramBot.sendMessage(process.env.TELEGRAM_CHAT_ID, message, {
      parse_mode: 'Markdown',
    })
  } catch (_error) {
    // Erreur silencieuse — ne jamais bloquer la réponse HTTP
  }
}

// Formatage date pour les messages Telegram
export function formatTelegramDate(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Africa/Lome',
  })
}

export function formatTelegramTime(date: Date): string {
  return date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Lome',
  })
}
