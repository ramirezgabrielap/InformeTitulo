import { z } from 'zod'

export const committeeQuerySchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional()
})

export type CommitteeQuery = z.infer<typeof committeeQuerySchema>
