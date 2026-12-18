import { API, shop } from "@/lib/shop";
import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Scissors,
  PenTool,
  Flower2,
  Leaf,
  Heart,
  Hand,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLanguage } from "./Shell";
import { CategoryCarousel } from "./CategoryCarousel";
import { ProductGrid } from "./Products";




import "@/styles/pages/home.css";

export function HomePage() {
  const { t } = useLanguage();

  const [settings,setSettings]=useState(null);
  useEffect(()=>{shop("/settings").then(setSettings).catch(()=>{})},[]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch(
          `${API}/products`, {cache:"no-store"}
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

  return (
    <>
      {settings?.maintenance ? <p role="status" className="container">{t("New orders are temporarily paused.","الطلبات الجديدة متوقفة مؤقتاً للصيانة.")}</p>:null}
      <section className="aryam-hero">
        <div className="aryam-hero-copy">

          <h1>
            {settings?.headline || <>{t("Palestinian designs", "تصاميم فلسطينية")}<br />{t("with a modern touch", "بلمسة عصرية")}</>}
          </h1>

          <p>
            {t(
              "Aryam combines authentic Palestinian embroidery with contemporary elegance, creating dresses that express your identity.",
              "تجمع أريام بين أصالة التطريز الفلسطيني وفخامة التصميم العصري، لتقدّم أثواباً تعبّر عن هويتكِ وأناقتكِ."
            )}
          </p>

          <div className="aryam-hero-buttons">

            <Link
              to="/ready-dresses"
              className="aryam-btn"
            >
              {t("Explore the Collection", "اكتشفي المجموعة")}
            </Link>

            <Link
              to="/design"
              className="aryam-btn aryam-btn-outline"
            >
              {t("Design Your Dress", "صمّمي ثوبكِ")}
              <ArrowUpRight size={16} />
            </Link>

          </div>
        </div>

        <div className="aryam-hero-image">
          <img
           src={settings?.banner || "/images/aryam-hero-final.png"}
            alt={t(
              "Aryam embroidered dress",
              "ثوب مطرز من أريام"
            )}
            fetchPriority="high"
            onError={(e) => {
              if (
                e.currentTarget.getAttribute("src") !==
                "/images/hero.png"
              ) {
                e.currentTarget.src = "/images/hero.png";
              }
            }}
          />
        </div>
      </section>

      <div className="heritage-strip">
        <span>
          <Hand />
          {t("Crafted with care", "مصنوعة بعناية")}
        </span>

        <i />

        <span>
          <Flower2 />
          {t("With a Palestinian touch", "بلمسة فلسطينية")}
        </span>

        <i />

        <span>
          <Heart />
          {t("Details of your choice", "بتفاصيل من اختياركِ")}
        </span>
      </div>

      <CategoryCarousel products={products} />
      <section className="container section home-collection">
        <div className="section-top">
          <div>
            <p className="eyebrow">
              {t(
                "The ready-to-wear collection",
                "مجموعة الأثواب الجاهزة"
              )}
            </p>

            <h2 className="section-heading">
              {t(
                "Every dress has a story. Choose yours.",
                "لكل ثوب حكاية، اختاري حكايتكِ."
              )}
            </h2>
          </div>


        </div>

        {loading ? (
  <p className="muted">
    {t("Loading dresses...", "جاري تحميل الأثواب...")}
  </p>
) : error ? (
  <p className="muted">
    {t(
      "Unable to load dresses.",
      "تعذر تحميل الأثواب."
    )}
  </p>
) : (
  <>
    <ProductGrid products={products.slice(0, 3)} showcase />
    {products.length > 3 && (
      <div className="home-remaining" aria-labelledby="home-remaining-title">
        <h2 id="home-remaining-title" className="section-heading">
          {t("More from our collection", "باقي أثواب المجموعة")}
        </h2>
        <ProductGrid products={products.slice(3)} />
      </div>
    )}
    {products.length === 0 && <p className="muted">{t("No dresses available yet.", "لا توجد أثواب متاحة حالياً.")}</p>}
  </>
)}
      </section>


      <Process />

      <section className="container section">
        <StoryBand />
      </section>

      <CallToAction />
    </>
  );
}

export function Process() {
  const { t } = useLanguage();

  return (
    <section className="section process-section">
      <div className="container">
        <p className="eyebrow">
          {t("Your dress. Your story.", "ثوبك . حكايتكِ.")}
        </p>

        <h2 className="section-heading mt-3">
          {t(
            "From inspiration to your own creation.",
            "من الإلهام إلى إبداعكِ الخاص."
          )}
        </h2>

        <div className="process-grid">
          {[
            [
              PenTool,
              "Choose Your Design",
              "اختاري تصميمكِ",
              "Begin with a silhouette that feels like you.",
              "ابدئي بقصة تعكس شخصيتكِ.",
            ],
            [
              Scissors,
              "Customize Every Detail",
              "خصصي كل التفاصيل",
              "Your fabric, your colors, your touch of Tatreez.",
              "قماشكِ، ألوانكِ ولمستكِ من التطريز.",
            ],
            [
              Flower2,
              "Bring Your Creation to Life",
              "امنحي إبداعكِ الحياة",
              "Save your design and refine it with our atelier.",
              "احفظي تصميمكِ وأكمليه مع الأتيليه.",
            ],
          ].map(([Icon, en, ar, desc, descAr], i) => (
            <div key={en} className="process-item">
              <div className="process-number">
                0{i + 1}
              </div>

              <h3>{t(en, ar)}</h3>

              <p>{t(desc, descAr)}</p>

              <div className="process-icon" aria-hidden="true">
                <Icon strokeWidth={1.25} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StoryBand() {
  const { t } = useLanguage();

  return (
    <div className="story-band">
      <div className="story-image">
        <img
          src="/images/home.jpg"
          alt={t(
            "Hands stitching Palestinian embroidery on linen",
            "أيدٍ تطـرز الكتان بالتطريز الفلسطيني"
          )}
          loading="lazy"
        />
      </div>

      <div className="story-copy">
        <Leaf
          className="text-primary"
          size={32}
          strokeWidth={1}
        />

        <p className="eyebrow mt-5">
          {t(
            "Our Palestinian roots",
            "جذورنا الفلسطينية"
          )}
        </p>

        <h2>
          {t(
            "Rooted in Tradition,",
            "من أصالة التراث،"
          )}

          <br />

          <em>
            {t(
              "Designed Around You.",
              "إلى تفاصيل تشبهكِ."
            )}
          </em>
        </h2>

        <p>
          {t(
            "Inspired by the beauty of Palestinian embroidery, our designs bring tradition and elegance together with a modern touch.",
            "نستلهم تصاميمنا من جمال التطريز الفلسطيني، ونقدّمه بروح عصرية تجمع بين الأصالة والأناقة."
          )}
        </p>

        <p>
          {t(
            "At Aryam, we give you the freedom to choose colors, fabrics, and embroidery details to create a dress that reflects your taste and personality while carrying a touch of our Palestinian identity.",
            "في أريام، نمنحكِ حرية اختيار الألوان والأقمشة وتفاصيل التطريز، لتصمّمي ثوبًا يعكس ذوقكِ وشخصيتكِ، ويحمل لمسة من هويتنا الفلسطينية."
          )}
        </p>
      </div>
    </div>
  );
}



export function CallToAction() {
  const { t } = useLanguage();

  return (
    <section className="cta-band">
      <p className="eyebrow mb-3">
        {t(
          "Something only you could create",
          "قطعة لا يصممها سواكِ"
        )}
      </p>

      <h2>
        {t(
          "Your story deserves its own dress.",
          "حكايتكِ تستحق ثوباً خاصاً."
        )}
      </h2>

      <p>
        {t(
          "A silhouette, a color, a stitch. Make it yours.",
          "قصة، لون وأريام. اجعليها لكِ."
        )}
      </p>

      <Button asChild variant="atelier">
        <Link to="/design">
          {t(
            "Enter the Design Studio",
            "ادخلي استوديو التصميم"
          )}
          <ArrowUpRight />
        </Link>
      </Button>
    </section>
  );
}
