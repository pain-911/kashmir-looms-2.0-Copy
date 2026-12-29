import type { Product } from "@/lib/types";

export function variantStock(product: Product, size: string, color: string) {
  if (product.variants) {
    return product.variants.find((variant) => variant.size === size && variant.color === color)?.stock ?? 0;
  }
  return product.sizes.includes(size) && product.colors.includes(color) ? product.stock : 0;
}

export function firstProductChoice(product: Product) {
  const available = product.variants?.find((variant) => variant.stock > 0);
  return {
    size: available?.size ?? product.sizes[0] ?? "One size",
    color: available?.color ?? product.colors[0] ?? "Default",
  };
}
