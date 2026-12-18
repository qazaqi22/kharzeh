import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { shoulders, sleeves, shawlLengths, shawlTrims, ornamentPlacements, fabrics, shawlColors } from "@/lib/tiraz/design";

const translations = {
  "soft-white": "أبيض ناعم",
  "match-dress": "نفس لون الثوب",
  "Gold coin edge": "ليرات ذهبية",
  "Round neck": "كتف عادي وياقة دائرية", "V-neck": "ياقة V", "Square neck": "ياقة مربعة",
  "Off shoulder": "أوف شولدر", "One shoulder": "كتف واحد", Strapless: "بدون حمالات",
  Sleeveless: "بدون أكمام", "Short sleeves": "أكمام قصيرة", "Elbow sleeves": "أكمام للكوع",
  "Three-quarter sleeves": "أكمام ثلاثة أرباع", "Long sleeves": "أكمام طويلة",
  "Bell sleeves": "أكمام واسعة", "Puff sleeves": "أكمام منفوشة",
  "Head shawl": "شال للرأس", "Short shawl": "شال قصير", "Long shawl": "شال طويل",
  "Plain edge": "حافة سادة", "Tatreez edge": "حافة مطرزة", Fringe: "شراشيب",
  Neckline: "حول الياقة", Waist: "الخصر", Chest: "الصدر", Cuffs: "الأساور", Hem: "حاشية الثوب",
};
export function detailLabel(t, value) { return t(({ "soft-white": "Soft white", "match-dress": "Match dress color" })[value] || value, translations[value] || value); }
function Choice({ title, name, options, design, update, label }) {
  return (
    <label>{title}
      <select aria-label={title} value={design[name]} onChange={(e) => update(name, e.target.value)}>
        {options.map((value) => <option key={value} value={value}>{label(value)}</option>)}
      </select>
    </label>
  );
}
function ImageChoice({
  title,
  name,
  options,
  design,
  update,
  label,
  images = {},
}) {
  return (
    <div className="image-choice-group">
      <h3 className="image-choice-title">
        {title}
      </h3>

      <div className="image-choice-grid">
        {options.map((value) => (
          <button
            type="button"
            key={value}
            className={`image-choice-card ${
              design[name] === value ? "selected" : ""
            }`}
            aria-pressed={design[name] === value}
            onClick={() => update(name, value)}
          >
            {images[`${name}:${value}`] && (
              <img
                src={images[`${name}:${value}`]}
                alt={label(value)}
              />
            )}

            <span>{label(value)}</span>

            {design[name] === value && (
              <Check className="image-choice-check" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
function Toggle({ title, name, design, update }) {
  return (
    <Button variant={design[name] ? "secondary" : "outline"} aria-pressed={design[name]} className="detail-toggle" onClick={() => update(name, !design[name])}>
      {design[name] ? <Check /> : <Plus />}{title}
    </Button>
  );
}
export function ShapeDetails({
  design,
  update,
  t,
  images,
}) {
  const label = (value) => detailLabel(t, value);

  return (
    <fieldset className="dress-detail-fields studio-fields">
      <legend>
        {t("Shoulders & sleeves", "الكتف والأكمام")}
      </legend>

      <ImageChoice
        title={t("Shoulder & neckline", "شكل الكتف والياقة")}
        name="shoulder"
        options={shoulders}
        {...{ design, update, label, images }}
      />

      <ImageChoice
        title={t("Sleeve shape", "شكل الأكمام")}
        name="sleeve"
        options={sleeves}
        {...{ design, update, label, images }}
      />
    </fieldset>
  );
}
export function AccessoryDetails({ design, update, t, label: fabricLabel }) {
  const label = (value) => detailLabel(t, value);
  return (
    <>
      <fieldset className="dress-detail-fields studio-fields">
        <legend>{t("Head shawl", "شال الرأس")}</legend>
        <Toggle title={t("Add a head shawl", "إضافة شال رأس")} name="hasShawl" {...{ design, update }} />
        {design.hasShawl && (
          <>
            <Choice title={t("Shawl length", "طول الشال")} name="shawlLength" options={shawlLengths} {...{ design, update, label }} />
            <Choice title={t("Shawl fabric", "قماش الشال")} name="shawlFabric" options={fabrics} {...{ design, update }} label={fabricLabel} />
            <Choice title={t("Shawl color", "لون الشال")} name="shawlColor" options={shawlColors} {...{ design, update, label }} />
            <Choice title={t("Shawl edge", "تفاصيل حافة الشال")} name="shawlTrim" options={shawlTrims} {...{ design, update, label }} />
          </>
        )}
      </fieldset>
    </>
  );
}
export function detailSummary(design, t, label) {
  const detail = (value) => detailLabel(t, value);
  return [
    [t("Shoulder & neckline", "شكل الكتف والياقة"), detail(design.shoulder)],
    [t("Sleeve shape", "شكل الأكمام"), detail(design.sleeve)],
    [t("Head shawl", "شال الرأس"), design.hasShawl ? t("With shawl", "مع شال") : t("No shawl", "بدون شال")],
    ...(design.hasShawl ? [
      [t("Shawl length", "طول الشال"), detail(design.shawlLength)],
      [t("Shawl fabric", "قماش الشال"), label(design.shawlFabric)],
      [t("Shawl color", "لون الشال"), detail(design.shawlColor)],
      [t("Shawl edge", "تفاصيل حافة الشال"), detail(design.shawlTrim)],
    ] : []),
  
  ];
}
