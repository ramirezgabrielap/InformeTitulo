import { getPrisma } from '../utils/database'

export async function findLatestSucceededUploadId() {
  const prisma = await getPrisma()
  const upload = await prisma.dataUpload.findFirst({
    where: { status: 'SUCCEEDED' },
    orderBy: [{ dataDate: 'desc' }, { id: 'desc' }],
    select: { id: true }
  })
  return upload?.id ?? null
}
