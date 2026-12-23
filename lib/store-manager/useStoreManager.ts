import { storeManagerApi } from "./api";

/**
 * Hook that provides store manager API methods.
 * Wraps storeManagerApi to give a cleaner React hook interface.
 */
export function useStoreManager() {
  return {
    getDashboardSummary: storeManagerApi.getDashboardSummary,
    listProducts: storeManagerApi.listProducts,
    createProduct: storeManagerApi.createProduct,
    updateProduct: storeManagerApi.updateProduct,
    deleteProduct: storeManagerApi.deleteProduct,
    listOrders: storeManagerApi.listOrders,
    updateOrderStatus: storeManagerApi.updateOrderStatus,
    getProfile: storeManagerApi.getProfile,
    updateProfile: storeManagerApi.updateProfile,
  };
}