import { getSpecialists } from '../../../services/specialists/specialistService'

export default defineEventHandler(() => getSpecialists())
