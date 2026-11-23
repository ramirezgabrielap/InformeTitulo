import { getLatestUpload } from '../../../services/dataUploads/dataUploadService'

export default defineEventHandler(() => getLatestUpload())
