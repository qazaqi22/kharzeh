import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Box, Image as ImageIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "./Shell";
import { DressPreview3D } from "./DressPreview3D";
import { initialDesign } from "@/lib/tiraz/design";

const productDesignPresets = {
  bethlehem: {
    silhouette: "A-line",
    pattern: "Cypress",
    placement: "Chest & cuffs",
    embroideryColor: "burgundy",
    sleeve: "Long sleeves",
  },
  ramallah: {
    silhouette: "Wide traditional dress",
    pattern: "Eight-point star",
    placement: "All over",
    embroideryColor: "gold",
    sleeve: "Bell sleeves",
  },
  olive: {
    silhouette: "Modern embroidered dress",
    pattern: "Diamonds",
    placement: "Hem & sleeves",
    embroideryColor: "gold",
    sleeve: "Three-quarter sleeves",
  },
};

function designForProduct(product) {
  return {
    ...initialDesign,
    color: product.color,
    fabric: product.fabric,
    ...(productDesignPresets[product.id] || {}),
  };
}

export function ProductGrid({ products }) {
  const { t, lang } = useLanguage();
  const [selected, setSelected] = useState(null);
  const [modalView, setModalView] = useState("photo");
  const closeRef = useRef(null);
  useEffect(() => {
    if (!selected) {
      setModalView("photo");
      return;
    }
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") setSelected(null);
      if (e.key === "Tab") {
        const items = document.querySelectorAll(".detail-modal button,.detail-modal a");
        const first = items[0],
          last = items[items.length - 1];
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
      previous?.focus();
    };
  }, [selected]);
  return (
    <>
      <div className="product-grid">
        {products.map((p) => (
          <article className="product-card" key={p.id}>
            <div className="product-image">
              <img src={p.image} alt={lang === "ar" ? p.ar : p.name} loading="lazy" />
              <span className="product-tag">{lang === "ar" ? p.tagAr : p.tag}</span>
            </div>
            <div className="product-info">
              <div className="product-title">
                <h3>{lang === "ar" ? p.ar : p.name}</h3>
                <span className="product-price">${p.price}</span>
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
                  variant="link"
                  className="h-auto p-0 text-[11px] font-normal"
                  onClick={() => setSelected(p)}
                >
                  {t("View Details", "عرض التفاصيل")}
                  <ArrowUpRight />
                </Button>
              </div>
              <Link className="customize-link" to="/design" search={{ inspired: p.id }}>
                {t("Customize a similar design", "صممي قطعة مشابهة")} →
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
                {modalView === "3d" ? (
                  <DressPreview3D design={designForProduct(selected)} autoRotate t={t} />
                ) : (
                  <img src={selected.image} alt={lang === "ar" ? selected.ar : selected.name} />
                )}
                <Button
                  size="sm"
                  variant="secondary"
                  className="detail-view-toggle"
                  onClick={() => setModalView((v) => (v === "3d" ? "photo" : "3d"))}
                >
                  {modalView === "3d" ? <ImageIcon size={14} /> : <Box size={14} />}
                  {modalView === "3d" ? t("Photo", "الصورة") : t("3D View", "عرض 3D")}
                </Button>
              </div>
              <div className="detail-copy">
                <Button
                  ref={closeRef}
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
                <span className="product-price">${selected.price}</span>
                <p className="muted">{lang === "ar" ? selected.detailAr : selected.detail}</p>
                <div className="review-row">
                  <span>{t("Fabric", "القماش")}</span>
                  <span>{t(selected.fabric, selected.fabric === "Velvet" ? "مخمل" : "كتان")}</span>
                </div>
                <div className="review-row">
                  <span>{t("Finish", "التفاصيل")}</span>
                  <span>{t("Tatreez embroidery", "تطريز فلسطيني")}</span>
                </div>
                <p className="muted">
                  {t(
                    "Sample collection prices in USD. Fit, availability, and final pricing are confirmed at the atelier.",
                    "أسعار نموذجية بالدولار. يتأكد المقاس والتوفر والسعر النهائي في الأتيليه.",
                  )}
                </p>
                <Button asChild variant="atelier">
                  <Link
                    to="/design"
                    search={{ inspired: selected.id }}
                    onClick={() => setSelected(null)}
                  >
                    {t("Customize Similar Design", "صممي قطعة مشابهة")}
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
