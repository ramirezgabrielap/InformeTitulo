import type { DataUploadStatus, PrismaClient } from '../../server/generated/prisma/client'

const TEST_USER = { name: 'Pruebas', email: 'pruebas@example.com', passwordHash: 'sin-uso' }

export async function addUploadedInstallations(
  prisma: PrismaClient,
  productId: number,
  installations: number,
  dataDate = '2026-11-17',
  status: DataUploadStatus = 'SUCCEEDED'
) {
  const date = new Date(`${dataDate}T00:00:00Z`)
  const user = await prisma.user.upsert({ where: { email: TEST_USER.email }, update: {}, create: TEST_USER })
  const upload = await prisma.dataUpload.findFirst({ where: { dataDate: date, status } })
    ?? await prisma.dataUpload.create({
      data: { dataDate: date, fileName: 'prueba.csv', fileHash: `${dataDate}-${status}`, status, userId: user.id }
    })
  await prisma.uploadedInstallation.create({ data: { dataUploadId: upload.id, productId, installations } })
}
