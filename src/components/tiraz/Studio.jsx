import { API, shop } from "@/lib/shop";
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
import { downloadDesignPDF } from "@/lib/tiraz/design-pdf";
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
const measurementLimits = {
  Height: [120, 220],
  "Shoulder width": [25, 65],
  Bust: [50, 180],
  Waist: [40, 180],
  Hip: [50, 200],
  "Sleeve length": [10, 90],
  "Dress length": [40, 200],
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
  const [lighting, setLighting] = useState("studio");
  const [paletteTarget, setPaletteTarget] = useState("color");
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
            `${API}/products`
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
  function getMeasurementError(m) {
    const raw = design.measurements[m];
  
    if (raw === "" || raw == null) {
      return t(
        "Please enter this measurement.",
        "يرجى إدخال هذا المقاس."
      );
    }
  
    const value = Number(raw);
    const [min, max] = measurementLimits[m];
  
    if (!Number.isFinite(value) || value < min || value > max) {
      return t(
        `Please enter a measurement between ${min} and ${max} cm.`,
        `يرجى إدخال مقاس بين ${min} و${max} سم.`
      );
    }
  
    if (
      m === "Dress length" &&
      value > Number(design.measurements.Height)
    ) {
      return t(
        "Dress length must not exceed body height.",
        "طول الثوب يجب ألا يتجاوز طول الجسم."
      );
    }
  
    return "";
  }
  function readyToSave() {
    if (
      !validateMeasurements(design.measurements) ||
      measurements.some((m) => getMeasurementError(m))
    ) {
      setStep(4);
  
      setError(
        t(
          "Please correct the invalid measurements before continuing.",
          "يرجى تصحيح المقاسات غير الصالحة قبل المتابعة."
        )
      );
  
      scrollTo(errorRef);
      return false;
    }
  
    setError("");
    return true;
  }
  async function save() {
    if (!readyToSave()) return;
    try {
      saveDesign(localStorage, design);
      setHasSavedDesign(true);
      try { await shop("/designs","POST",{design}); } catch(e) { setError(t("Saved locally only: ","تم الحفظ محلياً فقط: ")+e.message); }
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
  async function downloadPDF() {
    if (!readyToSave()) return;
  
    setMessage("");
  
    try {
      const preview3D = document.getElementById("dress-preview-3d");
      const preview2D = document.getElementById("dress-preview-2d");
  
      const preview = preview3D || preview2D;
  
      if (!preview) {
        throw new Error("Preview not found");
      }
  
      const previewImage = await toPng(preview, {
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        filter: (node) =>
          !node.classList?.contains("preview-3d-hint"),
      });
  
      const aiImage =
        document.querySelector(".ai-photo figure img")?.src || "";
  
      await downloadDesignPDF({
        design,
        previewImage,
        aiImage,
        isArabic,
        label,
      });
  
      setMessage(
        t(
          "Your design PDF has been downloaded.",
          "تم تنزيل بطاقة التصميم بنجاح."
        )
      );
  
    } catch (err) {
      console.error(err);
  
      setError(
        t(
          "Failed to download the design PDF.",
          "تعذر تنزيل بطاقة التصميم."
        )
      );
    }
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
    <div className="atelier-studio">
      <div className="page-intro">
        <p className="eyebrow">{t("The Aryam design studio", "استوديو تصميم أريام")}</p>
        <h1>{t("A dress as unique as you.", "ثوب فريد مثلكِ.")}</h1>
        <p>
          {t(
            "Choose your silhouette, find your colors, and weave your own story.",
            "اختاري قصتكِ وألوانكِ وانسجي حكايتكِ الخاصة.",
          )}
        </p>
      </div>
      <div className="container final-estimate"><span>{t('Illustrative estimate, not a confirmed price','تقدير مبدئي غير ملزم للسعر')}</span> <strong>${(120+({Silk:70,Velvet:50,Satin:35,Chiffon:25,Linen:20,Cotton:0}[design.fabric]||0)+Math.round((Number(design.density)||0)*0.8)+(design.placement==='All over'?60:20)).toFixed(2)}</strong></div>
      <div className="container studio-draft-actions">
  <Button variant="atelier" onClick={async()=>{try{const rows=await shop('/designs');if(!rows.length){setMessage(t('No saved account designs','لا توجد تصاميم محفوظة في الحساب'));return;}const d=rows[0].design;setDesign(typeof d==='string'?JSON.parse(d):d);setAngle(0);navigate(0);setMessage(t('Latest account design loaded','تم تحميل آخر تصميم من الحساب'));}catch(e){setError(e.message)}}}>{t('Load latest account design','تحميل آخر تصميم من الحساب')}</Button>
  {hasSavedDesign && (
    <Button variant="atelier" onClick={continueSavedDesign}>
      {t("Continue Saved Design", "متابعة التصميم المحفوظ")}
    </Button>
  )}

  <Button variant="ghost" onClick={startNewDesign}>
    {t("Start New Design", "بدء تصميم جديد")}
  </Button>
</div>
      <div className="container studio-progress">          <nav className="step-nav" aria-label={t("Design steps", "خطوات التصميم")}>
            {steps.map((name, i) => (
              <Button
                key={name}
                variant={step === i ? "default" : "ghost"}
                aria-label={`${i + 1}. ${name}`}
                aria-current={step === i ? "step" : undefined}
                onClick={() => navigate(i)}
              >
                <span>{i < step ? <Check size={14} /> : String(i + 1).padStart(2, "0")}</span><span>{name}</span>
              </Button>
            ))}
          </nav>
</div>
      <div className="container studio-layout">
        <aside className="studio-atmosphere">
          <p className="studio-kicker">01 / {t("ATMOSPHERE", "أجواء المعاينة")}</p>
          <h3>{t("Set the mood", "اختاري الإضاءة")}</h3>
          {[["studio","Studio light","إضاءة الاستوديو"],["day","Natural light","ضوء طبيعي"],["gold","Golden hour","الساعة الذهبية"],["evening","Evening","إضاءة مسائية"]].map(([id,en,ar]) => <button type="button" key={id} aria-pressed={lighting===id} onClick={()=>setLighting(id)}><i className={`light-dot ${id}`}/>{t(en,ar)}</button>)}
          <p className="studio-kicker">02 / {t("YOUR DESIGN", "تفاصيل تصميمكِ")}</p>
          <dl>{[["Silhouette",design.silhouette],["Fabric",design.fabric],["Embroidery",design.pattern]].map(([key,value])=><div key={key}><dt>{label(key)}</dt><dd>{label(value)}</dd></div>)}</dl>
          <p className="studio-note">{t("Lighting changes the preview backdrop only.","الإضاءة تغيّر خلفية المعاينة فقط.")}</p>
        </aside>
        <div className={`studio-preview mood-${lighting}`}>
          <span className="preview-label">{t("YOUR LIVE DESIGN", "تصميمكِ المباشر")}</span>
          <Button type="button" variant="outline" onClick={()=>{setDesign(d=>({...d,silhouette:"A-line",color:"ivory",fabric:"Satin",pattern:"Eight-point star",placement:"Vertical panels",density:80,embroideryColor:"burgundy",shoulder:"Square neck",sleeve:"Bell sleeves",hasShawl:true,shawlLength:"Long shawl",shawlFabric:"Chiffon",shawlTrim:"Tatreez edge",shawlColor:"match-dress"}));setAngle(0)}}>{t("Apply ivory & burgundy look","تطبيق تصميم عاجي وعنابي")}</Button>
          <PreviewStage design={design} angle={angle} setAngle={setAngle} t={t} />
          <p className="preview-caption">
            {label(design.silhouette)} · {label(design.fabric)} · {label(design.color)}
            <br />
            {t(
              "Illustrative preview · refined with your atelier",
              "تصور توضيحي · يُستكمل في الأتيليه",
            )}
          </p>
          <div className="studio-preview-swatches">
            <span>{t("Your palette", "ألوان تصميمكِ")}</span>
            <button type="button" onClick={() => navigate(1)}><i className={`fabric-texture fabric-${design.fabric.toLowerCase()}`} />{label(design.fabric)}</button>
            <button type="button" onClick={() => navigate(2)}><i style={{background: resolveDressColor(design.color)}} />{label(design.color)}</button>
            <button type="button" onClick={() => navigate(3)}><i style={{background: resolveDressColor(design.embroideryColor)}} />{t("Tatreez", "التطريز")}</button>
          </div>
          <AiPhoto design={design} view={viewForAngle(angle)} ready={readyToSave} t={t} />
        </div>
        <div className="studio-panel">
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
              <div className="studio-measurements">
              <MeasurementGuide focused={focusedMeasurement} t={t} />
              <div className="measurement-grid">
  {measurements.map((m) => {
    const [min, max] = measurementLimits[m];

    const measurementError =
      design.measurements[m] != null &&
      design.measurements[m] !== ""
        ? getMeasurementError(m)
        : "";

    return (
      <label key={m}>
        {label(m)} (cm)

        <input
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step="0.5"
          required
          aria-label={label(m)}
          aria-invalid={Boolean(measurementError)}
          className={measurementError ? "measurement-invalid" : ""}
          value={design.measurements[m] ?? ""}
          onFocus={() => setFocusedMeasurement(m)}
          onChange={(e) =>
            update("measurements", {
              ...design.measurements,
              [m]: e.target.value,
            })
          }
        />

        {measurementError && (
          <small className="measurement-error" role="alert">
            {measurementError}
          </small>
        )}
      </label>
    );
  })}
</div></div>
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


<Button variant="atelier" onClick={downloadPDF}>
  <Download />
  {t("Download Design PDF", "تنزيل بطاقة التصميم PDF")}
</Button>
              </div>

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
      <section className="container studio-palette">
        <div className="palette-heading"><h3>{t("CHROMA / Your palette", "لوحة ألوان الثوب")}</h3><div role="group" aria-label={t("Color target","نوع اللون")}><button type="button" aria-pressed={paletteTarget==="color"} onClick={()=>setPaletteTarget("color")}>{t("Fabric","القماش")}</button><button type="button" aria-pressed={paletteTarget==="embroideryColor"} onClick={()=>setPaletteTarget("embroideryColor")}>{t("Thread","الخيوط")}</button></div></div>
        <div className="studio-color-strip">{Object.entries(dressColors).map(([name,hex])=><button type="button" key={name} aria-pressed={design[paletteTarget]===name} onClick={()=>update(paletteTarget,name)}><i style={{background:hex}}/><span>{label(name)}</span></button>)}</div>
      </section>
      <div className="container studio-command"><Button variant="atelier" onClick={save}><Save/>{t("Save design","حفظ التصميم")}</Button><Button variant="ghost" onClick={download}><Download/>{t("Download preview","تنزيل المعاينة")}</Button><Button variant="ghost" onClick={downloadPDF}>{t("Design PDF","بطاقة التصميم")}</Button><Button variant="ghost" onClick={startNewDesign}>{t("Reset","إعادة التعيين")}</Button></div>
    </div>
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

function MeasurementGuide({ focused, t }) {
  const marks = { Height:[20,20,20,280], "Shoulder width":[68,70,132,70], Bust:[72,98,128,98], Waist:[78,127,122,127], Hip:[66,155,134,155], "Sleeve length":[137,75,165,164], "Dress length":[145,70,145,250] };
  const line = marks[focused] || marks.Height;
  return <figure className="measurement-figure"><svg viewBox="0 0 200 300" role="img" aria-label={t("Illustrative measurement guide", "رسم توضيحي للمقاسات")}>
    <circle cx="100" cy="37" r="18" fill="#b7a79b"/><path d="M90 53 L90 62 69 70 53 105 35 160 47 166 70 119 77 130 64 160 78 211 83 280 96 280 100 210 104 280 117 280 122 211 136 160 123 130 130 119 153 166 165 160 147 105 131 70 110 62 110 53Z" fill="#b7a79b"/><path d="M69 70 Q100 88 131 70 L123 130 136 160 128 215 72 215 64 160 77 130Z" fill="#eee4d9" stroke="#c9b8a6"/><line x1={line[0]} y1={line[1]} x2={line[2]} y2={line[3]} stroke="#7b2438" strokeWidth="3" strokeDasharray="5 3"/><circle cx={line[0]} cy={line[1]} r="3" fill="#7b2438"/><circle cx={line[2]} cy={line[3]} r="3" fill="#7b2438"/>
  </svg><figcaption>{t("Select a field to see its guide", "اختاري حقلًا لعرض طريقة القياس")}</figcaption></figure>;
}
