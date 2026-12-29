"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/types";

export function ShopCatalog({ products, initialQuery = "", initialCategory = "", initialSort = "featured" }: { products: Product[]; initialQuery?: string; initialCategory?: string; initialSort?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [minimumPrice, setMinimumPrice] = useState("");
  const [maximumPrice, setMaximumPrice] = useState("");
  const [sort, setSort] = useState(initialSort);
  const colors = [...new Set(products.flatMap((product) => product.colors))].sort();
  const sizes = [...new Set(products.flatMap((product) => product.sizes))].sort();
  const visible = useMemo(() => {
    const filtered = products.filter((product) => {
      const text = `${product.name} ${product.category} ${product.description}`.toLowerCase();
      return (!query || text.includes(query.toLowerCase())) && (!category || product.category.toLowerCase() === category.toLowerCase()) && (!color || product.colors.includes(color)) && (!size || product.sizes.includes(size)) && (!availableOnly || product.stock > 0) && (!minimumPrice || product.price >= Number(minimumPrice)) && (!maximumPrice || product.price <= Number(maximumPrice));
    });
    if (sort === "price-low") filtered.sort((a, b) => a.price - b.price);
    if (sort === "price-high") filtered.sort((a, b) => b.price - a.price);
    if (sort === "new") filtered.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
    if (sort === "featured") filtered.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    return filtered;
  }, [products, query, category, color, size, availableOnly, minimumPrice, maximumPrice, sort]);

  return <>
    <div className="shop-toolbar"><div className="filter-row"><label className="sr-only" htmlFor="category-filter">Category</label><select id="category-filter" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">All categories</option>{[...new Set(products.map((product) => product.category))].map((item) => <option key={item}>{item}</option>)}</select><label className="sr-only" htmlFor="color-filter">Colour</label><select id="color-filter" value={color} onChange={(event) => setColor(event.target.value)}><option value="">All colours</option>{colors.map((item) => <option key={item}>{item}</option>)}</select><label className="sr-only" htmlFor="size-filter">Size</label><select id="size-filter" value={size} onChange={(event) => setSize(event.target.value)}><option value="">All sizes</option>{sizes.map((item) => <option key={item}>{item}</option>)}</select><label className="sr-only" htmlFor="stock-filter">Availability</label><select id="stock-filter" value={availableOnly ? "in-stock" : "all"} onChange={(event) => setAvailableOnly(event.target.value === "in-stock")}><option value="all">Availability</option><option value="in-stock">In stock</option></select><label className="sr-only" htmlFor="min-price">Minimum price (INR)</label><input id="min-price" className="sort-select" type="number" min="0" placeholder="Min ₹" value={minimumPrice} onChange={(event) => setMinimumPrice(event.target.value)} /><label className="sr-only" htmlFor="max-price">Maximum price (INR)</label><input id="max-price" className="sort-select" type="number" min="0" placeholder="Max ₹" value={maximumPrice} onChange={(event) => setMaximumPrice(event.target.value)} /><label className="sr-only" htmlFor="search-products">Search products</label><input id="search-products" className="sort-select" placeholder="Search pieces" value={query} onChange={(event) => setQuery(event.target.value)} /></div><div className="filter-row"><span className="result-count">{visible.length} pieces</span><label className="sr-only" htmlFor="sort-products">Sort products</label><select className="sort-select" id="sort-products" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Sort: featured</option><option value="new">New arrivals</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></div></div>
    {visible.length ? <div className="product-grid shop-grid">{visible.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <div className="empty-state"><p className="eyebrow">NO MATCHES JUST YET</p><h2>Try another search.</h2><p>Clear one or more filters to see more pieces from the collection.</p><button className="button button-outline" onClick={() => { setQuery(""); setCategory(""); setColor(""); setSize(""); setAvailableOnly(false); setMinimumPrice(""); setMaximumPrice(""); }}>Clear filters</button></div>}
  </>;
}
