import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "./Shell";
import { ProductGrid } from "./Products";
import { products } from "@/lib/tiraz/products";
import "@/styles/pages/collection.css";
export function CollectionPage() {
  const { t } = useLanguage();
  const [filter, setFilter] = useState("All dresses");
  const [sort, setSort] = useState("featured");
  let list = products.filter((p) => filter === "All dresses" || p.category === filter);
  if (sort === "low")
    list = [...list].sort((a, b) =>
      a.price == null ? 1 : b.price == null ? -1 : a.price - b.price,
    );
  if (sort === "high")
    list = [...list].sort((a, b) =>
      a.price == null ? 1 : b.price == null ? -1 : b.price - a.price,
    );
  return (
    <>
      <div className="page-intro">
        <p className="eyebrow">{t("The Garzeh collection", "مجموعة غرزة")}</p>
        <h1>{t("Ready to become part of your story.", "جاهزة لتصبح جزءاً من حكايتكِ.")}</h1>
        <p>
          {t(
            "Explore contemporary pieces alongside a visual archive of Palestinian-inspired embroidery and dress details.",
            "اكتشفي تصاميم معاصرة إلى جانب أرشيف بصري للتطريز وتفاصيل الأثواب المستوحاة من التراث الفلسطيني.",
          )}
        </p>
      </div>
      <section className="container pb-16">
        <div className="collection-toolbar">
          <div className="filter-tabs">
            {[
              ["All dresses", "كل الفساتين"],
              ["Everyday", "يومية"],
              ["Occasion", "مناسبات"],
              ["Heritage", "تراثية"],
            ].map(([en, ar]) => (
              <Button
                key={en}
                variant={filter === en ? "secondary" : "ghost"}
                size="sm"
                aria-pressed={filter === en}
                onClick={() => setFilter(en)}
              >
                {t(en, ar)}
              </Button>
            ))}
          </div>
          <label className="text-xs muted">
            {t("Sort: ", "الترتيب: ")}
            <select
              aria-label={t("Sort dresses", "ترتيب الفساتين")}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="featured">{t("Featured", "المميزة")}</option>
              <option value="low">{t("Price: low to high", "السعر: من الأقل للأعلى")}</option>
              <option value="high">{t("Price: high to low", "السعر: من الأعلى للأقل")}</option>
            </select>
          </label>
        </div>
        <ProductGrid products={list} />
        <p className="text-xs muted mt-6">
          {t(
            "Heritage archive images are presented for inspiration; city or regional attribution is shown only when documented.",
            "صور الأرشيف التراثي معروضة للإلهام؛ ولا تُنسب إلى مدينة أو منطقة إلا عند توفر توثيق.",
          )}
        </p>
      </section>
    </>
  );
}
