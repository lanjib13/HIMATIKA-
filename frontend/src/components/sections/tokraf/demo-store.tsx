"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { components } from "@/lib/api/schema";
import {
  listProducts,
  listCategories,
  getStoreProfile,
  saveStoreProfile,
  createProduct as apiCreateProduct,
  updateProduct as apiUpdateProduct,
  deleteProduct as apiDeleteProduct,
  createCategory as apiCreateCategory,
  updateCategory as apiUpdateCategory,
  deleteCategory as apiDeleteCategory,
} from "@/lib/api/tokraf";
import type {
  TokrafProductInput,
  TokrafCategoryInput,
  TokrafStoreProfileInput,
} from "@/lib/api/tokraf";

type TokrafProduct = components["schemas"]["TokrafProduct"];
type TokrafCategory = components["schemas"]["TokrafCategory"];
type TokrafStoreProfile = components["schemas"]["TokrafStoreProfile"];

export type TokrafDemoState = {
  products: TokrafProduct[];
  categories: TokrafCategory[];
  profile: TokrafStoreProfile;
};

const FALLBACK_PROFILE: TokrafStoreProfile = {
  nama_toko: "",
  deskripsi: "",
  whatsapp_number: "",
  kontak: "",
};

type TokrafDemoContextValue = {
  data: TokrafDemoState | null;
  ready: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createProduct: (input: TokrafProductInput) => Promise<void>;
  updateProduct: (id: number, input: TokrafProductInput) => Promise<void>;
  deleteProduct: (id: number) => Promise<void>;
  createCategory: (input: TokrafCategoryInput) => Promise<void>;
  updateCategory: (id: number, input: TokrafCategoryInput) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
  saveProfile: (input: TokrafStoreProfileInput) => Promise<void>;
};

const TokrafDemoContext = createContext<TokrafDemoContextValue | null>(null);

export function TokrafDemoStore({ children }: { children: ReactNode }) {
  const [data, setData] = useState<TokrafDemoState | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [products, categories, profile] = await Promise.all([
        listProducts(),
        listCategories(),
        getStoreProfile(),
      ]);
      setData({
        products,
        categories,
        profile: profile ?? FALLBACK_PROFILE,
      });
      setError(null);
    } catch (loadError) {
      setData(null);
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Gagal memuat data TOKRAF.",
      );
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const runMutation = useCallback(
    async (operation: () => Promise<unknown>) => {
      try {
        await operation();
        await refresh();
      } catch (mutationError) {
        throw mutationError instanceof Error
          ? mutationError
          : new Error("Operasi TOKRAF gagal.");
      }
    },
    [refresh],
  );

  const value = useMemo<TokrafDemoContextValue>(
    () => ({
      data,
      ready,
      error,
      refresh,
      createProduct: (input) => runMutation(() => apiCreateProduct(input)),
      updateProduct: (id, input) => runMutation(() => apiUpdateProduct(id, input)),
      deleteProduct: (id) => runMutation(() => apiDeleteProduct(id)),
      createCategory: (input) => runMutation(() => apiCreateCategory(input)),
      updateCategory: (id, input) => runMutation(() => apiUpdateCategory(id, input)),
      deleteCategory: (id) => runMutation(() => apiDeleteCategory(id)),
      saveProfile: (input) => runMutation(() => saveStoreProfile(input)),
    }),
    [data, ready, error, refresh, runMutation],
  );

  return (
    <TokrafDemoContext.Provider value={value}>
      {children}
    </TokrafDemoContext.Provider>
  );
}

export function useTokrafDemoStore() {
  const value = useContext(TokrafDemoContext);
  if (!value) {
    throw new Error("TokrafDemoStore harus membungkus halaman TOKRAF.");
  }
  return value;
}

/** Hook untuk halaman publik TOKRAF: products/categories/profile langsung. */
export function useTokrafStore() {
  const { data, ready, error } = useTokrafDemoStore();
  return {
    products: data?.products ?? [],
    categories: data?.categories ?? [],
    profile: data?.profile ?? FALLBACK_PROFILE,
    ready,
    error,
  };
}

/** Nama kategori dari objek kategori (atau string) pada sebuah produk. */
export function getCategoryName(product: { kategori?: unknown } | undefined): string {
  if (!product) return "";
  const k = product.kategori;
  if (!k) return "";
  if (typeof k === "string") return k;
  const rec = k as { nama?: unknown };
  return typeof rec.nama === "string" ? rec.nama : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function getUnitPrice(
  product: TokrafProduct,
  quantity: number,
  optionValues: Record<string, string>,
) {
  const tier = [...product.price_tiers]
    .sort((left, right) => right.min_quantity - left.min_quantity)
    .find(
      (candidate) =>
        quantity >= candidate.min_quantity &&
        (candidate.max_quantity === null ||
          candidate.max_quantity === undefined ||
          quantity <= candidate.max_quantity),
    );

  if (!tier) return null;

  const adjustments = product.variants.reduce((total, variant) => {
    const option = variant.options.find(
      (candidate) => candidate.value === optionValues[variant.name],
    );
    return total + (option?.price_adjustment ?? 0);
  }, 0);

  return tier.unit_price + adjustments;
}

export { isRecord };
