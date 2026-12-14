import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateDressImage } from "@/lib/tiraz/ai-image.functions";

const messages = {
  credits: ["AI photos are paused right now. Please try again later.", "صور الذكاء الاصطناعي متوقفة حالياً. حاولي لاحقاً."],
  busy: ["Many photos are being made right now. Please wait a minute and try again.", "في طلبات كثيرة الآن. انتظري دقيقة وحاولي مجدداً."],
  failed: ["We couldn't create the photo. Please try again.", "ما قدرنا ننشئ الصورة. حاولي مرة ثانية."],
};

export function AiPhoto({ design, view, ready, t }) {
  const generate = useServerFn(generateDressImage);
  const [state, setState] = useState({ loading: false, image: "", error: "" });
  async function run() {
    if (!ready()) return;
    setState({ loading: true, image: "", error: "" });
    try {
      const res = await generate({ data: { design, view } });
      if (res.image) setState({ loading: false, image: res.image, error: "" });
      else setState({ loading: false, image: "", error: t(...(messages[res.error] || messages.failed)) });
    } catch {
      setState({ loading: false, image: "", error: t(...messages.failed) });
    }
  }
  const viewName = { front: t("front", "الأمام"), side: t("side", "الجانب"), back: t("back", "الخلف") }[view];
  return (
    <section className="ai-photo" aria-live="polite">
      <h3>{t("See it as a real photo", "شوفي تصميمكِ كصورة حقيقية")}</h3>
      <p className="muted text-sm">
        {t(
          `AI creates a realistic photo of your exact design from the ${viewName}. Turn the preview to choose another side.`,
          `الذكاء الاصطناعي بينشئ صورة واقعية لتصميمكِ من ${viewName}. دوّري المعاينة لتختاري جهة ثانية.`,
        )}
      </p>
      <Button variant="atelier" onClick={run} disabled={state.loading}>
        {state.loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
        {state.loading
          ? t("Creating your photo… (up to a minute)", "جاري إنشاء الصورة… (حتى دقيقة)")
          : t("Create realistic photo", "أنشئي صورة واقعية")}
      </Button>
      {state.error && <p role="alert" className="confirmation">{state.error}</p>}
      {state.image && (
        <figure>
          <img src={state.image} alt={t("AI photo of your dress design", "صورة ذكاء اصطناعي لتصميم ثوبكِ")} />
          <figcaption className="muted text-xs">
            {t("AI illustration · final dress is refined with your atelier", "صورة توضيحية بالذكاء الاصطناعي · يُستكمل الثوب في الأتيليه")}
          </figcaption>
          <Button asChild variant="ghost" size="sm">
            <a href={state.image} download={`garzeh-${view}.jpg`}>
              <Download /> {t("Download photo", "تنزيل الصورة")}
            </a>
          </Button>
        </figure>
      )}
    </section>
  );
}
