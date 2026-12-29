import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowDown, ArrowRight, Camera, MapPin } from "lucide-react";
import { StoryParallax, StoryReveal } from "@/components/story-motion";
import { getStoreCategories, getStoreProducts } from "@/lib/catalog";
import styles from "./story.module.css";

export const metadata: Metadata = {
  title: "Our story",
  description: "Discover Kashmir Looms and its contemporary collections, inspired by the beauty and visual language of Kashmir.",
};

const instagramUrl = "https://www.instagram.com/kashmir_looms/";
const address = "Khan Masjid Complex, Gojwara, Srinagar, Jammu and Kashmir 190002, India";

export default async function StoryPage() {
  const [products, categories] = await Promise.all([getStoreProducts(), getStoreCategories()]);
  const featuredProducts = products.filter((product) => product.hasDatabasePhotography).slice(0, 6);
  const galleryImages = products.filter((product) => product.hasDatabasePhotography).flatMap((product) =>
    (product.images.length ? product.images : [product.image]).map((image, index) => ({
      image,
      name: product.name,
      category: product.category,
      key: `${product.id}-${index}-${image}`,
    })),
  ).filter((item, index, all) => all.findIndex((candidate) => candidate.image === item.image) === index).slice(0, 6);
  const heroProduct = products.find((product) => product.featured && product.hasDatabasePhotography) ?? products.find((product) => product.hasDatabasePhotography);
  const locationProduct = products.find((product) => product.hasDatabasePhotography);
  const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  const hasStarterImages = products.some((product) => product.catalogSource === "starter");

  return <main className={styles.page}>
    <section className={styles.hero} aria-labelledby="story-hero-title">
      <div className={styles.heroImage}>
        {heroProduct ? <StoryParallax className={styles.parallax}>
          <Image src={heroProduct.image} alt={`${heroProduct.name} from the Kashmir Looms collection`} fill priority sizes="100vw" />
        </StoryParallax> : <div className={styles.artworkPanel} aria-hidden="true" />}
        <div className={styles.heroShade} />
      </div>
      <StoryReveal className={styles.heroCopy}>
        <p className={styles.eyebrow}>INSPIRED BY KASHMIR</p>
        <h1 id="story-hero-title">Rooted in Kashmir.<br /><em>Crafted with Elegance.</em></h1>
        <p>Discover the beauty of Kashmiri craftsmanship, thoughtfully brought into contemporary fashion.</p>
        <Link className={`button button-light ${styles.heroButton}`} href="/shop">Explore our collection <ArrowRight size={16} /></Link>
      </StoryReveal>
      <a className={styles.scrollCue} href="#our-identity" aria-label="Scroll to our identity"><ArrowDown size={16} /></a>
      <span className={styles.heroIndex}>KASHMIR LOOMS <i /> OUR STORY</span>
    </section>

    <section className={styles.identity} id="our-identity">
      <StoryReveal className={styles.identityIntro}>
        <p className={styles.eyebrow}>OUR IDENTITY</p>
        <h2>The Art of Kashmir,<br /><em>Beautifully Crafted.</em></h2>
      </StoryReveal>
      <StoryReveal className={styles.identityCopy} delay={0.08}>
        <p className={styles.lead}>Kashmir Looms is inspired by the character of Kashmir: its expressive colour, considered detail and enduring sense of beauty.</p>
        <p>That inspiration meets a contemporary point of view in a collection of silhouettes, textiles and finishing details. Each piece invites a personal way of dressing, with room for colour, texture and quiet elegance.</p>
        <Link className={styles.textLink} href="/collections">Discover the collections <ArrowRight size={15} /></Link>
      </StoryReveal>
      <span className={styles.identityMark} aria-hidden="true">KL</span>
    </section>

    <section className={styles.craft} aria-labelledby="craft-title">
      <div className={styles.craftVisuals}>
        <StoryReveal className={styles.craftImageMain}>
          {products[0]?.hasDatabasePhotography && <Image src={products[0].image} alt={`${products[0].name}, product image`} fill sizes="(max-width: 760px) 80vw, 42vw" />}
          {!products[0]?.hasDatabasePhotography && <div className={`${styles.artworkPanel} ${styles.craftArtOne}`} aria-hidden="true" />}
          <span>01 / FORM</span>
        </StoryReveal>
        <StoryReveal className={styles.craftImageSmall} delay={0.12}>
          {products[1]?.hasDatabasePhotography && <Image src={products[1].image} alt={`${products[1].name}, product image`} fill sizes="(max-width: 760px) 48vw, 22vw" />}
          {!products[1]?.hasDatabasePhotography && <div className={`${styles.artworkPanel} ${styles.craftArtTwo}`} aria-hidden="true" />}
          <span>02 / COLOUR</span>
        </StoryReveal>
        <span className={styles.craftVertical}>AN APPRECIATION OF DETAIL</span>
      </div>
      <StoryReveal className={styles.craftCopy}>
        <p className={styles.eyebrow}>A STUDY IN DETAIL</p>
        <h2 id="craft-title">The beauty<br />is in the <em>detail.</em></h2>
        <p>Ari work, intricate patterns and the meeting of rich colour with soft neutrals are part of the visual language that inspires Kashmir Looms.</p>
        <p>Explore the current collection through its shapes, palettes and finishing. Product-specific materials and techniques are shared only when confirmed for that piece.</p>
        <div className={styles.craftRule}><span />A CONTEMPORARY EXPRESSION</div>
      </StoryReveal>
    </section>

    <section className={styles.collections} aria-labelledby="collections-title">
      <div className={styles.sectionHead}>
        <StoryReveal><p className={styles.eyebrow}>FIND YOUR OWN EXPRESSION</p><h2 id="collections-title">Collections, <em>considered.</em></h2></StoryReveal>
        <StoryReveal delay={0.08}><p>Explore the categories currently available in the store.</p><Link className={styles.textLink} href="/collections">View all collections <ArrowRight size={15} /></Link></StoryReveal>
      </div>
      {categories.length ? <div className={styles.collectionGrid}>
        {categories.map((category, index) => {
          const categoryProduct = products.find((product) => product.category.toLowerCase() === category.name.toLowerCase());
          const categoryHasPhoto = "hasDatabasePhotography" in category && category.hasDatabasePhotography;
          const image = categoryProduct?.hasDatabasePhotography ? categoryProduct.image : categoryHasPhoto ? category.image : undefined;
          return <StoryReveal key={category.slug} className={`${styles.collectionCard} ${styles[`collectionCard${index % 4 + 1}`]}`} delay={index * 0.055}>
            <Link href={`/shop?category=${encodeURIComponent(category.name)}`}>
              {image ? <Image src={image} alt={`${category.name} collection`} fill sizes="(max-width: 700px) 80vw, 30vw" /> : <span className={styles.artworkPanel} aria-hidden="true" />}
              <span className={styles.cardNumber}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.cardCopy}><small>{category.note}</small><strong>{category.name}</strong><span>Explore the edit <ArrowRight size={15} /></span></span>
            </Link>
          </StoryReveal>;
        })}
      </div> : <div className={styles.emptyCollections}><p>New collections are on their way.</p><Link className={styles.textLink} href="/shop">Browse the shop <ArrowRight size={15} /></Link></div>}
    </section>

    <section className={styles.details} aria-labelledby="details-title">
      <div className={styles.detailsHead}>
        <p className={styles.eyebrow}>THE COLLECTION, UP CLOSE</p>
        <h2 id="details-title">Detail makes<br /><em>the difference.</em></h2>
        <p>Discover the pieces and colour stories in the current collection.</p>
      </div>
      <div className={styles.detailGallery}>
        {galleryImages.slice(0, 4).map((item, index) => <StoryReveal key={item.key} className={`${styles.detailTile} ${styles[`detailTile${index + 1}`]}`} delay={index * 0.06}>
          <Image src={item.image} alt={`${item.name} product image`} fill sizes="(max-width: 700px) 48vw, 27vw" />
          <span><small>{item.category}</small>{item.name}</span>
        </StoryReveal>)}
        {!galleryImages.length && <p className={styles.galleryEmpty}>Product photography will appear here as the store catalogue is populated.</p>}
      </div>
    </section>

    <section className={styles.location} aria-labelledby="location-title">
      <div className={styles.locationImage}>
        {locationProduct ? <Image src={locationProduct.image} alt="Kashmir Looms product from the current collection" fill sizes="100vw" /> : <div className={`${styles.artworkPanel} ${styles.locationArtwork}`} aria-hidden="true" />}
        <div className={styles.locationShade} />
      </div>
      <StoryReveal className={styles.locationCopy}>
        <p className={styles.eyebrow}>OUR CONNECTION TO KASHMIR</p>
        <h2 id="location-title">From the Heart<br />of <em>Kashmir.</em></h2>
        <p className={styles.locationAddress}><MapPin size={17} /> <span>Khan Masjid Complex,<br />Gojwara, Srinagar,<br />Jammu and Kashmir 190002, India.</span></p>
        <a className={styles.textLink} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer">View location <ArrowRight size={15} /></a>
      </StoryReveal>
      <span className={styles.locationNote}>KASHMIR LOOMS <i /> SRINAGAR</span>
    </section>

    <section className={styles.enquiries} aria-labelledby="enquiries-title">
      <div><p className={styles.eyebrow}>HERE TO HELP</p><h2 id="enquiries-title">Looking for<br /><em>something special?</em></h2></div>
      <div className={styles.enquiryCopy}>
        <p>For bulk enquiries, product questions or help choosing a piece, get in touch with the Kashmir Looms team.</p>
        <div className={styles.enquiryActions}>
          <Link href="/contact" className="button button-dark">Contact us <ArrowRight size={15} /></Link>
          <a href={instagramUrl} className="button button-outline" target="_blank" rel="noreferrer"><Camera size={16} /> Message on Instagram</a>
          {whatsappNumber && <a href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hello Kashmir Looms, I have an enquiry.")}`} className="button button-outline" target="_blank" rel="noreferrer">WhatsApp enquiry <ArrowRight size={15} /></a>}
        </div>
      </div>
    </section>

    <section className={styles.instagram} aria-labelledby="instagram-title">
      <div className={styles.instagramHead}>
        <div><p className={styles.eyebrow}>FOLLOW OUR JOURNEY</p><h2 id="instagram-title">A little more <em>Kashmir.</em></h2><a href={instagramUrl} target="_blank" rel="noreferrer">@kashmir_looms</a></div>
        <a className={styles.instagramButton} href={instagramUrl} target="_blank" rel="noreferrer"><Camera size={17} /> Follow us <ArrowRight size={15} /></a>
      </div>
      <div className={styles.instagramGrid}>
        {(featuredProducts.length ? featuredProducts.slice(0, 5) : []).map((product, index) => <a key={product.id} href={instagramUrl} target="_blank" rel="noreferrer" className={`${styles.instagramTile} ${styles[`instagramTile${index + 1}`]}`} aria-label={`Visit Kashmir Looms Instagram, featuring ${product.name}`}>
          <Image src={product.image} alt={`${product.name}, current store catalogue`} fill sizes="(max-width: 700px) 32vw, 18vw" />
          <span><Camera size={18} /></span>
        </a>)}
        {!featuredProducts.length && <p className={styles.galleryEmpty}>Visit Kashmir Looms on Instagram for the latest updates.</p>}
      </div>
      <p className={styles.instagramNote}>A selection from the current store catalogue. Visit Instagram for the latest posts.</p>
    </section>

    <section className={styles.finalCta}>
      <StoryReveal>
        <p className={styles.eyebrow}>KASHMIR LOOMS</p>
        <h2>Experience the<br /><em>Beauty of Kashmir.</em></h2>
        <p>Explore collections inspired by the elegance, colours and character of Kashmir.</p>
        <div className={styles.finalActions}><Link href="/shop" className="button button-light">Shop collections <ArrowRight size={15} /></Link><Link href="/story" className={styles.finalTextLink}>Discover our story <ArrowRight size={15} /></Link></div>
      </StoryReveal>
      <span className={styles.finalSeal} aria-hidden="true">K<br />L</span>
    </section>
    {hasStarterImages && <p className={styles.catalogNote}>Starter catalogue artwork is decorative. Add approved Kashmir Looms product photography to the store to feature it here.</p>}
  </main>;
}
