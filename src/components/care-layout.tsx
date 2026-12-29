import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import styles from "./care-pages.module.css";

export const supportEmail = "painyt911@gmail.com";
export const instagramUrl = "https://www.instagram.com/kashmir_looms/";

export function CareHeading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <header className={styles.heading}>
      <div className={styles.headingInner}>
        <p className={styles.eyebrow}><span />{eyebrow}</p>
        <h1>{title}</h1>
        <p className={styles.intro}>{intro}</p>
      </div>
    </header>
  );
}

export type PolicySection = { id: string; heading: string; paragraphs: string[] };

export function PolicyDocument({ title, intro, notice, sections }: {
  title: string;
  intro: string;
  notice?: { title: string; text: string };
  sections: PolicySection[];
}) {
  return (
    <main className={styles.page}>
      <CareHeading eyebrow="Kashmir Looms · Customer care" title={title} intro={intro} />
      <div className={styles.documentLayout}>
        <aside className={styles.contents}>
          <p className={styles.smallLabel}>On this page</p>
          <nav aria-label="Policy sections">
            {sections.map((section) => <a key={section.id} href={"#" + section.id}>{section.heading}</a>)}
          </nav>
        </aside>
        <article className={styles.document}>
          {notice && <div className={styles.notice}><strong>{notice.title}</strong><p>{notice.text}</p></div>}
          {sections.map((section, index) => (
            <section className={styles.policySection} id={section.id} key={section.id}>
              <div className={styles.sectionNumber}>{String(index + 1).padStart(2, "0")}</div>
              <div><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
            </section>
          ))}
          <div className={styles.helpBox}>
            <Mail size={20} aria-hidden />
            <div><h2>Need a hand?</h2><p>For help with this policy or an order, contact our customer care team.</p>
              <a href={"mailto:" + supportEmail}>{supportEmail} <ArrowUpRight size={14} aria-hidden /></a>
              <Link href="/contact">Visit Contact Us <ArrowUpRight size={14} aria-hidden /></Link>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
