import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { getStoreCategories, getStoreProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { NewsletterForm } from "@/components/newsletter-form";

export const dynamic = "force-dynamic";

const instagramUrl = "https://www.instagram.com/kashmir_looms/";
const address = "Khan Masjid Complex, Gojwara, Srinagar, Jammu and Kashmir 190002, India";

const collectionEdits = [
  { title: "Pheran Collection", match: /pheran/i, fallback: "Pherans", note: "A familiar form, beautifully reimagined" },
  { title: "Cord Sets", match: /cord|set/i, fallback: "Cord sets", note: "Ease, from every angle" },
  { title: "Kaftans", match: /kaftan/i, fallback: "Kaftans", note: "A little room to wander" },
  { title: "Pashmina Collection", match: /pashmina/i, fallback: "Pashmina", note: "Softness with presence" },
];

function FloralMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 220 220" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.2" opacity=".88">
        <path d="M110 19c-17 19-26 37-21 52 4 12 14 19 21 20 7-1 17-8 21-20 5-15-4-33-21-52Z" />
        <path d="M110 201c17-19 26-37 21-52-4-12-14-19-21-20-7 1-17 8-21 20-5 15 4 33 21 52Z" />
        <path d="M19 110c19 17 37 26 52 21 12-4 19-14 20-21-1-7-8-17-20-21-15-5-33 4-52 21Z" />
        <path d="M201 110c-19-17-37-26-52-21-12 4-19 14-20 21 1 7 8 17 20 21 15 5 33-4 52-21Z" />
        <path d="M45 45c5 24 14 41 29 47 12 5 24 2 29-3 5-5 8-17 3-29-6-15-23-24-47-29Z" />
        <path d="M175 175c-5-24-14-41-29-47-12-5-24-2-29 3-5 5-8 17-3 29 6 15 23 24 47 29Z" />
        <path d="M175 45c-24 5-41 14-47 29-5 12-2 24 3 29 5 5 17 8 29 3 15-6 24-23 29-47Z" />
        <path d="M45 175c24-5 41-14 47-29 5-12 2-24-3-29-5-5-17-8-29-3-15 6-24 23-29 47Z" />
        <circle cx="110" cy="110" r="13" />
        <circle cx="110" cy="110" r="4" fill="currentColor" stroke="none" />
        <circle cx="110" cy="110" r="74" strokeDasharray="1 6" />
      </g>
    </svg>
  );
}

export default async function Home() {
  const [products, categories] = await Promise.all([getStoreProducts(), getStoreCategories()]);
  const collectionCards = collectionEdits.map((edit) => {
    const category = categories.find((item) => edit.match.test(item.name) || edit.match.test(item.slug));
    return {
      ...edit,
      href: `/shop?category=${encodeURIComponent(category?.name ?? edit.fallback)}`,
      image: category?.image,
      note: category?.note || edit.note,
    };
  });
  const featured = products.filter((product) => product.featured).slice(0, 4);
  const bestsellers = featured.length ? featured : products.slice(0, 4);
  const newArrivals = products.filter((product) => product.isNew).slice(0, 4);
  const InstagramProducts = products.filter((product) => product.hasDatabasePhotography).slice(0, 5);

  return (
    <main className="lux-home">
      <section className="lux-hero" aria-labelledby="lux-hero-heading">
        <div className="lux-hero-copy">
          <p className="lux-eyebrow"><span aria-hidden="true">✳</span> KASHMIR LOOMS · INSPIRED BY PLACE</p>
          <h1 id="lux-hero-heading">The Art of Kashmir,<br /><em>Woven into Elegance.</em></h1>
          <p className="lux-hero-description">Timeless Kashmiri fashion, crafted with heritage and designed for today.</p>
          <div className="lux-hero-actions">
            <Link className="lux-button lux-button-gold" href="/shop">Shop Collection <ArrowRight size={16} /></Link>
            <Link className="lux-text-link lux-text-link-light" href="/story">Discover Our Story <ArrowUpRight size={15} /></Link>
          </div>
          <div className="lux-hero-signature"><span>THE ART OF KASHMIR</span><i /> <span>BEAUTIFULLY CRAFTED</span></div>
        </div>
        <div className="lux-hero-art" aria-label="Original ornamental artwork inspired by Kashmiri floral forms">
          <div className="lux-hero-art-frame"><div className="lux-hero-fabric" /><div className="lux-hero-arch" /><FloralMark className="lux-hero-flower" /><span className="lux-art-caption">A STUDY IN FORM & THREAD</span></div>
          <div className="lux-hero-art-stamp"><span>KL</span><i />KASHMIR<br />LOOMS</div>
        </div>
        <a className="lux-scroll-cue" href="#collections" aria-label="Explore the collections"><ArrowDown size={16} /></a>
      </section>

      <section className="lux-collections" id="collections" aria-labelledby="lux-collections-heading">
        <div className="lux-section-heading lux-collections-heading">
          <div><p className="lux-eyebrow">A PLACE FOR EVERY STORY</p><h2 id="lux-collections-heading">The Collections</h2></div>
          <Link className="lux-text-link" href="/collections">Explore all collections <ArrowRight size={15} /></Link>
        </div>
        <div className="lux-collection-grid">
          {collectionCards.map((collection, index) => (
            <Link className={`lux-collection-card lux-collection-card-${index + 1}`} key={collection.title} href={collection.href}>
              {collection.image ? <Image src={collection.image} alt={`${collection.title} from Kashmir Looms`} fill sizes="(max-width: 720px) 50vw, 25vw" /> : <div className="lux-collection-art" aria-hidden="true"><span className="lux-art-orbit" /><FloralMark /></div>}
              <span className="lux-collection-count">0{index + 1}</span>
              <span className="lux-collection-copy"><small>{collection.note}</small><strong>{collection.title}</strong><span className="lux-collection-cta" aria-hidden="true"><ArrowRight size={17} /></span></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="lux-craft" aria-labelledby="lux-craft-heading">
        <div className="lux-craft-art" aria-label="Original illustration inspired by embroidery and textile pattern">
          <div className="lux-craft-art-mat"><div className="lux-craft-thread" /><FloralMark /><span>DETAIL · PATTERN · COLOUR</span></div>
          <div className="lux-craft-side-note">THE BEAUTY OF AARI EMBROIDERY</div>
        </div>
        <div className="lux-craft-copy">
          <p className="lux-eyebrow">A KASHMIRI POINT OF VIEW</p>
          <h2 id="lux-craft-heading">The Beauty of<br /><em>Kashmiri Craft</em></h2>
          <p className="lux-craft-lead">Rich embroidery. Timeless patterns. A legacy of artistry that lives in every thread.</p>
          <p>Inspired by Ari embroidery and the expressive textile details of Kashmir, the collection brings a rich visual language into a contemporary wardrobe.</p>
          <Link className="lux-button lux-button-outline" href="/story">Learn More <ArrowRight size={15} /></Link>
        </div>
      </section>

      <section className="lux-products" aria-labelledby="lux-products-heading">
        <div className="lux-section-heading">
          <div><p className="lux-eyebrow">THE PIECES WE RETURN TO</p><h2 id="lux-products-heading">Timeless Pieces,<br /><em>Endless Grace</em></h2></div>
          <Link className="lux-text-link" href="/shop">View the collection <ArrowRight size={15} /></Link>
        </div>
        {bestsellers.length ? <div className="product-grid lux-product-grid">{bestsellers.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <div className="lux-products-empty"><p>Explore the current edit and discover pieces from Kashmir Looms.</p><Link className="lux-button lux-button-outline" href="/shop">Browse the shop <ArrowRight size={15} /></Link></div>}
        {bestsellers.some((product) => product.catalogSource === "starter") && <p className="fine-print">Illustrated demonstration catalogue · Products and prices are examples.</p>}
      </section>

      {newArrivals.length > 0 && <section className="lux-products" aria-labelledby="lux-new-heading">
        <div className="lux-section-heading"><div><p className="lux-eyebrow">THE LATEST EDIT</p><h2 id="lux-new-heading">New Arrivals</h2></div>
          <Link className="lux-text-link" href="/shop?sort=new">Explore new pieces <ArrowRight size={15} /></Link></div>
        <div className="product-grid lux-product-grid">{newArrivals.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
      </section>}

      <section className="lux-products" aria-labelledby="lux-voices-heading">
        <div className="lux-section-heading"><div><p className="lux-eyebrow">DEMONSTRATION CONTENT</p><h2 id="lux-voices-heading">Notes from the wardrobe</h2></div></div>
        <div className="lux-craft-copy"><blockquote><p>“The embroidered details give the whole silhouette a beautifully considered finish.”</p><footer>Illustrative customer testimonial · Demo</footer></blockquote></div>
      </section>

      <section className="lux-story" aria-labelledby="lux-story-heading">
        <div className="lux-story-panel"><div className="lux-story-weave" /><FloralMark /><span>THE ART OF KASHMIR</span></div>
        <div className="lux-story-copy">
          <p className="lux-eyebrow">ROOTED IN INSPIRATION</p>
          <h2 id="lux-story-heading">A little more<br /><em>Kashmir.</em></h2>
          <p>Kashmir Looms takes inspiration from the colours, forms and textile details of Kashmir. Ari embroidery, considered pattern and rich colour shape a contemporary point of view.</p>
          <p>Find the studio in Srinagar, and follow along for new pieces and notes from the collection.</p>
          <div className="lux-story-links"><Link className="lux-button lux-button-gold" href="/story">Our Story <ArrowRight size={15} /></Link><a className="lux-text-link lux-text-link-light" href={instagramUrl} target="_blank" rel="noreferrer">@kashmir_looms <ArrowUpRight size={15} /></a></div>
          <a className="lux-location-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer"><MapPin size={16} /> Khan Masjid Complex, Gojwara, Srinagar <ArrowUpRight size={13} /></a>
        </div>
      </section>

      <section className="lux-instagram" aria-labelledby="lux-instagram-heading">
        <div className="lux-section-heading lux-instagram-heading">
          <div><p className="lux-eyebrow">FOLLOW OUR JOURNEY</p><h2 id="lux-instagram-heading">Notes from <em>Kashmir.</em></h2><p>New pieces, colour and inspiration from the Kashmir Looms studio.</p></div>
          <a className="lux-text-link" href={instagramUrl} target="_blank" rel="noreferrer">Follow @kashmir_looms <ArrowUpRight size={15} /></a>
        </div>
        <div className="lux-instagram-grid">
          {(InstagramProducts.length ? InstagramProducts : collectionCards.slice(0, 5)).map((item, index) => {
            const image = "image" in item && typeof item.image === "string" ? item.image : undefined;
            const label = "name" in item ? item.name : item.title;
            return <a className={`lux-instagram-tile lux-instagram-tile-${index + 1}`} href={instagramUrl} target="_blank" rel="noreferrer" key={label} aria-label={`Visit Kashmir Looms Instagram, ${label}`}>
              {image ? <Image src={image} alt={`${label}, current store catalogue`} fill sizes="(max-width: 700px) 50vw, 20vw" /> : <div className="lux-instagram-art" aria-hidden="true"><FloralMark /></div>}
              <span>@kashmir_looms <ArrowUpRight size={14} /></span>
            </a>;
          })}
        </div>
        <p className="lux-instagram-note">Catalogue photographs are shown when supplied in the store. Visit Instagram for the latest posts.</p>
      </section>

      <section className="lux-newsletter" aria-labelledby="lux-newsletter-heading">
        <div><p className="lux-eyebrow">LETTERS FROM THE VALLEY</p><h2 id="lux-newsletter-heading">A little beauty<br />in your inbox.</h2><p>New collections, visual stories and notes from Kashmir Looms.</p></div>
        <div className="lux-newsletter-form"><NewsletterForm /><span>By subscribing, you agree to our <Link href="/policies/privacy">privacy policy</Link>.</span></div>
        <FloralMark className="lux-newsletter-mark" />
      </section>
    </main>
  );
}
