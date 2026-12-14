import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  shoulders,
  sleeves,
  shawlStyles,
  shawlLengths,
  shawlTrims,
  ornamentPlacements,
  fabrics,
  colors,
} from "@/lib/tiraz/design";

const translations = {
  "Round neck": "كتف عادي وياقة دائرية",
  "V-neck": "ياقة V",
  "Square neck": "ياقة مربعة",
  "Off shoulder": "أوف شولدر",
  "One shoulder": "كتف واحد",
  Strapless: "بدون حمالات",
  Sleeveless: "بدون أكمام",
  "Short sleeves": "أكمام قصيرة",
  "Elbow sleeves": "أكمام للكوع",
  "Three-quarter sleeves": "أكمام ثلاثة أرباع",
  "Long sleeves": "أكمام طويلة",
  "Bell sleeves": "أكمام واسعة",
  "Puff sleeves": "أكمام منفوشة",
  "Around shoulders": "حول الكتفين",
  "Over one shoulder": "على كتف واحد",
  "Head shawl": "شال للرأس",
  "Short shawl": "شال قصير",
  "Long shawl": "شال طويل",
  "Plain edge": "حافة سادة",
  "Tatreez edge": "حافة مطرزة",
  Fringe: "شراشيب",
  Neckline: "حول الياقة",
  Waist: "الخصر",
  Chest: "الصدر",
  Cuffs: "الأساور",
  Hem: "حاشية الثوب",
};
export function detailLabel(t, value) {
  return t(value, translations[value] || value);
}

function Choice({ title, name, options, design, update, label }) {
  return (
    <label>
      {title}
      <select
        aria-label={title}
        value={design[name]}
        onChange={(e) => update(name, e.target.value)}
      >
        {options.map((value) => (
          <option key={value} value={value}>
            {label(value)}
          </option>
        ))}
      </select>
    </label>
  );
}
function Toggle({ title, name, design, update }) {
  return (
    <Button
      variant={design[name] ? "secondary" : "outline"}
      aria-pressed={design[name]}
      className="detail-toggle"
      onClick={() => update(name, !design[name])}
    >
      {design[name] ? <Check /> : <Plus />}
      {title}
    </Button>
  );
}
export function ShapeDetails({ design, update, t }) {
  const label = (value) => detailLabel(t, value);
  return (
    <fieldset className="dress-detail-fields studio-fields">
      <legend>{t("Shoulders & sleeves", "الكتف والأكمام")}</legend>
      <Choice
        title={t("Shoulder & neckline", "شكل الكتف والياقة")}
        name="shoulder"
        options={shoulders}
        {...{ design, update, label }}
      />
      <Choice
        title={t("Sleeve shape", "شكل الأكمام")}
        name="sleeve"
        options={sleeves}
        {...{ design, update, label }}
      />
    </fieldset>
  );
}
export function AccessoryDetails({ design, update, t, label: fabricLabel }) {
  const label = (value) => detailLabel(t, value);
  return (
    <>
      <fieldset className="dress-detail-fields studio-fields">
        <legend>{t("Shawl", "الشال")}</legend>
        <Toggle title={t("Add a shawl", "إضافة شال")} name="hasShawl" {...{ design, update }} />
        {design.hasShawl && (
          <>
            <Choice
              title={t("Shawl drape", "طريقة لبس الشال")}
              name="shawlStyle"
              options={shawlStyles}
              {...{ design, update, label }}
            />
            <Choice
              title={t("Shawl length", "طول الشال")}
              name="shawlLength"
              options={shawlLengths}
              {...{ design, update, label }}
            />
            <Choice
              title={t("Shawl fabric", "قماش الشال")}
              name="shawlFabric"
              options={fabrics}
              {...{ design, update }}
              label={fabricLabel}
            />
            <Choice
              title={t("Shawl color", "لون الشال")}
              name="shawlColor"
              options={colors}
              {...{ design, update }}
              label={fabricLabel}
            />
            <Choice
              title={t("Shawl edge", "تفاصيل حافة الشال")}
              name="shawlTrim"
              options={shawlTrims}
              {...{ design, update, label }}
            />
          </>
        )}
      </fieldset>
      <fieldset className="dress-detail-fields studio-fields">
        <legend>{t("Jewelled details", "الليرات والخرز")}</legend>
        <div className="detail-toggle-row">
          <Toggle title={t("Gold coins", "ليرات ذهبية")} name="goldCoins" {...{ design, update }} />
          <Toggle title={t("Beads", "خرز")} name="beads" {...{ design, update }} />
        </div>
        {(design.goldCoins || design.beads) && (
          <>
            <Choice
              title={t("Adornment placement", "مكان الزينة")}
              name="ornamentPlacement"
              options={ornamentPlacements}
              {...{ design, update, label }}
            />
            <label>
              {t("Adornment density", "كثافة الزينة")} — {design.ornamentDensity}%
              <input
                className="range-row"
                aria-label={t("Adornment density", "كثافة الزينة")}
                type="range"
                min="15"
                max="100"
                value={design.ornamentDensity}
                onChange={(e) => update("ornamentDensity", Number(e.target.value))}
              />
            </label>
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
    [t("Shawl", "الشال"), design.hasShawl ? t("With shawl", "مع شال") : t("No shawl", "بدون شال")],
    ...(design.hasShawl
      ? [
          [t("Shawl drape", "طريقة لبس الشال"), detail(design.shawlStyle)],
          [t("Shawl length", "طول الشال"), detail(design.shawlLength)],
          [t("Shawl fabric", "قماش الشال"), label(design.shawlFabric)],
          [t("Shawl color", "لون الشال"), label(design.shawlColor)],
          [t("Shawl edge", "تفاصيل حافة الشال"), detail(design.shawlTrim)],
        ]
      : []),
    [t("Gold coins", "ليرات ذهبية"), design.goldCoins ? t("Yes", "نعم") : t("No", "لا")],
    [t("Beads", "خرز"), design.beads ? t("Yes", "نعم") : t("No", "لا")],
    ...(design.goldCoins || design.beads
      ? [
          [t("Adornment placement", "مكان الزينة"), detail(design.ornamentPlacement)],
          [t("Adornment density", "كثافة الزينة"), `${design.ornamentDensity}%`],
        ]
      : []),
  ];
}
