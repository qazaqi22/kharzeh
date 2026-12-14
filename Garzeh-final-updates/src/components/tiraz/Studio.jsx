import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowLeft, Check, Save, Download } from "lucide-react";
import { SilhouetteIcon } from "./SilhouetteIcon";
import { Button } from "@/components/ui/button";
import { useLanguage } from "./Shell";
import { Motif } from "./DressPreview";
import { PreviewStage } from "./PreviewStage";
import { AiPhoto } from "./AiPhoto";
import { viewForAngle } from "@/lib/tiraz/rotation";
import { ShapeDetails, AccessoryDetails } from "./DressDetails";
import { toPng } from "html-to-image";
import {
  initialDesign,
  designSteps,
  silhouettes,
  fabrics,
  colors,
  dressColors,
  isCustomColor,
  resolveDressColor,
  patterns,
  measurements,
  validateMeasurements,
  saveDesign,
  loadDesign,
} from "@/lib/tiraz/design";

import "@/styles/pages/design.css";
const arabic = {
  Silhouette: "القصة",
  Fabric: "القماش",
  Color: "اللون",
  Embroidery: "التطريز",
  Measurements: "المقاسات",
  "A-line": "قصة A",
  Princess: "أميرة",
  "Straight dress": "مستقيم",
  "Wide traditional dress": "تقليدي واسع",
  "Modern embroidered dress": "عصري مطرز",
  Silk: "حرير",
  Satin: "ساتان",
  Chiffon: "شيفون",
  Velvet: "مخمل",
  Linen: "كتان",
  Cotton: "قطن",
  ivory: "عاجي",
  burgundy: "عنابي",
  olive: "زيتوني",
  black: "أسود",
  rose: "وردي",
  gold: "ذهبي",
  white: "أبيض",
beige: "بيج",
gray: "رمادي",
"light-pink": "وردي فاتح",
red: "أحمر",
terracotta: "طوبي",
"light-green": "أخضر فاتح",
emerald: "زمردي",
"sky-blue": "سماوي",
navy: "كحلي",
orange: "برتقالي",
brown: "بني",
lilac: "ليلكي",
purple: "بنفسجي",
  Cypress: "السرو",
  "Eight-point star": "النجمة الثمانية",
  Diamonds: "المعينات",
  Roses: "الورد",
Birds: "الطيور",
"Palm trees": "النخيل",
"Wheat ears": "سنابل القمح",
Comb: "المشط",
Crescent: "الهلال",
  "Chest & cuffs": "الصدر والأساور",
  "Hem & sleeves": "الحاشية والأكمام",
  "All over": "كامل الثوب",
  "Vertical panels": "تطريز طولي",
  Height: "الطول",
  "Shoulder width": "عرض الكتفين",
  Bust: "الصدر",
  Waist: "الخصر",
  Hip: "الأرداف",
  "Sleeve length": "طول الكم",
  "Dress length": "طول الثوب",
};
const guidance = {
  Height: [
    "Stand barefoot and measure from head to floor.",
    "قفي دون حذاء وقيسي من الرأس إلى الأرض.",
  ],
  "Shoulder width": [
    "Measure across your back from shoulder to shoulder.",
    "قيسي عبر الظهر بين الكتفين.",
  ],
  Bust: ["Measure around the fullest part of your chest.", "قيسي محيط أكثر جزء ممتلئ من الصدر."],
  Waist: [
    "Measure around your natural waist without pulling tight.",
    "قيسي محيط الخصر الطبيعي دون شد الشريط.",
  ],
  Hip: ["Measure around the fullest part of your hips.", "قيسي محيط أكثر جزء ممتلئ من الأرداف."],
  "Sleeve length": [
    "Measure from shoulder to wrist with a relaxed arm.",
    "قيسي من الكتف إلى المعصم والذراع مرتخية.",
  ],
  "Dress length": [
    "Measure from shoulder down to your desired hem.",
    "قيسي من الكتف إلى الحاشية المرغوبة.",
  ],
};
export function StudioPage({ inspired }) {
  const { t } = useLanguage();
  const isArabic = t("en", "ar") === "ar";
  const label = (v) => t(v, arabic[v] || v);
  const [design, setDesign] = useState({ ...initialDesign, measurements: {} });
  const [step, setStep] = useState(0);
  const [angle, setAngle] = useState(0);
  const [message, setMessage] = useState("");
const [hasSavedDesign, setHasSavedDesign] = useState(false);
  const [error, setError] = useState("");
  const headingRef = useRef(null);
  const errorRef = useRef(null);
  const [focusedMeasurement, setFocusedMeasurement] = useState("Height");
  useEffect(() => {
    let active = true;
  
    async function initializeDesign() {
      const saved = loadDesign(localStorage);
       setHasSavedDesign(Boolean(saved));
      if (inspired) {
        try {
          const response = await fetch(
            "http://localhost:5000/api/products"
          );
  
          if (!response.ok) {
            throw new Error("Failed to fetch products");
          }
  
          const products = await response.json();
  
          const p = products.find(
            (p) => p.id === inspired
          );
  
          if (!active) return;
  
          if (p) {
            setDesign({
              ...initialDesign,
              color: p.color,
              fabric: p.fabric,
              measurements: {},
            });
            return;
          }
        } catch (err) {
          console.error(err);
        }
      }
  
      if (active) {
        const saved = loadDesign(localStorage);
  
        if (saved) setDesign(saved);
      }
    }
  
    initializeDesign();
  
    return () => {
      active = false;
    };
  }, [inspired]);
  const update = (key, value) => {
    setDesign((d) => ({ ...d, [key]: value }));
    setMessage("");
    setError("");
  };
  const steps = designSteps.map(label);
  function scrollTo(target) {
    requestAnimationFrame(() => {
      target.current?.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    });
  }
  function navigate(next) {
    setStep(Math.max(0, Math.min(steps.length - 1, next)));
    setError("");
    setMessage("");
    scrollTo(headingRef);
  }
  function readyToSave() {
    if (!validateMeasurements(design.measurements)) {
      setStep(4);
      setError(
        t(
          "Please enter all seven measurements in centimeters (greater than 0, up to 250).",
          "أدخلي المقاسات السبعة بالسنتيمتر (أكبر من صفر وحتى ٢٥٠).",
        ),
      );
      scrollTo(errorRef);
      return false;
    }
    setError("");
    return true;
  }
  function save() {
    if (!readyToSave()) return;
    try {
      saveDesign(localStorage, design);
      setHasSavedDesign(true);
      setMessage(
        t(
          "Your design is saved on this device. Come back anytime to refine it, or download a copy for your atelier visit.",
          "تم حفظ تصميمكِ على هذا الجهاز. يمكنكِ العودة لتعديله أو تنزيل نسخة لزيارة الأتيليه.",
        ),
      );
    } catch {
      setError(
        t(
          "This browser could not save your design. Please download a copy instead.",
          "لم يتمكن المتصفح من حفظ التصميم. نزلي نسخة بدلاً من ذلك.",
        ),
      );
    }
  }
  function continueSavedDesign() {
    const saved = loadDesign(localStorage);
  
    if (saved) {
      setDesign(saved);
      setAngle(0);
      navigate(0);
    }
  }
  
  function startNewDesign() {
    setDesign({ ...initialDesign, measurements: {} });
    setAngle(0);
    navigate(0);
  }
  async function download() {
    if (!readyToSave()) return;
  
    setMessage("");
  
    try {
      const preview3D = document.getElementById("dress-preview-3d");
      const preview2D = document.getElementById("dress-preview-2d");
  
      const preview = preview3D || preview2D;
  
      if (!preview) {
        throw new Error("Preview not found");
      }
  
      const dataUrl = await toPng(preview, {
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        filter: (node) =>
          !node.classList?.contains("preview-3d-hint"),
      });
  
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "my-garzeh-design.png";
      a.click();
  
      setMessage(
        t(
          "Your design image has been downloaded.",
          "تم تنزيل صورة تصميمكِ بنجاح."
        )
      );
  
    } catch (err) {
      console.error(err);
  
      setError(
        t(
          "Failed to download the design image.",
          "تعذر تنزيل صورة التصميم."
        )
      );
    }
  }
  return (
    <>
      <div className="page-intro">
        <p className="eyebrow">{t("The Garzeh design studio", "استوديو تصميم غرزة")}</p>
        <h1>{t("A dress as unique as you.", "ثوب فريد مثلكِ.")}</h1>
        <p>
          {t(
            "Choose your silhouette, find your colors, and weave your own story.",
            "اختاري قصتكِ وألوانكِ وانسجي حكايتكِ الخاصة.",
          )}
        </p>
      </div>
      <div className="container review-actions">
  {hasSavedDesign && (
    <Button variant="atelier" onClick={continueSavedDesign}>
      {t("Continue Saved Design", "متابعة التصميم المحفوظ")}
    </Button>
  )}

  <Button variant="ghost" onClick={startNewDesign}>
    {t("Start New Design", "بدء تصميم جديد")}
  </Button>
</div>
      <div className="container studio-layout">
        <div className="studio-preview">
          <span className="preview-label">{t("YOUR LIVE DESIGN", "تصميمكِ المباشر")}</span>
          <PreviewStage design={design} angle={angle} setAngle={setAngle} t={t} />
          <p className="preview-caption">
            {label(design.silhouette)} · {label(design.fabric)} · {label(design.color)}
            <br />
            {t(
              "Illustrative preview · refined with your atelier",
              "تصور توضيحي · يُستكمل في الأتيليه",
            )}
          </p>
        </div>
        <div className="studio-panel">
          <nav className="step-nav" aria-label={t("Design steps", "خطوات التصميم")}>
            {steps.map((name, i) => (
              <Button
                key={name}
                variant={step === i ? "default" : "ghost"}
                aria-label={`${i + 1}. ${name}`}
                aria-current={step === i ? "step" : undefined}
                onClick={() => navigate(i)}
              >
                {i < step ? <Check size={14} /> : i + 1}
              </Button>
            ))}
          </nav>
          <h2 ref={headingRef} className="studio-step-heading">
            {String(step + 1).padStart(2, "0")} — {steps[step]}
          </h2>
          <p>
            {
              [
                t("Find the shape that feels like you.", "اختاري القصة التي تشبهكِ."),
                t("Choose the texture of your story.", "اختاري ملمس حكايتكِ."),
                t("Inspired by the land. Chosen by you.", "من ألوان الأرض، باختياركِ."),
                t("A touch of Tatreez, made personal.", "لمسة تطريز خاصة بكِ."),
                t(
                  "Your perfect fit begins here. All measurements in cm.",
                  "المقاس المثالي يبدأ هنا. جميع المقاسات بالسنتيمتر.",
                ),
              ][step]
            }
          </p>
          {step === 0 && (
            <>
              <div className="option-grid">
                {silhouettes.map((s) => (
                  <Button
                    key={s}
                    variant="ghost"
                    className={`option-button ${design.silhouette === s ? "selected" : ""}`}
                    aria-pressed={design.silhouette === s}
                    onClick={() => update("silhouette", s)}
                  >
                    <SilhouetteIcon silhouette={s} className="silhouette-option-icon" />
                    {label(s)}
                    {design.silhouette === s && <Check size={13} />}
                  </Button>
                ))}
              </div>
              <ShapeDetails design={design} update={update} t={t} />
            </>
          )}
          {step === 1 && (
            <div className="option-grid">
              {fabrics.map((f) => (
                <Button
                  key={f}
                  variant="ghost"
                  className={`option-button ${design.fabric === f ? "selected" : ""}`}
                  aria-pressed={design.fabric === f}
                  onClick={() => update("fabric", f)}
                >
                  <span className={`fabric-texture fabric-${f.toLowerCase()}`} />
                  {label(f)}
                  {design.fabric === f && <Check size={13} />}
                </Button>
              ))}
            </div>
          )}
          
{step === 2 && (
  <div className="dress-color-section">
    <div className="dress-color-grid">
      {Object.entries(dressColors).map(([name, hex]) => (
        <div key={name} className="color-option">
          <Button
            variant="ghost"
            className={`color-swatch ${
              design.color === name ? "selected" : ""
            }`}
            style={{ "--swatch-color": hex }}
            aria-label={label(name)}
            aria-pressed={design.color === name}
            onClick={() => update("color", name)}
          />
          <span>{label(name)}</span>
        </div>
      ))}
    </div>

    <details className="custom-color-details">
      <summary>
        {t(
          "Have another color in mind?",
          "لون آخر في بالكِ؟"
        )}
      </summary>

      <label className="custom-color-picker">
        <input
          type="color"
          value={resolveDressColor(design.color)}
          onChange={(e) =>
            update("color", e.target.value)
          }
        />
        <span>
          {t("Custom color", "لون مخصص")}
        </span>
        <small>
          {resolveDressColor(design.color).toUpperCase()}
        </small>
      </label>

      <p className="custom-color-note">
        {t(
          "Custom color availability must be confirmed by the designer before production.",
          "يخضع توفر اللون المخصص لتأكيد المصممة قبل التنفيذ."
        )}
      </p>
    </details>
  </div>
)}

          {step === 3 && (
            <div className="studio-fields">
              <label>{t("Tatreez motif", "زخرفة التطريز")}</label>
              <div className="pattern-options">
                {patterns.map((p) => (
                  <Button
                    key={p}
                    variant="ghost"
                    className={`option-button pattern-option ${design.pattern === p ? "selected" : ""}`}
                    aria-pressed={design.pattern === p}
                    onClick={() => update("pattern", p)}
                  >
                    <Motif pattern={p} />
                    {label(p)}
                  </Button>
                ))}
              </div>
              <label>
                {t("Embroidery placement", "مكان التطريز")}
                <select
                  aria-label={t("Embroidery placement", "مكان التطريز")}
                  value={design.placement}
                  onChange={(e) => update("placement", e.target.value)}
                >
                  {["Chest & cuffs", "Hem & sleeves", "Vertical panels", "All over"].map((p) => (
                    <option key={p} value={p}>
                      {label(p)}
                    </option>
                  ))}
                </select>
              </label>
              <label>{t("Embroidery color", "لون التطريز")}</label>
             
<div className="dress-color-grid">
  {[
    "black",
    "red",
    "burgundy",
    "gold",
    "navy",
    "olive",
    "orange",
    "purple",
    "rose",
    "ivory",
  ].map((name) => (
    <div key={name} className="color-option">
      <Button
        variant="ghost"
        className={`color-swatch ${
          design.embroideryColor === name ? "selected" : ""
        }`}
        style={{ "--swatch-color": dressColors[name] }}
        aria-label={label(name)}
        aria-pressed={design.embroideryColor === name}
        onClick={() => update("embroideryColor", name)}
      />
      <span>{label(name)}</span>
    </div>
  ))}
</div>

<details className="custom-color-details">
  <summary>
    {t(
      "Have another embroidery color in mind?",
      "لون تطريز آخر في بالكِ؟"
    )}
  </summary>

  <label className="custom-color-picker">
    <input
      type="color"
      value={resolveDressColor(design.embroideryColor)}
      onChange={(e) =>
        update("embroideryColor", e.target.value)
      }
      aria-label={t(
        "Custom embroidery color",
        "لون تطريز مخصص"
      )}
    />

    <span>
      {t("Custom color", "لون مخصص")}
    </span>

    <small>
      {resolveDressColor(design.embroideryColor).toUpperCase()}
    </small>
  </label>

  <p className="custom-color-note">
    {t(
      "Custom thread color is subject to designer confirmation.",
      "يخضع توفر لون خيط التطريز لتأكيد المصممة."
    )}
  </p>
</details>

              <label>
                {t("Embroidery density", "كثافة التطريز")} — {design.density}%
                <input
                  aria-label={t("Embroidery density", "كثافة التطريز")}
                  className="range-row"
                  type="range"
                  min="15"
                  max="100"
                  value={design.density}
                  onChange={(e) => update("density", Number(e.target.value))}
                />
              </label>
              <AccessoryDetails design={design} update={update} t={t} label={label} />
            </div>
          )}
          {step === 4 && (
            <>
              <div className="measurement-grid">
                {measurements.map((m) => (
                  <label key={m}>
                    {label(m)} (cm)
                    <input
                      type="number"
                      inputMode="decimal"
                      min="1"
                      max="250"
                      step="0.5"
                      required
                      aria-label={label(m)}
                      value={design.measurements[m] || ""}
                      onFocus={() => setFocusedMeasurement(m)}
                      onChange={(e) =>
                        update("measurements", { ...design.measurements, [m]: e.target.value })
                      }
                    />
                  </label>
                ))}
              </div>
              <div className="guidance">
                <strong>{label(focusedMeasurement)}: </strong>
                {t(...guidance[focusedMeasurement])}
                <p className="mt-2">
                  {t(
                    "Keep the tape level and comfortable. Your atelier will confirm measurements before making your dress.",
                    "أبقي الشريط مستوياً ومريحاً. يتأكد الأتيليه من المقاسات قبل تنفيذ الثوب.",
                  )}
                </p>
              </div>
              <div className="review-actions">
                <Button variant="atelier" onClick={save}>
                  <Save />
                  {t("Save My Design", "احفظي تصميمي")}
                </Button>
                <Button variant="ghost" onClick={download}>
                  <Download />
                  {t("Download Design", "تنزيل التصميم")}
                </Button>
              </div>
              <AiPhoto design={design} view={viewForAngle(angle)} ready={readyToSave} t={t} />
            </>
          )}
          {error && (
            <p ref={errorRef} role="alert" className="confirmation studio-step-heading">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="confirmation">
              {message}
            </p>
          )}
          <div className="studio-navigation">
            <Button variant="ghost" disabled={step === 0} onClick={() => navigate(step - 1)}>
            {isArabic ? <ArrowRight /> : <ArrowLeft />}
              {t("Back", "السابق")}
            </Button>
            <span className="text-xs muted self-center">{step + 1} / {steps.length}</span>
            {step < steps.length - 1 ? (
              <Button variant="atelier" onClick={() => navigate(step + 1)}>
               {t("Next", "التالي")}
                {isArabic ? <ArrowLeft /> : <ArrowRight />}
              </Button>
            ) : (
              <Button variant="ghost" onClick={() => navigate(0)}>
                {t("Refine Design", "تعديل التصميم")}
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
function ColorOptions({ colors, selected, onSelect, label }) {
  return (
    <div className="color-options">
      {colors.map((c) => (
        <div key={c} className="color-option">
          <Button
            variant="ghost"
            className={`color-swatch swatch-${c} ${selected === c ? "selected" : ""}`}
            aria-label={label(c)}
            aria-pressed={selected === c}
            onClick={() => onSelect(c)}
          />{" "}
          <span>{label(c)}</span>
        </div>
      ))}
    </div>
  );
}
