import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import type { NextFunction, Request, Response } from 'express'
import multer from 'multer'
import { env } from '../../config/env.js'
import { ApiError, badRequest } from '../../lib/apiError.js'

export const uploadDir = path.resolve(process.cwd(), env.UPLOAD_DIR)
mkdirSync(uploadDir, { recursive: true })

const mimeExtensions: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
}

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDir),
  filename: (_req, file, callback) => {
    const extension = mimeExtensions[file.mimetype] ?? '.bin'
    callback(null, `${randomUUID()}${extension}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!mimeExtensions[file.mimetype]) {
      callback(badRequest('Solo se permiten imágenes JPG, PNG, WEBP o AVIF'))
      return
    }
    callback(null, true)
  },
})

export function uploadSingle(req: Request, res: Response, next: NextFunction) {
  upload.single('file')(req, res, (error: unknown) => {
    if (error) {
      if (error instanceof ApiError) {
        next(error)
        return
      }
      next(new ApiError(400, 'UPLOAD_ERROR', 'No se pudo subir la imagen (máximo 5 MB)'))
      return
    }
    next()
  })
}
