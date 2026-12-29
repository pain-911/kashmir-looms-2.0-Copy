import type { Product } from "@/lib/types";

// Starter catalogue content with original decorative textile artwork. Replace
// these samples with approved Kashmir Looms product data and photography before launch.
export const products: Product[] = [
  {
    id: "kl-001", slug: "gulmarg-aari-pheran", name: "Gulmarg Aari Pheran", category: "Pherans",
    description: "A soft, easy silhouette finished with floral aari-inspired embroidery. Made for slow mornings, crisp evenings, and everything in between.",
    price: 12800, compareAt: 15600, image: "/textiles/pheran.svg",
    images: ["/textiles/pheran.svg", "/textiles/pheran-detail.svg"],
    colors: ["Mulberry", "Ivory", "Moss"], sizes: ["S", "M", "L", "XL"], stock: 8, sku: "KL-PH-001", featured: true, isNew: true,
  },
  {
    id: "kl-002", slug: "noor-pashmina-wrap", name: "Noor Pashmina Wrap", category: "Pashmina",
    description: "A feather-light wrap with a quietly luminous hand-feel. An heirloom layer designed to soften beautifully over time.",
    price: 18400, image: "/textiles/pashmina.svg",
    images: ["/textiles/pashmina.svg"],
    colors: ["Oat", "Rosewood", "Ink"], sizes: ["One size"], stock: 5, sku: "KL-PA-002", featured: true,
  },
  {
    id: "kl-003", slug: "chinar-cord-set", name: "Chinar Cord Set", category: "Cord sets",
    description: "A considered two-piece set in a relaxed, tailored cut. Thoughtful proportions make it effortless from day to evening.",
    price: 9600, compareAt: 11200, image: "/textiles/cord-set.svg",
    images: ["/textiles/cord-set.svg", "/textiles/cord-set-detail.svg"],
    colors: ["Saffron", "Stone", "Pine"], sizes: ["S", "M", "L", "XL"], stock: 12, sku: "KL-CS-003", featured: true,
  },
  {
    id: "kl-004", slug: "dal-lake-kaftan", name: "Dal Lake Kaftan", category: "Kaftans",
    description: "Airy drape, generous movement, and a delicate border detail. A versatile piece for unhurried afternoons and warm escapes.",
    price: 11400, image: "/textiles/kaftan.svg",
    images: ["/textiles/kaftan.svg"],
    colors: ["Peony", "Ivory"], sizes: ["S", "M", "L"], stock: 6, sku: "KL-KA-004", featured: true,
  },
  {
    id: "kl-005", slug: "saffron-garden-stole", name: "Saffron Garden Stole", category: "Accessories",
    description: "A softly textured accent with a palette inspired by late-autumn gardens in the valley.",
    price: 7200, image: "/textiles/accessories.svg",
    images: ["/textiles/accessories.svg"],
    colors: ["Saffron", "Blush"], sizes: ["One size"], stock: 10, sku: "KL-AC-005", isNew: true,
  },
  {
    id: "kl-006", slug: "zabarwan-wool-coat", name: "Zabarwan Wool Coat", category: "Pherans",
    description: "A sculptural layer in a warm, softly structured wool blend. Finished with considered detailing and a clean line.",
    price: 22600, image: "/textiles/pheran.svg",
    images: ["/textiles/pheran.svg"],
    colors: ["Charcoal", "Cedar"], sizes: ["S", "M", "L"], stock: 3, sku: "KL-PH-006", isNew: true,
  },
  {
    id: "kl-007", slug: "verinag-everyday-set", name: "Verinag Everyday Set", category: "Cord sets",
    description: "Easy tailoring and soft structure come together in this everyday set, made to be worn in your own way.",
    price: 10200, image: "/textiles/cord-set.svg",
    images: ["/textiles/cord-set.svg"],
    colors: ["Clay", "Midnight"], sizes: ["S", "M", "L", "XL"], stock: 9, sku: "KL-CS-007",
  },
  {
    id: "kl-008", slug: "chashme-shahi-shawl", name: "Chashme Shahi Shawl", category: "Pashmina",
    description: "A refined, versatile shawl with an elegant fall and a subtle woven finish. Light enough to travel with you.",
    price: 19800, image: "/textiles/pashmina.svg",
    images: ["/textiles/pashmina.svg"],
    colors: ["Ivory", "Plum", "Pine"], sizes: ["One size"], stock: 4, sku: "KL-PA-008",
  },
];

export const categories = [
  { name: "Pherans", slug: "pherans", note: "A winter icon, reimagined", image: "/textiles/pheran.svg" },
  { name: "Cord sets", slug: "cord-sets", note: "Ease with intention", image: "/textiles/cord-set.svg" },
  { name: "Kaftans", slug: "kaftans", note: "Room to breathe", image: "/textiles/kaftan.svg" },
  { name: "Pashmina", slug: "pashmina", note: "A softer kind of luxury", image: "/textiles/pashmina.svg" },
  { name: "Accessories", slug: "accessories", note: "Finishing touches", image: "/textiles/accessories.svg" },
];

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}
