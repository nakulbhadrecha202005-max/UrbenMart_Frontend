import axios from "axios";

const api_url = axios.create({
  baseURL: "https://urbenmart-backend.onrender.com",
  withCredentials: true,
});

export function login(data) {
  return api_url.post("/auth/login_user", data, {
    headers: {
      "X-Screen-Width": window.innerWidth,
      "X-Screen-Height": window.innerHeight,
      "X-OS": navigator.platform,
      "X-User-Agent": navigator.userAgent,
    },
  });
}

export function signup(data) {
  return api_url.post("/auth/signup_user", data, {
    headers: {
      "X-Screen-Width": window.innerWidth,
      "X-Screen-Height": window.innerHeight,
      "X-OS": navigator.platform,
      "X-User-Agent": navigator.userAgent,
    },
  });
}

export async function checkAuth() {
  try {
    const response = await api_url.get("/check_authentication");
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Authentication check failed",
    );
  }
}

export async function getProfile() {
  try {
    const response = await api_url.get("/check_authentication");
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Failed to fetch profile");
  }
}

export async function addCategory(data) {
  try {
    const response = await api_url.post(
      "/admin_managements/Add_category",
      data,
      {
        withCredentials: true,
      },
    );
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Failed to add category");
  }
}

export async function getCategories(formData) {
  try {
    const response = await api_url.get(
      "/admin_managements/Get_category",
      formData,
      {
        withCredentials: true,
      },
    );
    return response.data;
  } catch (error) {
    // throw new Error(error.response?.data?.message || "Authentication check failed");
    throw error;
  }
}

export function search_Category() {
  return api_url.get(`/admin_managements/categoriesSearch?search=Electronics}`);
}

export function updateCategory({ id, data }) {
  return api_url.put(`/admin_managements/Update_category/${id}`, data);
}

export function deleteCategory(id) {
  return api_url.delete(`/admin_managements/Delete_category/${id}`);
}

export async function Fetch_Products(page = 1, limit = 10) {
  try {
    const response = await api_url.get(
      `/Products/Get_Products?page=${page}&limit=${limit}`,
    );
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to Fetch Products",
    );
  }
}

export async function Fetch_Products_Wishlist() {
  try {
    const response = await api_url.get(`/Products/Get_Products`);
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to Fetch Products",
    );
  }
}

export async function Fetch_Individual_Products(id) {
  try {
    const response = await api_url.get(`/Products/Get_Products/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to Fetch Products",
    );
  }
}

export async function deleteProduct(id) {
  try {
    const response = await api_url.delete(`/Products/Delete_Product/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to delete product",
    );
  }
}

export async function updateProduct({ id, data }) {
  try {
    const response = await api_url.patch(
      `/Products/Update_Data_Products/${id}`,
      data,
    );
    return response.data;
  } catch (error) {
    throw error;
    // (error.response?.data?.message || "Failed to update product");
  }
}

export async function Add_Products(data) {
  try {
    const response = await api_url.post("/Products/add", data, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Failed to add category");
  }
}

export async function Add_To_Cart(data) {
  try {
    const response = await api_url.post("/Add_To_Cart/cart", data, {
      withCredentials: true,
    });

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to add product to cart",
    );
  }
}

export async function Get_Cart(userId) {
  try {
    const response = await api_url.get(`/Add_To_Cart/cart/${userId}`, {
      withCredentials: true,
    });

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to fetch cart data",
    );
  }
}

export async function Update_Cart_Quantity({ userId, productId, quantity }) {
  try {
    const response = await api_url.patch(
      `/Add_To_Cart/cart/${userId}/${productId}`,
      { quantity },
      { withCredentials: true },
    );

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to update quantity",
    );
  }
}

export async function Delete_Cart({ userId, productId }) {
  try {
    const response = await api_url.delete(
      `/Add_To_Cart/cart/${userId}/${productId}`,
      { withCredentials: true },
    );

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to remove product",
    );
  }
}

export async function Confirm_Order(data) {
  try {
    const response = await api_url.post("/Order/Confirm_order", data, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Failed to place order");
  }
}

export async function Get_All_Orders() {
  try {
    const response = await api_url.get("/Order/Confirm_order", {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Failed to fetch orders");
  }
}

export async function Get_User_Orders() {
  try {
    const response = await api_url.get("/Order/Confirm_order/user/me", {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to fetch your orders",
    );
  }
}

export async function Get_Order_By_Id(id) {
  try {
    const response = await api_url.get(`/Order/Confirm_order/${id}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to fetch order details",
    );
  }
}

export async function Update_Order({ id, data }) {
  try {
    const response = await api_url.put(`/Order/Confirm_order/${id}`, data, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Failed to update order");
  }
}

export async function Delete_Order(id) {
  try {
    const response = await api_url.delete(`/Order/Confirm_order/${id}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Failed to delete order");
  }
}

export async function Customer_Update_Order({ id, data }) {
  try {
    const response = await api_url.patch(
      `/Order/Confirm_order/${id}/customer`,
      data,
      { withCredentials: true },
    );
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Failed to update your order",
    );
  }
}

//     try {
//         const response = await api_url.post("/Products/Get_Watchlist_Products", { productIds });
//         return response.data;
//     } catch (error) {
//         throw new Error(error.response?.data?.message || "Failed to fetch wishlist products");
//     }
// }

const SIZE_CATEGORIES = [
  "cloths",
  "clothes",
  "clothing",
  "fashion",
  "apparel",
  "footware",
  "footwear",
];

export function isSizeRequiredForProduct(product) {
  if (!product) return false;
  if (Array.isArray(product.sizes) && product.sizes.length > 0) return true;
  const cat = (product.category || "").toLowerCase().trim();
  if (!cat) return false;
  return (
    SIZE_CATEGORIES.includes(cat) ||
    SIZE_CATEGORIES.includes("cloth") ||
    SIZE_CATEGORIES.includes("clothes") ||
    SIZE_CATEGORIES.includes("cloths") ||
    SIZE_CATEGORIES.includes("clothing") ||
    SIZE_CATEGORIES.includes("fashion") ||
    SIZE_CATEGORIES.includes("apparel") ||
    SIZE_CATEGORIES.includes("garment") ||
    SIZE_CATEGORIES.includes("wear") ||
    SIZE_CATEGORIES.includes("footwear") ||
    SIZE_CATEGORIES.includes("footware") ||
    SIZE_CATEGORIES.includes("shoe") ||
    SIZE_CATEGORIES.includes("shoes")
  );
}

export function getAvailableSizes(product) {
  if (Array.isArray(product?.sizes) && product.sizes.length > 0) {
    return product.sizes;
  }
  const cat = (product?.category || "").toLowerCase().trim();
  if (cat.includes("footw")) {
    return ["6", "7", "8", "9", "10", "11"];
  }
  return ["S", "M", "L", "XL", "XXL"];
}

export default function ApiPage() {
  return null;
}
