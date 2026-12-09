import { useState, useEffect } from "react";
import { useLanguage } from "./Shell";
import { ProductGrid } from "./Products";
import "@/styles/pages/collection.css";

export function CollectionPage() {
  const { t } = useLanguage();

  const [sort, setSort] = useState("featured");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/products"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();
        setProducts(data);

      } catch (err) {
        console.error(err);
        setError(true);

      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  let list = [...products];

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
        <p className="eyebrow">
          {t("The Garzeh collection", "مجموعة غرزة")}
        </p>

        <h1>
          {t(
            "Ready to become part of your story.",
            "جاهزة لتصبح جزءاً من حكايتكِ."
          )}
        </h1>

        <p>
          {t(
            "Explore contemporary pieces alongside a visual archive of Palestinian-inspired embroidery and dress details.",
            "اكتشفي تصاميم معاصرة إلى جانب أرشيف بصري للتطريز وتفاصيل الأثواب المستوحاة من التراث الفلسطيني.",
          )}
        </p>
      </div>

      <section className="container pb-16">
        <div className="collection-toolbar">
          <label className="text-xs muted">
            {t("Sort by price: ", "ترتيب حسب السعر: ")}

            <select
              aria-label={t("Sort by price", "ترتيب حسب السعر")}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="featured">
                {t("Default", "الافتراضي")}
              </option>

              <option value="low">
                {t("Low to high", "من الأقل إلى الأعلى")}
              </option>

              <option value="high">
                {t("High to low", "من الأعلى إلى الأقل")}
              </option>
            </select>
          </label>
        </div>

        {loading ? (
          <p className="muted">
            {t("Loading dresses...", "جاري تحميل الأثواب...")}
          </p>
        ) : error ? (
          <p className="muted">
            {t(
              "Unable to load dresses. Please try again.",
              "تعذر تحميل الأثواب، يرجى المحاولة مرة أخرى."
            )}
          </p>
        ) : (
          <ProductGrid products={list} />
        )}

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