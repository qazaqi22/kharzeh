import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Scissors, PenTool, Flower2, Leaf, Heart, Hand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "./Shell";
import { products } from "@/lib/tiraz/products";
import { ProductGrid } from "./Products";
import { Motif } from "./DressPreview";
import hero from "@/assets/embroidery-olive.asset.json";
import craft from "@/assets/craft.asset.json";
import ivory from "@/assets/ivory.asset.json";
import olive from "@/assets/olive.asset.json";
import "@/styles/pages/home.css";
export function HomePage() {
  const { t } = useLanguage();
  return (
    <>
      <section className="hero">
        <img
          className="hero-photo"
          src={hero.url}
          alt={t(
            "Palestinian Tatreez embroidery, threads, and olive branches",
            "تطريز فلسطيني وخيوط وأغصان زيتون",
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
            {t("A modern expression of Palestinian heritage", "تعبير معاصر عن التراث الفلسطيني")}
          </p>
          <h1>
            {t("Every Stitch", "كل غرزة")}
            <br />
            <em>{t("Tells a Story.", "تحكي حكاية.")}</em>
          </h1>
          <p className="hero-description">
            {t(
              "Discover timeless Palestinian-inspired dresses, or create a unique piece that reflects your own style.",
              "اكتشفي فساتين خالدة مستوحاة من فلسطين، أو ابتكري قطعة فريدة تعكس أسلوبكِ الخاص.",
            )}
          </p>
          <div className="hero-buttons">
            <Button asChild variant="atelier">
              <Link to="/design">
                {t("Design Your Dress", "صممي فستانك")}
                <ArrowUpRight />
              </Link>
            </Button>
            <Button asChild variant="atelierOutline">
              <Link to="/ready-dresses">
                {t("Explore Ready Dresses", "اكتشفي الفساتين الجاهزة")}
              </Link>
            </Button>
          </div>
          <p className="hero-caption">
            {t("Made with meaning. Designed for you.", "صُنعت بمعنى. وصُممت لأجلكِ.")}
          </p>
        </div>
        <div className="hero-index">
          01 <span /> {t("THE ART OF TATREEZ", "فن التطريز")}
        </div>
      </section>
      <div className="heritage-strip">
        <span>
          <Hand />
          {t("Thoughtfully handcrafted", "مصنوعة بعناية")}
        </span>
        <i />
        <span>
          <Flower2 />
          {t("Inspired by Palestinian heritage", "مستوحاة من التراث الفلسطيني")}
        </span>
        <i />
        <span>
          <Heart />
          {t("Made uniquely for you", "صُنعت خصيصاً لأجلكِ")}
        </span>
      </div>
      <section className="container section">
        <div className="section-top">
          <div>
            <p className="eyebrow">
              {t("The ready-to-wear collection", "مجموعة الفساتين الجاهزة")}
            </p>
            <h2 className="section-heading">
              {t("Tradition, beautifully reimagined.", "التراث، برؤية جديدة.")}
            </h2>
          </div>
          <Link to="/ready-dresses" className="text-link">
            {t("Explore the collection", "اكتشفي المجموعة")}
            <ArrowUpRight size={16} />
          </Link>
        </div>
        <ProductGrid products={products} />
      </section>
      <Process />
      <section className="container section">
        <StoryBand />
      </section>
      <section className="container section">
        <div className="section-top">
          <div>
            <p className="eyebrow">{t("The inspiration journal", "دفتر الإلهام")}</p>
            <h2 className="section-heading">
              {t("A world of textures & stories.", "عالم من الأنسجة والحكايات.")}
            </h2>
          </div>
          <Link className="text-link" to="/inspiration">
            {t("Find your inspiration", "اكتشفي إلهامكِ")}
            <ArrowUpRight size={16} />
          </Link>
        </div>
        <Gallery />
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
        <p className="eyebrow">{t("Your dress. Your story.", "فستانكِ. حكايتكِ.")}</p>
        <h2 className="section-heading mt-3">
          {t("From inspiration to your own creation.", "من الإلهام إلى إبداعكِ الخاص.")}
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
              <div className="process-number">0{i + 1}</div>
              <h3>{t(en, ar)}</h3>
              <p>{t(desc, descAr)}</p>
              <Icon strokeWidth={1} />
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
          src={craft.url}
          alt={t(
            "Hands stitching Palestinian embroidery on linen",
            "أيدٍ تطـرز الكتان بالتطريز الفلسطيني",
          )}
          loading="lazy"
        />
        <span className="photo-caption">
          {t("A heritage carried by hand.", "تراث تتناقله الأيدي.")}
        </span>
      </div>
      <div className="story-copy">
        <Leaf className="text-primary" size={32} strokeWidth={1} />
        <p className="eyebrow mt-5">{t("Our Palestinian roots", "جذورنا الفلسطينية")}</p>
        <h2>
          {t("Rooted in Heritage.", "جذور في التراث.")}
          <br />
          <em>{t("Made for Today.", "وحياة في الحاضر.")}</em>
        </h2>
        <p>
          {t(
            "Tatreez is more than embroidery. It is a language of belonging — a story passed from one generation of Palestinian women to the next. Each motif carries the memory of a place, a people, and a way of life.",
            "التطريز أكثر من زينة. إنه لغة انتماء وحكاية تتناقلها أجيال من النساء الفلسطينيات. تحمل كل غرزة ذاكرة مكان وشعب وأسلوب حياة.",
          )}
        </p>
        <p>
          {t(
            "At Garzeh, we honor that legacy through thoughtful silhouettes, beautiful fabrics, and details that feel deeply personal. Heritage, not as something we leave behind, but something we wear forward.",
            "في غرزة، نحتفي بهذا الإرث عبر قصات مدروسة وأقمشة جميلة وتفاصيل شخصية. تراث لا نتركه خلفنا، بل نرتديه نحو المستقبل.",
          )}
        </p>
        <Link className="text-link" to="/our-story">
          {t("Discover our story", "اكتشفي حكايتنا")}
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </div>
  );
}
export function Gallery() {
  const { t } = useLanguage();
  return (
    <>
      <div className="gallery-grid">
        <img
          src={ivory.url}
          alt={t("Ivory Palestinian embroidered dress", "فستان فلسطيني مطرز عاجي")}
          loading="lazy"
        />
        <img
          src={craft.url}
          alt={t("Tatreez threads and handcrafted textiles", "خيوط التطريز والأقمشة اليدوية")}
          loading="lazy"
        />
        <img
          src={olive.url}
          alt={t(
            "Olive-inspired couture and traditional embroidery",
            "تصميم مستوحى من الزيتون والتطريز التقليدي",
          )}
          loading="lazy"
        />
      </div>
      <p className="inspiration-caption">
        {t(
          "In the little details, a whole world of meaning.",
          "في التفاصيل الصغيرة، عالم من المعاني.",
        )}
      </p>
    </>
  );
}
export function CallToAction() {
  const { t } = useLanguage();
  return (
    <section className="cta-band">
      <p className="eyebrow mb-3">{t("Something only you could create", "قطعة لا يصممها سواكِ")}</p>
      <h2>{t("Your story deserves its own dress.", "حكايتكِ تستحق فستاناً خاصاً.")}</h2>
      <p>{t("A silhouette, a color, a stitch. Make it yours.", "قصة، لون وغرزة. اجعليها لكِ.")}</p>
      <Button asChild variant="atelier">
        <Link to="/design">
          {t("Enter the Design Studio", "ادخلي استوديو التصميم")}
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
        <p className="eyebrow">{t("The story of Garzeh", "حكاية غرزة")}</p>
        <h1>{t("A thread that connects us.", "خيط يصل بيننا.")}</h1>
        <p>
          {t(
            "An homage to Palestinian women, their artistry, and the stories held in every stitch.",
            "تحية للنساء الفلسطينيات وفنهن والحكايات التي تحملها كل غرزة.",
          )}
        </p>
      </div>
      <section className="container section">
        <StoryBand />
      </section>
      <Process />
      <CallToAction />
    </>
  );
}
export function InspirationPage() {
  const { t } = useLanguage();
  return (
    <>
      <div className="page-intro">
        <p className="eyebrow">{t("The Garzeh journal", "دفتر غرزة")}</p>
        <h1>{t("Collected moments. Endless inspiration.", "لحظات جميلة. وإلهام بلا حدود.")}</h1>
        <p>
          {t(
            "The colors of the land, the rhythm of cross-stitch, the beauty of something made by hand.",
            "ألوان الأرض وإيقاع التطريز وجمال ما تصنعه الأيدي.",
          )}
        </p>
      </div>
      <section className="container section">
        <Gallery />
        <div className="story-band mt-16">
          <div className="story-copy">
            <p className="eyebrow">{t("The language of motifs", "لغة الزخارف")}</p>
            <h2>{t("Patterns with a past.", "زخارف لها تاريخ.")}</h2>
            <p>
              {t(
                "The cypress tree evokes resilience, while stars and diamonds bring rhythm and balance to the cloth. These familiar shapes inspire the motif library in our studio — a starting point for a design that belongs to you.",
                "تستحضر شجرة السرو الصمود، وتمنح النجوم والمعينات القماش إيقاعاً وتوازناً. هذه الأشكال تلهم مكتبة الزخارف في استوديو التصميم، كبداية لتصميم يخصكِ.",
              )}
            </p>
            <div className="flex gap-8 text-primary">
              {["Cypress", "Eight-point star", "Diamonds"].map((p) => (
                <Motif key={p} pattern={p} width={56} height={56} />
              ))}
            </div>
          </div>
          <div className="story-image">
            <img
              src={craft.url}
              alt={t("Tatreez craftsmanship and olive branches", "التطريز وأغصان الزيتون")}
            />
          </div>
        </div>
      </section>
      <CallToAction />
    </>
  );
}
