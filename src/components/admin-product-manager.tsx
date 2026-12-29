"use client";

import Image from "next/image";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatINR } from "@/lib/money";

type Variant = { id: string; size: string; color: string; sku: string; active: boolean; inventory: { quantity: number } | { quantity: number }[] | null };
type ImageRow = { id: string; image_url: string; alt_text: string; position: number };
type ProductRow = { id: string; name: string; slug: string; description: string; sku: string; price: number; compare_at: number | null; category_id: string | null; active: boolean; featured: boolean; is_new: boolean; product_images: ImageRow[]; product_variants: Variant[] };
type Category = { id: string; name: string; slug: string };
type FormState = { id?: string; name: string; slug: string; description: string; sku: string; price: string; compareAt: string; categoryId: string; featured: boolean; active: boolean; variants: string };
const blank: FormState = { name: "", slug: "", description: "", sku: "", price: "", compareAt: "", categoryId: "", featured: false, active: false, variants: "S | Mulberry | SKU-S-MUL | 4\nM | Mulberry | SKU-M-MUL | 4" };
const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
function quantity(inventory: Variant["inventory"]) { return Array.isArray(inventory) ? inventory[0]?.quantity ?? 0 : inventory?.quantity ?? 0; }

export function AdminProductManager({ initialProducts, categories }: { initialProducts: ProductRow[]; categories: Category[] }) {
  const [rows, setRows] = useState(initialProducts);
  const [categoryRows, setCategoryRows] = useState(categories);
  const [categoryName, setCategoryName] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [categoryBusy, setCategoryBusy] = useState(false);
  const [form, setForm] = useState<FormState>(blank);
  const [files, setFiles] = useState<File[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [removingImage, setRemovingImage] = useState("");
  function edit(row: ProductRow) {
    setForm({ id: row.id, name: row.name, slug: row.slug, description: row.description, sku: row.sku, price: String(row.price), compareAt: row.compare_at ? String(row.compare_at) : "", categoryId: row.category_id ?? "", featured: row.featured, active: row.active, variants: row.product_variants.map((variant) => `${variant.size} | ${variant.color} | ${variant.sku} | ${quantity(variant.inventory)}`).join("\n") });
    setFiles([]); setNotice("Editing selected piece."); document.getElementById("product-editor")?.scrollIntoView({ behavior: "smooth" });
  }
  function update<K extends keyof FormState>(key: K, value: FormState[K]) { setForm((current) => ({ ...current, [key]: value })); }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    const parsed = form.variants.split("\n").map((line) => line.split("|").map((part) => part.trim())).filter((parts) => parts.some(Boolean));
    if (!parsed.length || parsed.some((parts) => parts.length !== 4 || !parts[0] || !parts[1] || !parts[2] || !/^\d+$/.test(parts[3]) || Number(parts[3]) > 100000)) { setNotice("Enter variants as: size | colour | unique SKU | stock (one variant per line)."); setBusy(false); return; }
    if (files.some((file) => !allowed.has(file.type) || file.size > 5 * 1024 * 1024)) { setNotice("Images must be JPG, PNG or WebP and no larger than 5 MB each."); setBusy(false); return; }
    const supabase = createClient();
    const payload = { name: form.name.trim(), slug: form.slug.trim().toLowerCase(), description: form.description.trim(), sku: form.sku.trim(), price: Number(form.price), compare_at: form.compareAt ? Number(form.compareAt) : null, category_id: form.categoryId || null, featured: form.featured, active: form.active, is_new: false };
    const saved = form.id ? await supabase.from("products").update({ ...payload, updated_at: new Date().toISOString() }).eq("id", form.id).select("id").single() : await supabase.from("products").insert(payload).select("id").single();
    if (saved.error || !saved.data) { setNotice(saved.error?.message ?? "Could not save this product."); setBusy(false); return; }
    const productId = saved.data.id;
    const { data: existingVariants, error: existingError } = await supabase.from("product_variants").select("id,size,color,sku").eq("product_id", productId);
    if (existingError) { setNotice(existingError.message); setBusy(false); return; }
    for (const [size, color, sku, stock] of parsed) {
      const existing = existingVariants?.find((variant) => variant.size === size && variant.color === color);
      const result = existing
        ? await supabase.from("product_variants").update({ sku, active: true }).eq("id", existing.id).select("id").single()
        : await supabase.from("product_variants").insert({ product_id: productId, size, color, sku, active: true }).select("id").single();
      if (result.error || !result.data) { setNotice(result.error?.message ?? "Could not save a variant."); setBusy(false); return; }
      const inventory = await supabase.from("inventory").upsert({ variant_id: result.data.id, quantity: Number(stock), updated_at: new Date().toISOString() });
      if (inventory.error) { setNotice(inventory.error.message); setBusy(false); return; }
    }
    for (const variant of existingVariants ?? []) if (!parsed.some((parts) => parts[0] === variant.size && parts[1] === variant.color)) await supabase.from("product_variants").update({ active: false }).eq("id", variant.id);
    const imageErrors: string[] = [];
    for (const file of files) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const path = `${productId}/${crypto.randomUUID()}-${safeName}`;
      const uploaded = await supabase.storage.from("product-images").upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type });
      if (uploaded.error) { imageErrors.push(uploaded.error.message); continue; }
      const imageUrl = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
      const image = await supabase.from("product_images").insert({ product_id: productId, image_url: imageUrl, alt_text: payload.name, position: 99 });
      if (image.error) imageErrors.push(image.error.message);
    }
    const [{ data: refreshed }, { data: freshCategories }] = await Promise.all([
      supabase.from("products").select("id,name,slug,description,sku,price,compare_at,category_id,active,featured,is_new,product_images(id,image_url,alt_text,position),product_variants(id,size,color,sku,active,inventory(quantity))").order("created_at", { ascending: false }),
      supabase.from("categories").select("id,name,slug").order("position"),
    ]);
    if (refreshed) setRows(refreshed as ProductRow[]);
    setNotice(imageErrors.length ? `Product saved; image upload issue: ${imageErrors[0]}` : "Product and stock saved.");
    if (!imageErrors.length) { setForm(blank); setFiles([]); }
    if (freshCategories) setCategoryRows(freshCategories as Category[]); setBusy(false);
  }
  async function addCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setCategoryBusy(true); setNotice("");
    const result = await createClient().from("categories").insert({ name: categoryName.trim(), slug: categorySlug.trim().toLowerCase() }).select("id,name,slug").single();
    if (result.error) setNotice(result.error.message);
    else { setCategoryRows((current) => [...current, result.data as Category]); setCategoryName(""); setCategorySlug(""); }
    setCategoryBusy(false);
  }
  async function saveCategory(category: Category) {
    setCategoryBusy(true); const result = await createClient().from("categories").update({ name: category.name.trim(), slug: category.slug.trim().toLowerCase() }).eq("id", category.id);
    setNotice(result.error?.message ?? "Category saved."); setCategoryBusy(false);
  }
  async function deleteCategory(category: Category) {
    if (!window.confirm(`Delete category “${category.name}”? Products will remain in the catalogue without a category.`)) return;
    setCategoryBusy(true); const result = await createClient().from("categories").delete().eq("id", category.id);
    if (result.error) setNotice(result.error.message); else { setCategoryRows((current) => current.filter((item) => item.id !== category.id)); if (form.categoryId === category.id) update("categoryId", ""); }
    setCategoryBusy(false);
  }
  async function removeImage(productId: string, image: ImageRow) {
    if (!window.confirm("Remove this image from the product gallery?")) return;
    setRemovingImage(image.id); const supabase = createClient();
    const result = await supabase.from("product_images").delete().eq("id", image.id);
    if (!result.error && process.env.NEXT_PUBLIC_SUPABASE_URL && image.image_url.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/`)) {
      const path = image.image_url.split("/storage/v1/object/public/product-images/")[1]?.split("?")[0];
      if (path) await supabase.storage.from("product-images").remove([decodeURIComponent(path)]);
    }
    if (result.error) setNotice(result.error.message); else setRows((current) => current.map((row) => row.id === productId ? { ...row, product_images: row.product_images.filter((item) => item.id !== image.id) } : row));
    setRemovingImage("");
  }
  async function removeProduct(row: ProductRow) {
    if (!window.confirm(`Delete “${row.name}”?`)) return;
    const result = await createClient().from("products").delete().eq("id", row.id);
    if (result.error) setNotice(result.error.message); else setRows((current) => current.filter((item) => item.id !== row.id));
  }
  return <>
    <section className="account-card">
      <div className="account-section-title"><div><h2>Product categories</h2><p>These names appear in store filters and product records.</p></div></div>
      <form className="field-grid" onSubmit={addCategory}>
        <div className="field"><label htmlFor="new-category-name">Category name</label><input id="new-category-name" required maxLength={80} value={categoryName} onChange={(event) => setCategoryName(event.target.value)} /></div>
        <div className="field"><label htmlFor="new-category-slug">URL slug</label><input id="new-category-slug" required pattern="[a-z0-9-]+" maxLength={80} value={categorySlug} onChange={(event) => setCategorySlug(event.target.value)} /></div>
        <button className="button button-outline" disabled={categoryBusy}>Add category</button>
      </form>
      {categoryRows.map((category) => <div className="category-admin-row" key={category.id}>
        <input aria-label={`${category.name} category name`} value={category.name} onChange={(event) => setCategoryRows((current) => current.map((item) => item.id === category.id ? { ...item, name: event.target.value } : item))} />
        <input aria-label={`${category.name} category URL slug`} pattern="[a-z0-9-]+" value={category.slug} onChange={(event) => setCategoryRows((current) => current.map((item) => item.id === category.id ? { ...item, slug: event.target.value } : item))} />
        <button className="admin-action" type="button" disabled={categoryBusy} onClick={() => void saveCategory(category)}>Save</button>
        <button className="admin-action" type="button" disabled={categoryBusy} onClick={() => void deleteCategory(category)}>Delete</button>
      </div>)}
    </section>
    <section id="product-editor" className="account-card">
      <div className="account-section-title"><div><h2>{form.id ? "Edit product" : "Add a product"}</h2><p>Product changes are protected by the admin database policy.</p></div>{form.id && <button className="admin-action" type="button" onClick={() => { setForm(blank); setFiles([]); }}>New product</button>}</div>
      <form onSubmit={save}>
        <div className="field-grid">
          <div className="field"><label htmlFor="product-name">Name</label><input id="product-name" required maxLength={120} value={form.name} onChange={(event) => update("name", event.target.value)} /></div>
          <div className="field"><label htmlFor="product-slug">URL slug</label><input id="product-slug" required pattern="[a-z0-9-]+" maxLength={140} value={form.slug} onChange={(event) => update("slug", event.target.value)} /></div>
          <div className="field"><label htmlFor="product-sku">Product SKU</label><input id="product-sku" required maxLength={80} value={form.sku} onChange={(event) => update("sku", event.target.value)} /></div>
          <div className="field"><label htmlFor="product-category">Category</label><select id="product-category" value={form.categoryId} onChange={(event) => update("categoryId", event.target.value)}><option value="">Choose a category</option>{categoryRows.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div>
          <div className="field"><label htmlFor="product-price">Price (INR)</label><input id="product-price" required type="number" min="0" step="1" value={form.price} onChange={(event) => update("price", event.target.value)} /></div>
          <div className="field"><label htmlFor="product-compare">Compare at (optional)</label><input id="product-compare" type="number" min={form.price || 0} step="1" value={form.compareAt} onChange={(event) => update("compareAt", event.target.value)} /></div>
          <div className="field full-field"><label htmlFor="product-description">Description</label><textarea id="product-description" required maxLength={4000} value={form.description} onChange={(event) => update("description", event.target.value)} /></div>
          <div className="field full-field"><label htmlFor="product-variants">Variants (size | colour | unique SKU | stock)</label><textarea id="product-variants" required value={form.variants} onChange={(event) => update("variants", event.target.value)} /><span className="size-note">Use one line per variant. Removed variants are deactivated so past order records stay intact.</span></div>
          <div className="field full-field"><label htmlFor="product-photos">Product photos · JPG, PNG or WebP, up to 5 MB each</label><input id="product-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setFiles(Array.from(event.target.files ?? []))} /></div>
        </div>
        <label className="check-field"><input type="checkbox" checked={form.active} onChange={(event) => update("active", event.target.checked)} /> Visible in store</label>
        <label className="check-field"><input type="checkbox" checked={form.featured} onChange={(event) => update("featured", event.target.checked)} /> Featured</label>
        {form.id && <div className="image-removal"><span>Current images</span>{rows.find((row) => row.id === form.id)?.product_images.map((image) => <div key={image.id}><Image src={image.image_url} alt={image.alt_text || form.name} width={52} height={62} /><button className="admin-action" type="button" disabled={removingImage === image.id} onClick={() => void removeImage(form.id!, image)}>{removingImage === image.id ? "Removing…" : "Remove"}</button></div>)}</div>}
        {notice && <p className="form-message" role="status">{notice}</p>}
        <button className="button button-dark" disabled={busy}>{busy ? "Saving…" : form.id ? "Save product" : "Create product"}</button>
      </form>
    </section>
    <section className="account-card admin-product-list"><h2>Catalogue</h2>{!rows.length ? <p className="empty-inline">No database products yet. Create a product above after configuring Supabase.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Piece</th><th>Price</th><th>Options / stock</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td><strong>{row.name}</strong><small>/{row.slug}</small></td><td>{formatINR(row.price)}</td><td>{row.product_variants.filter((variant) => variant.active).map((variant) => `${variant.size} · ${variant.color}: ${quantity(variant.inventory)}`).join(" / ") || "No active options"}</td><td>{row.active ? "Live" : "Draft"}</td><td><button className="admin-action" type="button" onClick={() => edit(row)}>Edit</button> <button className="admin-action" type="button" onClick={() => void removeProduct(row)}>Delete</button></td></tr>)}</tbody></table></div>}</section>
  </>;
}
