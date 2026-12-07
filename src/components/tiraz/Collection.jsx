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
  if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
  return (
    <>
      <div className="page-intro">
        <p className="eyebrow">{t("The Garzeh collection", "مجموعة غرزة")}</p>
        <h1>{t("Ready to become part of your story.", "جاهزة لتصبح جزءاً من حكايتكِ.")}</h1>
        <p>
          {t(
            "Timeless silhouettes. Meaningful embroidery. Discover our Palestinian-inspired ready-to-wear pieces.",
            "قصات خالدة وتطريز يحمل معنى. اكتشفي قطعنا الجاهزة المستوحاة من فلسطين.",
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
            "Sample collection prices in USD. Availability and final pricing are confirmed at the atelier.",
            "أسعار نموذجية بالدولار. يتأكد التوفر والسعر النهائي في الأتيليه.",
          )}
        </p>
      </section>
    </>
  );
}
