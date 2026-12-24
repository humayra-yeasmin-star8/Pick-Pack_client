import { storeManagerApi } from "./api";

/**
 * Hook that provides store manager API methods.
 * Wraps storeManagerApi to give a cleaner React hook interface.
 */
export function useStoreManager() {
  return {
    createStore: storeManagerApi.createStore,
    getDashboardSummary: storeManagerApi.getDashboardSummary,
    listProducts: storeManagerApi.listProducts,
    listCategories: storeManagerApi.listCategories,
    createProduct: storeManagerApi.createProduct,
    updateProduct: storeManagerApi.updateProduct,
    deleteProduct: storeManagerApi.deleteProduct,
    listOrders: storeManagerApi.listOrders,
    getOrder: storeManagerApi.getOrder,
    updateOrderStatus: storeManagerApi.updateOrderStatus,
    getProfile: storeManagerApi.getProfile,
    updateProfile: storeManagerApi.updateProfile,
  };
}