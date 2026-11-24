import { countPendingProducts } from '../products/productService'

export async function getDashboardAlerts() {
  const pendingProducts = await countPendingProducts()
  return { pendingProducts }
}
