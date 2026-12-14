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
import { ProductGrid } from "./Products";
import { Motif } from "./DressPreview";



import "@/styles/pages/home.css";

export function HomePage() {
  const { t } = useLanguage();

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

  return (
    <>
      <section className="hero">
        <img
          className="hero-photo"
          src="/images/hero.png"
          alt={t(
            "Palestinian Tatreez embroidery, threads, and olive branches",
            "تطريز فلسطيني وخيوط وأغصان زيتون"
          )}
          fetchPriority="high"
        />

        <div className="hero-wash" />

        <div className="triangles" aria-hidden="true">
          <div className="triangle triangle-one" />
          <div className="triangle triangle-two" />
          <div className="triangle triangle-three" />
          <Motif className="heritage-motif" />
        </div>

        <div className="container hero-content">
          <p className="eyebrow">
            {t(
              "A modern expression of Palestinian heritage",
              "تعبير معاصر عن التراث الفلسطيني"
            )}
          </p>

          <h1>
            {t("A Dress That Reflects You,", "ثوب يشبهكِ،")}
            <br />
            <em>
              {t("A Story of Your Own.", "وحكاية تخصّكِ.")}
            </em>
          </h1>

          <p className="hero-description">
            {t(
              "From choosing colors to embroidery details, design a dress that tells your story, or discover one that reflects you in our collection.",
              "من اختيار الألوان إلى تفاصيل التطريز، صمّمي ثوبًا يروي حكايتكِ، أو اكتشفي ما يشبهكِ من مجموعتنا."
            )}
          </p>

          <div className="hero-buttons">
            <Button asChild variant="atelier">
              <Link to="/design">
                {t("Design Your Dress", "صمّمي ثوبكِ")}
                <ArrowUpRight />
              </Link>
            </Button>

            <Button asChild variant="atelierOutline">
              <Link to="/ready-dresses">
                {t("Explore the Collection", "اكتشفي المجموعة")}
              </Link>
            </Button>
          </div>

          <p className="hero-caption">
            {t(
              "You imagine, Garzeh creates.",
              "خيالكِ يرسم، وغرزة تُبدع."
            )}
          </p>
        </div>

        <div className="hero-index">
          01 <span /> {t("THE ART OF TATREEZ", "فن التطريز")}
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

      <section className="container section">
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

          <Link to="/ready-dresses" className="text-link">
            {t("Explore the collection", "اكتشفي المجموعة")}
            <ArrowUpRight size={16} />
          </Link>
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
  <ProductGrid products={products} />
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
            "At Garzeh, we give you the freedom to choose colors, fabrics, and embroidery details to create a dress that reflects your taste and personality while carrying a touch of our Palestinian identity.",
            "في غرزة، نمنحكِ حرية اختيار الألوان والأقمشة وتفاصيل التطريز، لتصمّمي ثوبًا يعكس ذوقكِ وشخصيتكِ، ويحمل لمسة من هويتنا الفلسطينية."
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
          "قصة، لون وغرزة. اجعليها لكِ."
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

export function StoryPage() {
  const { t } = useLanguage();

  return (
    <>
      <div className="page-intro">
        <p className="eyebrow">
          {t("The story of Garzeh", "حكاية غرزة")}
        </p>

        <h1>
          {t(
            "A thread that connects us.",
            "خيط يصل بيننا."
          )}
        </h1>

        <p>
          {t(
            "An homage to Palestinian women, their artistry, and the stories held in every stitch.",
            "تحية للنساء الفلسطينيات وفنهن والحكايات التي تحملها كل غرزة."
          )}
        </p>
      </div>

      <section className="container section">
        <StoryBand />
      </section>

      <Process />
    </>
  );
}

