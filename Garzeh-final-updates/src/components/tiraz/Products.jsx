import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, X, Palette } from "lucide-react";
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

function Price({ product }) {
  return (
    <span className="product-price">
      {product.price != null ? `$${product.price}` : ""}
    </span>
  );
}

function CustomizationNote({ t }) {
  return (
    <div
      className="product-customization"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "12px",
        fontWeight: 400,
        lineHeight: 1.5,
        color: "#827568",
        marginTop: "10px",
        marginBottom: "16px",
        border: "none",
        padding: 0,
      }}
    >
      <Palette
        size={14}
        style={{
          color: "#b39a62",
          flexShrink: 0,
        }}
      />

      <span style={{ fontSize: "12px" }}>
        {t(
          "Customizable colors and details",
          "إمكانية تخصيص الألوان والتفاصيل"
        )}
      </span>
    </div>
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
        const items = document.querySelectorAll(
          ".detail-modal button,.detail-modal a"
        );

        const first = items[0];
        const last = items[items.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (
          !e.shiftKey &&
          document.activeElement === last
        ) {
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
          <article
            className="product-card"
            key={p.id}
            style={{
              display: "flex",
              flexDirection: "column",
              height: "100%",
            }}
          >
            <button
              type="button"
              className="product-image product-image-button"
              onClick={() => setSelected(p)}
              aria-label={t(
                `View ${p.name} details`,
                `عرض تفاصيل ${p.ar}`
              )}
            >
              <img
                src={p.image}
                alt={lang === "ar" ? p.ar : p.name}
                loading="lazy"
              />
            </button>

            <div
              className="product-info"
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
              }}
            >
              <div className="product-title">
                <h3>
                  {lang === "ar" ? p.ar : p.name}
                </h3>

                <Price product={p} />
              </div>

              <p
                className="product-description"
                style={{ flex: 1 }}
              >
                {lang === "ar"
                  ? p.descriptionAr
                  : p.description}
              </p>

              {/* Customization Note */}

              <CustomizationNote t={t} />

              {/* Product Buttons */}

              <div
                className="product-bottom"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  flexWrap: "wrap",
                  marginTop: "auto",
                }}
              >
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
            </div>
          </article>
        ))}
      </div>

      {/* Product Details Modal */}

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
                  alt={
                    lang === "ar"
                      ? selected.ar
                      : selected.name
                  }
                />

                <span className="detail-photo-label">
                  {t("Collection photo", "صورة الثوب")}
                </span>
              </div>

              <div className="detail-copy">
                <Button
                  ref={closeRef}
                  type="button"
                  className="close-modal"
                  variant="ghost"
                  size="icon"
                  aria-label={t(
                    "Close details",
                    "إغلاق التفاصيل"
                  )}
                  onClick={() => setSelected(null)}
                >
                  <X />
                </Button>

                <span className="eyebrow">
                  {t(
                    "The Garzeh collection",
                    "مجموعة غرزة"
                  )}
                </span>

                <h2 id="product-name">
                  {lang === "ar"
                    ? selected.ar
                    : selected.name}
                </h2>

                <Price product={selected} />

                <p className="muted">
                  {lang === "ar"
                    ? selected.detailAr
                    : selected.detail}
                </p>

                <div className="review-row">
                  <span>
                    {t("Fabric", "القماش")}
                  </span>

                  <span>
                    {t(
                      selected.fabric,
                      fabricTranslations[selected.fabric] ||
                        selected.fabric
                    )}
                  </span>
                </div>

                <div className="review-row">
                  <span>
                    {t("Embroidery", "التطريز")}
                  </span>

                  <span>
                    {t(
                      "Palestinian Tatreez",
                      "تطريز فلسطيني"
                    )}
                  </span>
                </div>

                <CustomizationNote t={t} />

              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}