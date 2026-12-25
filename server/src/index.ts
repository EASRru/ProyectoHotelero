import { app } from './app.js'
import { env } from './config/env.js'
import { logger } from './config/logger.js'
import { prisma } from './db/prisma.js'

async function main() {
  await prisma.$connect()
  logger.info('PostgreSQL conectado')

  const server = app.listen(env.PORT, () => {
    logger.info(`API Silva Industrias escuchando en http://localhost:${env.PORT}`)
  })

  const shutdown = (signal: string) => {
    logger.info({ signal }, 'Cerrando servidor...')
    server.close(() => {
      void prisma.$disconnect().finally(() => process.exit(0))
    })
    setTimeout(() => process.exit(1), 10_000).unref()
  }

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}

main().catch((error) => {
  logger.error({ err: error }, 'No se pudo arrancar la API')
  process.exit(1)
})
