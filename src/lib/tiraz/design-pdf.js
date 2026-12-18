
import { jsPDF } from "jspdf";
import { toPng } from "html-to-image";

export async function downloadDesignPDF({
  design,
  previewImage,
  aiImage,
  isArabic,
  label,
}) {
  const t = (en, ar) => (isArabic ? ar : en);

  const card = document.createElement("div");

  Object.assign(card.style, {
    width: "794px",
    minHeight: "1123px",
    padding: "40px",
    boxSizing: "border-box",
    background: "#faf6ef",
    color: "#40332e",
    fontFamily: "Arial, sans-serif",
    direction: isArabic ? "rtl" : "ltr",
    textAlign: isArabic ? "right" : "left",
    position: "fixed",
    left: "0",
    top: "0",
    zIndex: "-99999",
    pointerEvents: "none",
    display: "block",
    visibility: "visible",
    opacity: "0",
    lineHeight: "1.5",
  });

  const escape = (value) =>
    String(value ?? "—").replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char]
    );

  const details = [
    [t("Silhouette", "قصة الثوب"), label(design.silhouette)],
    [t("Fabric", "نوع القماش"), label(design.fabric)],
    [t("Dress color", "لون الثوب"), label(design.color)],
    [t("Embroidery", "زخرفة التطريز"), label(design.pattern)],
    [t("Placement", "مكان التطريز"), label(design.placement)],
    [t("Embroidery color", "لون التطريز"), label(design.embroideryColor)],
    [t("Density", "كثافة التطريز"), `${design.density}%`],
  ];

  const row = ([name, value]) => `
    <tr>
      <td style="padding:7px;border-bottom:1px solid #ded4c7">
        ${escape(name)}
      </td>
      <td style="padding:7px;border-bottom:1px solid #ded4c7;font-weight:bold">
        ${escape(value)}
      </td>
    </tr>
  `;

  card.innerHTML = `
    <div style="text-align:center;border-bottom:2px solid #702b3b;padding-bottom:15px">

      <h1 style="color:#702b3b;font-size:36px;margin:0">
        ${t("ARYAM", "أريام")}
      </h1>

      <h2 style="font-size:22px;margin:10px 0">
        ${t("Design Specification Sheet", "بطاقة تنفيذ التصميم")}
      </h2>

      <p style="font-size:13px;margin:5px 0">
        ${t(
          "A dress as unique as you.",
          "ثوب يشبهكِ، وحكاية تخصّكِ."
        )}
      </p>

    </div>

    <div style="display:flex;gap:20px;margin:18px 0;justify-content:center">

      ${previewImage ? `
        <div style="flex:1;text-align:center">
          <img src="${escape(previewImage)}"
            style="display:block;width:100%;height:250px;object-fit:contain">
          <p style="margin:8px 0">
            ${t("Design preview", "معاينة التصميم")}
          </p>
        </div>
      ` : ""}

      ${aiImage ? `
        <div style="flex:1;text-align:center">
          <img src="${escape(aiImage)}"
            style="display:block;width:100%;height:250px;object-fit:contain">
          <p style="margin:8px 0">
            ${t("AI visualization", "الصورة الواقعية")}
          </p>
        </div>
      ` : ""}

    </div>

    <h2 style="color:#702b3b;font-size:20px;margin:12px 0">
      ${t("Design details", "تفاصيل التصميم")}
    </h2>

    <table style="width:100%;border-collapse:collapse;font-size:14px">
      ${details.map(row).join("")}
    </table>

    <h2 style="color:#702b3b;font-size:20px;margin:18px 0 10px">
      ${t("Measurements (cm)", "المقاسات (سم)")}
    </h2>

    <table style="width:100%;border-collapse:collapse;font-size:14px">
      ${Object.entries(design.measurements || {})
        .map(([name, value]) => row([label(name), value]))
        .join("")}
    </table>

    <div style="margin-top:20px;padding:15px;background:#eaddcc">

      <strong style="color:#702b3b">
        ${t("Production notes", "ملاحظات التنفيذ")}
      </strong>

      <p style="font-size:13px;line-height:1.8;margin:8px 0 0">
        ${t(
          "Measurements, fabric availability and embroidery details must be confirmed by the designer before production. AI images are illustrative.",
          "يجب تأكيد المقاسات وتوفر القماش وتفاصيل التطريز مع المصممة قبل التنفيذ. الصور المولدة بالذكاء الاصطناعي توضيحية."
        )}
      </p>

    </div>
  `;

  document.body.appendChild(card);

  try {
    await document.fonts.ready;

    await Promise.all(
      Array.from(card.querySelectorAll("img")).map((img) =>
        img.decode()
      )
    );

    await new Promise((resolve) =>
      requestAnimationFrame(() =>
        requestAnimationFrame(resolve)
      )
    );

    const image = await toPng(card, {
      pixelRatio: 2,
      backgroundColor: "#faf6ef",
      width: card.offsetWidth,
      height: card.offsetHeight,
      style: {
        position: "relative",
        left: "0",
        top: "0",
        zIndex: "auto",
        transform: "none",
        visibility: "visible",
        opacity: "1",
        margin: "0",
      },
    });

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const properties = pdf.getImageProperties(image);

    const scale = Math.min(
      210 / properties.width,
      297 / properties.height
    );

    const width = properties.width * scale;
    const height = properties.height * scale;

    pdf.addImage(
      image,
      "PNG",
      (210 - width) / 2,
      0,
      width,
      height
    );

    pdf.save(
      isArabic
        ? "بطاقة-تصميم-أريام.pdf"
        : "Aryam-Design-Sheet.pdf"
    );

  } finally {
    card.remove();
  }
}
