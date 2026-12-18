import {Sun,Moon} from "lucide-react";
import "@/styles/pages/regions-theme.css";
import {NavBell} from './FinalExtras';
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
  useRouterState,
} from "@tanstack/react-router";

import {
  Menu,
  X,
  ArrowUpRight,
  MapPin,
  Instagram,
  Globe,
  ChevronDown,
  PenTool,
} from "lucide-react";

import { API } from "@/lib/shop";
import { Motif } from "./DressPreview";

import "@/styles/pages/aryam-navbar.css";

const LanguageContext = createContext(null);

const instagramUrl = "https://www.instagram.com/aryam_dress/";

export function useLanguage() {
  return useContext(LanguageContext);
}

/* =========================
   ARYAM LOGO
========================= */

export function Brand() {
  return (
    <Link
      to="/"
      className="aryam-logo"
      aria-label="Aryam Home"
    >
      <span className="aryam-logo-motif">
        <Motif pattern="Eight-point star" />
      </span>

      <span className="aryam-logo-text" lang="ar">
        أريام
      </span>
    </Link>
  );
}

/* =========================
   BACKGROUND DECORATIONS
========================= */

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

/* =========================
   MAIN SHELL
========================= */

export function Shell({ children }) {
  const [dark,setDark]=useState(false);
  useEffect(()=>{setDark(localStorage.getItem('aryam-theme')==='dark')},[]);
  useEffect(()=>{document.documentElement.classList.toggle('dark',dark)},[dark]);
  const toggleTheme=()=>{const next=!dark;setDark(next);localStorage.setItem('aryam-theme',next?'dark':'light')};
  const [lang, setLang] = useState("ar");
  const [menu, setMenu] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const headerRef = useRef(null);
  const collectionButtonRef = useRef(null);

  const path = useRouterState({
    select: (s) => s.location.pathname,
  });

  const isHome = path === "/";

  const t = (en, ar) => (lang === "ar" ? ar : en);

  /* Language */

  useEffect(() => {
    const saved = localStorage.getItem("tiraz-language");

    if (saved === "ar" || saved === "en") {
      setLang(saved);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;

    document.documentElement.dir =
      lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  function switchLanguage() {
    const next = lang === "en" ? "ar" : "en";

    setLang(next);
    localStorage.setItem("tiraz-language", next);

    closeMenus();
  }

  /* Scroll effect */

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 40);
    }

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  /* Close menus */

  function closeMenus() {
    setMenu(false);
    setDropdown(false);
  }

  useEffect(() => {
    closeMenus();
  }, [path]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        closeMenus();
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        if (dropdown) {
          collectionButtonRef.current?.focus();
        }

        closeMenus();
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [dropdown]);

  /* Categories */

  const [categories, setCategories] = useState([]);
  useEffect(() => {
    fetch(`${API}/shop/categories`, {cache:"no-store"})
      .then(r => { if (!r.ok) throw Error("Categories unavailable"); return r.json(); })
      .then(rows => setCategories(Array.isArray(rows) ? rows : []))
      .catch(console.error);
  }, [path, dropdown]);

  const footerNav = [
    ["/ready-dresses", t("Collection", "المجموعة")],
    ["/design", t("Design Your Dress", "صمّمي ثوبكِ")],
  ];

  return (
    <LanguageContext.Provider value={{ lang, t }}>
      <div
        className={`garzeh-shell ${
          isHome ? "aryam-home-shell" : "aryam-inner-shell"
        }`}
        dir={lang === "ar" ? "rtl" : "ltr"}
      >

        {/* NAVBAR */}

        <header
          ref={headerRef}
          className={`aryam-navbar ${
            scrolled || !isHome || menu
              ? "aryam-navbar-scrolled"
              : ""
          }`}
        >
          <div className="aryam-navbar-inner">

            {/* LOGO */}

            <Brand />

            {/* DESKTOP NAVIGATION */}

            <nav
              className="aryam-navigation"
              aria-label={t(
                "Main navigation",
                "التنقل الرئيسي"
              )}
            >
              <Link
                to="/"
                className={`aryam-nav-link ${
                  path === "/" ? "is-active" : ""
                }`}
                onClick={closeMenus}
              >
                {t("Home", "الرئيسية")}
              </Link>

              {/* COLLECTION DROPDOWN */}

              <div className="aryam-dropdown">

                <button
                  ref={collectionButtonRef}
                  type="button"
                  className={`aryam-nav-link ${
                    path === "/ready-dresses"
                      ? "is-active"
                      : ""
                  }`}
                  aria-expanded={dropdown}
                  aria-controls="aryam-categories"
                  onClick={() => setDropdown(!dropdown)}
                >
                  {t("Collection", "المجموعة")}

                  <ChevronDown
                    size={16}
                    className={
                      dropdown ? "aryam-chevron-open" : ""
                    }
                  />
                </button>

                {dropdown && (
                  <div
                    className="aryam-dropdown-list"
                    id="aryam-categories"
                  >
                    <Link
                      to="/ready-dresses" search={{category: ""}}
                      className="aryam-dropdown-all"
                      onClick={closeMenus}
                    >
                      {t("View All", "عرض الكل")}
                    </Link>

                    {categories.map((category) => (
                      <Link
                        key={category.name}
                        to="/ready-dresses"
                        search={{ category: category.name }}
                        onClick={closeMenus}
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                )}

              </div>

              

              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="aryam-nav-link"
                onClick={closeMenus}
              >
                {t("Contact Us", "تواصلي معنا")}
              </a>

            </nav>

            {/* NAVBAR ACTIONS */}

            <div className="aryam-navbar-actions">
              <Link to="/account" className="aryam-shop-link" onClick={closeMenus}>{t("Account", "حسابي")}</Link>
              <Link to="/favorites" onClick={closeMenus}>{t("Favorites", "المفضلة")}</Link><NavBell t={t}/><button type="button" className="ary-theme-toggle" onClick={toggleTheme} aria-label={t("Toggle color theme","تبديل الوضع الليلي والنهاري")} aria-pressed={dark}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button><Link to="/cart" className="aryam-shop-link" onClick={closeMenus}>{t("Cart", "السلة")}</Link>

              <Link
                to="/design"
                className="aryam-design-btn"
                onClick={closeMenus}
              >
                <PenTool size={17} />

                {t("Design Your Dress", "صمّمي ثوبكِ")}
              </Link>

              <button
                type="button"
                className="aryam-language-btn"
                onClick={switchLanguage}
                aria-label={t(
                  "Switch to Arabic",
                  "التبديل إلى الإنجليزية"
                )}
              >
                <Globe size={19} />

                {t("عربي", "EN")}
              </button>

              {/* MOBILE BUTTON */}

              <button
                type="button"
                className="aryam-menu-btn"
                aria-label={t(
                  "Toggle menu",
                  "فتح وإغلاق القائمة"
                )}
                aria-expanded={menu}
                aria-controls="aryam-mobile-navigation"
                onClick={() => {
                  setMenu(!menu);
                  setDropdown(false);
                }}
              >
                {menu ? <X size={25} /> : <Menu size={25} />}
              </button>

            </div>
          </div>

          {/* MOBILE NAVIGATION */}

          {menu && (
            <nav
              className="aryam-mobile-nav"
              id="aryam-mobile-navigation"
              aria-label={t(
                "Mobile navigation",
                "قائمة الهاتف"
              )}
            >
              <Link to="/" onClick={closeMenus}>
                {t("Home", "الرئيسية")}
              </Link>

              <button
                type="button"
                onClick={() => setDropdown(!dropdown)}
                aria-expanded={dropdown}
              >
                {t("Collection", "المجموعة")}

                <ChevronDown
                  size={17}
                  className={
                    dropdown ? "aryam-chevron-open" : ""
                  }
                />
              </button>

              {dropdown && (
                <div className="aryam-mobile-categories">

                  <Link
                    to="/ready-dresses" search={{category: ""}}
                    onClick={closeMenus}
                  >
                    {t("View All", "عرض الكل")}
                  </Link>

                  {categories.map((category) => (
                    <Link
                      key={category.name}
                      to="/ready-dresses"
                      search={{ category: category.name }}
                      onClick={closeMenus}
                    >
                      {category.name}
                    </Link>
                  ))}

                </div>
              )}

              <Link to="/account" onClick={closeMenus}>{t("Account", "حسابي")}</Link>
              <Link to="/favorites" onClick={closeMenus}>{t("Favorites", "المفضلة")}</Link><NavBell t={t}/><button type="button" className="ary-theme-toggle" onClick={toggleTheme} aria-label={t("Toggle color theme","تبديل الوضع الليلي والنهاري")} aria-pressed={dark}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button><Link to="/cart" onClick={closeMenus}>{t("Cart", "السلة")}</Link>
              

              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMenus}
              >
                {t("Contact Us", "تواصلي معنا")}
              </a>

              <Link
                to="/design"
                className="aryam-mobile-design"
                onClick={closeMenus}
              >
                <PenTool size={17} />
                {t("Design Your Dress", "صمّمي ثوبكِ")}
              </Link>

            </nav>
          )}
        </header>

        {/* PAGE CONTENT */}

        <div className="garzeh-page">

          {!isHome && <FloatingTriangles />}

          <main key={path} className="reveal garzeh-main">
            {children}
          </main>

        </div>

        {/* FOOTER */}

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
                  {t("Explore Aryam", "اكتشفي أريام")}
                </h4>

                <div className="footer-links">

                  {footerNav.map(([url, label]) => (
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

                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2"
                  >
                    <Instagram size={16} />

                    {t("Instagram", "إنستغرام")}
                  </a>

                  <Link to="/design">
                    {t(
                      "Design your dress",
                      "صمّمي ثوبكِ"
                    )}

                    <ArrowUpRight size={12} />
                  </Link>

                </div>
              </div>

            </div>

            <div className="footer-bottom">

              <span>
                © 2026 Aryam.{" "}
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