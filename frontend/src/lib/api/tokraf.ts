import { api } from "./client";
import type { components } from "./schema";

type Envelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

export type TokrafProduct = components["schemas"]["TokrafProduct"];
export type TokrafCategory = components["schemas"]["TokrafCategory"];
export type TokrafStoreProfile = components["schemas"]["TokrafStoreProfile"];
export type TokrafProductInput = components["schemas"]["TokrafProductInput"];
export type TokrafCategoryInput = components["schemas"]["TokrafCategoryInput"];
export type TokrafStoreProfileInput = components["schemas"]["TokrafStoreProfileInput"];

function requireData<T>(data: Envelope<T> | undefined, fallback: string): T {
  if (!data?.success || data.data === undefined) {
    throw new Error(data?.message ?? fallback);
  }
  return data.data;
}

export async function listProducts(search = "") {
  const { data, response } = await api.GET("/tokraf/products", {
    params: {
      query: {
        page: 1,
        limit: 100,
        ...(search ? { search } : {}),
      },
    },
  });
  if (!response.ok) {
    throw new Error(data?.message ?? "Gagal memuat produk TOKRAF.");
  }
  return requireData<TokrafProduct[]>(data, "Gagal memuat produk TOKRAF.");
}

export async function getProduct(id: number) {
  const { data, response } = await api.GET("/tokraf/products/{id}", {
    params: { path: { id } },
  });
  if (!response.ok) {
    throw new Error(data?.message ?? "Produk TOKRAF tidak ditemukan.");
  }
  return requireData<TokrafProduct>(data, "Produk TOKRAF tidak ditemukan.");
}

export async function createProduct(input: TokrafProductInput) {
  const { data, response } = await api.POST("/tokraf/products", { body: input });
  if (!response.ok) {
    throw new Error(data?.message ?? "Produk TOKRAF gagal disimpan.");
  }
  return requireData<TokrafProduct>(data, "Produk TOKRAF gagal disimpan.");
}

export async function updateProduct(id: number, input: TokrafProductInput) {
  const { data, response } = await api.PUT("/tokraf/products/{id}", {
    params: { path: { id } },
    body: input,
  });
  if (!response.ok) {
    throw new Error(data?.message ?? "Produk TOKRAF gagal diperbarui.");
  }
  return requireData<TokrafProduct>(data, "Produk TOKRAF gagal diperbarui.");
}

export async function deleteProduct(id: number) {
  const { data, response } = await api.DELETE("/tokraf/products/{id}", {
    params: { path: { id } },
  });
  if (!response.ok || data?.success !== true) {
    throw new Error(data?.message ?? "Produk TOKRAF gagal dihapus.");
  }
}

export async function listCategories() {
  const { data, response } = await api.GET("/tokraf/categories");
  if (!response.ok) {
    throw new Error(data?.message ?? "Gagal memuat kategori TOKRAF.");
  }
  return requireData<TokrafCategory[]>(data, "Gagal memuat kategori TOKRAF.");
}

export async function createCategory(input: TokrafCategoryInput) {
  const { data, response } = await api.POST("/tokraf/categories", { body: input });
  if (!response.ok) {
    throw new Error(data?.message ?? "Kategori TOKRAF gagal disimpan.");
  }
  return requireData<TokrafCategory>(data, "Kategori TOKRAF gagal disimpan.");
}

export async function updateCategory(id: number, input: TokrafCategoryInput) {
  const { data, response } = await api.PUT("/tokraf/categories/{id}", {
    params: { path: { id } },
    body: input,
  });
  if (!response.ok) {
    throw new Error(data?.message ?? "Kategori TOKRAF gagal diperbarui.");
  }
  return requireData<TokrafCategory>(data, "Kategori TOKRAF gagal diperbarui.");
}

export async function deleteCategory(id: number) {
  const { data, response } = await api.DELETE("/tokraf/categories/{id}", {
    params: { path: { id } },
  });
  if (!response.ok || data?.success !== true) {
    throw new Error(data?.message ?? "Kategori TOKRAF gagal dihapus.");
  }
}

export async function getStoreProfile(): Promise<TokrafStoreProfile | null> {
  const { data, response } = await api.GET("/tokraf/profile");
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(data?.message ?? "Gagal memuat profil toko TOKRAF.");
  }
  return requireData<TokrafStoreProfile>(data, "Gagal memuat profil toko TOKRAF.");
}

export async function saveStoreProfile(input: TokrafStoreProfileInput) {
  const { data, response } = await api.PUT("/tokraf/profile", { body: input });
  if (!response.ok) {
    throw new Error(data?.message ?? "Profil toko TOKRAF gagal disimpan.");
  }
  return requireData<TokrafStoreProfile>(data, "Profil toko TOKRAF gagal disimpan.");
}
