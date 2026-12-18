import { addToCart, imageUrl, shop } from "@/lib/shop";
import { Link } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { ArrowUpRight, Palette, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "./Shell";
import "@/styles/pages/quick-view.css";

export const fabricTranslations = {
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

export function ProductGrid({ products, showcase = false }) {
  const { t, lang } = useLanguage();
  const [favorites,setFavorites]=useState([]),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
  useEffect(()=>{const refresh=()=>shop('/favorites').then(setFavorites).catch(()=>{});refresh();window.addEventListener('ary-favorites',refresh);return ()=>window.removeEventListener('ary-favorites',refresh)},[]);
  async function toggle(id){setBusy(true);setNotice('');try{await shop('/favorites/'+encodeURIComponent(id),favorites.includes(String(id))?'DELETE':'PUT');setFavorites(await shop('/favorites'));window.dispatchEvent(new Event('ary-favorites'))}catch(e){setNotice(e.message)}finally{setBusy(false)}}
  const [quick,setQuick]=useState(null);
  const dialog=useRef(null);
  useEffect(()=>{if(quick&&!dialog.current?.open)dialog.current?.showModal()},[quick]);
  const visible = showcase ? products.slice(0, 3) : products;
  const count = visible.length;
  return (
    <>
      <div className={showcase ? "home-showcase" : ""}>{notice&&<p role="alert">{notice} <Link to="/login">{t("Sign in","تسجيل الدخول")}</Link></p>}
      <div className={showcase ? `product-grid showcase-grid ${count < 3 ? "showcase-few" : ""}` : "product-grid"}>
        {visible.map((p, index) => (
          <article
            className={`product-card ${showcase && count >= 3 && index === 1 ? "showcase-active" : ""}`}
            key={p.id}
            style={{
              display: "flex",
              flexDirection: "column",
              height: "100%",
            }}
          >
            <Link
              to="/dress/$id" params={{id: String(p.id)}}
              className="product-image product-image-button"
              aria-label={t(
                `View ${p.name} details`,
                `عرض تفاصيل ${p.ar}`
              )}
            >
              <img
                src={imageUrl(p.image)}
                alt={lang === "ar" ? p.ar : p.name}
                loading="lazy"
              />
              {showcase && <span className="showcase-quick">{t("Quick shop", "تسوّقي الآن")}</span>}
            </Link>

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
                  <Link to="/dress/$id" params={{id: String(p.id)}}>{lang === "ar" ? p.ar : p.name}</Link>
                </h3>

                <Price product={p} /><button className="ary-heart" type="button" disabled={busy} aria-label={t("Toggle favorite","تغيير المفضلة")} aria-pressed={favorites.includes(String(p.id))} onClick={()=>toggle(p.id)}><Heart size={20} fill={favorites.includes(String(p.id))?"currentColor":"none"}/></button>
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

              {p.price > 0 && <Button type="button" variant="atelier" onClick={() => addToCart(p)}>{t("Add to cart", "أضف للسلة")}</Button>}
              <Button type="button" variant="ghost" onClick={()=>setQuick(p)}>{t("Quick view","معاينة سريعة")}</Button>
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
                  asChild
                  variant="outline"
                  size="sm"
                  className="product-details-button"
                >
                  <Link to="/dress/$id" params={{id: String(p.id)}}>{t("View Details", "عرض التفاصيل")}<ArrowUpRight /></Link>
                </Button>

              </div>
            </div>
          </article>
        ))}
      </div>

      </div>
      <dialog ref={dialog} className="ary-quick-dialog" onClose={()=>setQuick(null)} aria-label={t("Quick product view","معاينة المنتج")}>
        {quick&&<><button type="button" className="ary-quick-close" onClick={()=>dialog.current.close()} aria-label={t("Close","إغلاق")}>×</button><div className="ary-quick-grid"><img src={imageUrl(quick.image)} alt={lang==='ar'?quick.ar:quick.name}/><div><h2>{lang==='ar'?quick.ar:quick.name}</h2><Price product={quick}/><p>{lang==='ar'?quick.descriptionAr:quick.description}</p><p>{quick.fabric} · {quick.color}</p>{quick.price>0&&<Button variant="atelier" onClick={()=>addToCart(quick)}>{t("Add to cart","أضيفي للسلة")}</Button>}<Button asChild variant="outline"><Link to="/dress/$id" params={{id:String(quick.id)}} onClick={()=>dialog.current.close()}>{t("Full details","التفاصيل الكاملة")}</Link></Button></div></div></>}
      </dialog>
    </>
  );
}
