import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "./Shell";

const fabricTranslations = {
  Silk: "حرير",
  Satin: "ساتان",
  Chiffon: "شيفون",
  Velvet: "مخمل",
  Linen: "كتان",
  Cotton: "قطن",
  "Mixed textiles": "أقمشة متنوعة",
};

function Price({ product, t }) {
  return (
    <span className={`product-price${product.price == null ? " product-price-request" : ""}`}>
      {product.price != null ? `$${product.price}` : t("Price on request", "السعر عند الطلب")}
    </span>
  );
}

export function ProductGrid({ products }) {
  const { t, lang } = useLanguage();
  const [selected, setSelected] = useState(null);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!selected) return;
    const previous = document.activeElement;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === "Escape") setSelected(null);
      if (e.key === "Tab") {
        const items = document.querySelectorAll(".detail-modal button,.detail-modal a");
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = old;
      previous?.focus?.({ preventScroll: true });
    };
  }, [selected]);

  return (
    <>
      <div className="product-grid">
        {products.map((p) => (
          <article className="product-card" key={p.id}>
            <button
              type="button"
              className="product-image product-image-button"
              onClick={() => setSelected(p)}
              aria-label={t(`View ${p.name} details`, `عرض تفاصيل ${p.ar}`)}
            >
              <img src={p.image} alt={lang === "ar" ? p.ar : p.name} loading="lazy" />
            </button>
            <div className="product-info">
              <div className="product-title">
                <h3>{lang === "ar" ? p.ar : p.name}</h3>
                <Price product={p} t={t} />
              </div>
              <p className="product-description">
                {lang === "ar" ? p.descriptionAr : p.description}
              </p>
              <div className="product-bottom">
                <div
                  className="mini-swatches"
                  aria-label={t("Available colors", "الألوان المتاحة")}
                >
                  {[p.color, "burgundy", "black"]
                    .filter((v, i, a) => a.indexOf(v) === i)
                    .map((c) => (
                      <span key={c} className={`swatch-dot swatch-${c}`} title={c} />
                    ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="product-details-button"
                  onClick={() => setSelected(p)}
                >
                  {t("View Details", "عرض التفاصيل")}
                  <ArrowUpRight />
                </Button>
              </div>
              <Link className="customize-link" to="/design" search={{ inspired: p.id }}>
                {t("Customize a similar design", "صممي قطعة مشابهة")}
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {selected &&
        createPortal(
          <div
            className="modal-backdrop"
            dir={lang === "ar" ? "rtl" : "ltr"}
            onClick={() => setSelected(null)}
          >
            <div
              className="detail-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="product-name"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="detail-media">
                <img
                  src={selected.image}
                  alt={lang === "ar" ? selected.ar : selected.name}
                />
                <span className="detail-photo-label">
                  {t("Collection photo", "صورة الفستان")}
                </span>
              </div>
              <div className="detail-copy">
                <Button
                  ref={closeRef}
                  type="button"
                  className="close-modal"
                  variant="ghost"
                  size="icon"
                  aria-label={t("Close details", "إغلاق التفاصيل")}
                  onClick={() => setSelected(null)}
                >
                  <X />
                </Button>
                <span className="eyebrow">{t("The Garzeh collection", "مجموعة غرزة")}</span>
                <h2 id="product-name">{lang === "ar" ? selected.ar : selected.name}</h2>
                <Price product={selected} t={t} />
                <p className="muted">
                  {lang === "ar" ? selected.detailAr : selected.detail}
                </p>
                <div className="review-row">
                  <span>{t("Fabric", "القماش")}</span>
                  <span>
                    {t(selected.fabric, fabricTranslations[selected.fabric] || selected.fabric)}
                  </span>
                </div>
                <div className="review-row">
                  <span>{t("Embroidery", "التطريز")}</span>
                  <span>{t("Palestinian Tatreez", "تطريز فلسطيني")}</span>
                </div>
                <Button
                  asChild
                  variant="atelier"
                  className="detail-customize-button"
                >
                  <Link
                    to="/design"
                    search={{ inspired: selected.id }}
                    onClick={() => setSelected(null)}
                  >
                    {t("Customize a similar dress", "صممي فستاناً مشابهاً")}
                    <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
