export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  price: number;
  compareAt?: number;
  image: string;
  images: string[];
  colors: string[];
  sizes: string[];
  stock: number;
  variants?: { size: string; color: string; stock: number }[];
  sku: string;
  featured?: boolean;
  isNew?: boolean;
  catalogSource?: "starter" | "database";
  hasDatabasePhotography?: boolean;
};

export type CartLine = {
  productId: string;
  quantity: number;
  size: string;
  color: string;
};

export type CartAddition = {
  product: Product;
  size: string;
  color: string;
  quantity: number;
};
