import { createContext, useContext, useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, ArrowUpRight, MapPin, Instagram, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Motif } from "./DressPreview";

const LanguageContext = createContext(null);

export function useLanguage() {
  return useContext(LanguageContext);
}

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Ghurza home">
      <span className="wordmark">Ghurza</span>
      <span className="brand-arabic" lang="ar">
        غرزة
      </span>
    </Link>
  );
}

function FloatingTriangles() {
  return (
    <div className="global-triangles" aria-hidden="true">
      <div className="global-triangle global-triangle-one" />
      <div className="global-triangle global-triangle-two" />
      <div className="global-triangle global-triangle-three" />
      <div className="global-triangle global-triangle-four" />
      <div className="global-triangle global-triangle-five" />
      <div className="global-triangle global-triangle-six" />
      <div className="global-triangle global-triangle-seven" />
<div className="global-triangle global-triangle-eight" />
<Motif className="global-motif global-motif-one" />
<Motif className="global-motif global-motif-two" />
<Motif className="global-motif global-motif-three" />
    </div>
  );
}

export function Shell({ children }) {
  const [lang, setLang] = useState("en");
  const [menu, setMenu] = useState(false);

  const path = useRouterState({
    select: (s) => s.location.pathname,
  });

  const t = (en, ar) => (lang === "ar" ? ar : en);

  useEffect(() => {
    const saved = localStorage.getItem("tiraz-language");
    if (saved === "ar") setLang("ar");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    setMenu(false);
  }, [path]);

  const nav = [
    ["/", t("Home", "الرئيسية")],
    ["/ready-dresses", t("Ready Dresses", "فساتين جاهزة")],
    ["/design", t("Design Your Dress", "صمّمي ثوبكِ")],
    ["/our-story", t("Our Story", "حكايتنا")],
  ];

  function switchLanguage() {
    const next = lang === "en" ? "ar" : "en";
    setLang(next);
    localStorage.setItem("tiraz-language", next);
  }

  return (
    <LanguageContext.Provider value={{ lang, t }}>
      <div
        className="garzeh-shell"
        dir={lang === "ar" ? "rtl" : "ltr"}
      >
        <header className="tiraz-header">
          <div className="container header-inner">
            <Brand />

            <nav
              className="desktop-nav"
              aria-label={t("Main navigation", "التنقل الرئيسي")}
            >
              {nav.map(([url, label]) => (
                <Link
                  key={url}
                  to={url}
                  className={path === url ? "active" : ""}
                >
                  {label}
                </Link>
              ))}
            </nav>

            <div className="header-actions">
              <Button
                variant="ghost"
                className="language-button"
                onClick={switchLanguage}
                aria-label={t("Switch to Arabic", "Switch to English")}
              >
                {t("العربية", "EN")}
                <Globe size={13} />
              </Button>

              <Button
                asChild
                variant="atelier"
                className="header-cta"
              >
                <Link to="/design">
                  {t("Design Your Dress", "صمّمي ثوبكِ")}
                  <ArrowUpRight />
                </Link>
              </Button>

              <Button
                variant="ghost"
                size="icon"
                className="mobile-menu-button"
                aria-label={t("Open menu", "افتح القائمة")}
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </Button>
            </div>
          </div>

          {menu && (
            <nav className="mobile-nav">
              {nav.map(([url, label]) => (
                <Link key={url} to={url}>
                  {label}
                </Link>
              ))}
            </nav>
          )}
        </header>

        <div className="garzeh-page">
          <FloatingTriangles />

          <main key={path} className="reveal garzeh-main">
            {children}
          </main>
        </div>

        <footer className="footer">
          <div className="container">
            <div className="footer-grid">
              <div className="footer-brand">
                <Brand />

                <p>
                  {t(
                    "A modern expression of Palestinian heritage. Thoughtfully crafted, beautifully yours.",
                    "تعبير معاصر عن التراث الفلسطيني. مصنوعة بعناية، ومن أجلكِ."
                  )}
                </p>
              </div>

              <div>
                <h4>
                  {t("Explore Garzeh", "اكتشفي غرزة")}
                </h4>

                <div className="footer-links">
                  {nav.slice(1).map(([url, label]) => (
                    <Link key={url} to={url}>
                      {label}
                    </Link>
                  ))}

          
                </div>
              </div>

              <div>
                <h4>
                  {t("The Atelier", "الأتيليه")}
                </h4>

                <div className="footer-links">
                  <span className="flex items-center gap-2">
                    <MapPin size={13} />

                    {t(
                      "Palestinian heritage. Worldwide inspiration.",
                      "تراث فلسطيني وإلهام بلا حدود."
                    )}
                  </span>

                  <span>
                    {t(
                      "Atelier address & contact to be announced",
                      "سيتم الإعلان عن العنوان ومعلومات التواصل"
                    )}
                  </span>

                  <Link to="/design">
                    {t(
                      "Plan your atelier visit",
                      "خططي لزيارتك للأتيليه"
                    )}
                    <ArrowUpRight size={12} />
                  </Link>
                </div>
              </div>
            </div>

            <div className="footer-bottom">
              <span>
                © 2026 Garzeh.{" "}
                {t(
                  "All rights reserved.",
                  "جميع الحقوق محفوظة."
                )}
              </span>

              <span>
                {t(
                  "Rooted in heritage. Made with meaning.",
                  "جذور في التراث. وصناعة تحمل معنى."
                )}
              </span>
            </div>
          </div>
        </footer>
      </div>
    </LanguageContext.Provider>
  );
}