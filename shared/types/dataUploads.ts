export type DataUploadStatus = 'SUCCEEDED' | 'FAILED' | 'DELETED'

export interface UploadRowError {
  row: number
  column: string
  problem: string
}

interface UploadHeader {
  id: number
  dataDate: string
  uploadedAt: string
  status: DataUploadStatus
  userName: string
}

export interface UploadListRow extends UploadHeader {
  rows: number | null
}

export interface CurrentUpload {
  id: number
  dataDate: string
  rows: number
  pendingNewProducts: number
}

export interface ProcessedUpload extends UploadHeader {
  isCurrent: boolean
  isOlderThanCurrent: boolean
  rows?: number
  pendingNewProducts?: number
  errorCount?: number
}

export interface LatestUploads {
  current: CurrentUpload | null
  lastProcessed: ProcessedUpload
}

export interface UploadPreview {
  dataDate: string | null
  blocking: string | null
  errors: UploadRowError[]
  errorCount: number
  products: number
  brands: number
  installations: number
  newProducts: number
  newBrands: number
  missingProducts: number
  identicalTo: { id: number, dataDate: string } | null
}

export interface UploadDetail extends UploadHeader {
  errors: UploadRowError[]
  summary: {
    products: number
    brands: number
    installations: number
    newProducts: number
    missingProducts: number
  } | null
}

export interface SnapshotRow {
  productId: number
  product: string
  brand: string
  installations: number
  isNewProduct: boolean
  isNewBrand: boolean
}
