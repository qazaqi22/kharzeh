import { useRef, useState } from "react";
import { Box, Layers, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DressPreview } from "./DressPreview";
import { DressPreview3D } from "./DressPreview3D";
import { viewForAngle } from "@/lib/tiraz/rotation";

// Interactive 3D dress studio stage with optional 2D flat pattern view.
export function PreviewStage({ design, angle, setAngle, t }) {
  const drag = useRef(null);
  const [mode, setMode] = useState("3d");
  const [autoRotate, setAutoRotate] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const view = viewForAngle(angle);
  const rad = (angle * Math.PI) / 180;
  const scale = Math.max(0.28, Math.abs(Math.cos(rad)));

  const onDown = (e) => {
    drag.current = { x: e.clientX, a: angle };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag.current) return;
    setAngle((((drag.current.a + (e.clientX - drag.current.x) * 0.8) % 360) + 360) % 360);
  };
  const end = () => (drag.current = null);

  const views = [
    [0, t("Front", "أمام")],
    [90, t("Side", "جانب")],
    [180, t("Back", "خلف")],
    [270, t("Other side", "الجانب الآخر")],
  ];

  const handleSelectAngle = (nextAngle) => {
    setAutoRotate(false);
    setAngle(nextAngle);
  };

  const handleReset = () => {
    setAutoRotate(false);
    setAngle(0);
    setResetKey((k) => k + 1);
  };

  return (
    <div className="preview-stage">
      <div className="preview-mode-bar">
        <div className="preview-mode-switch" role="group" aria-label={t("Preview mode", "وضع المعاينة")}>
          <Button
            size="sm"
            variant={mode === "3d" ? "secondary" : "ghost"}
            aria-pressed={mode === "3d"}
            onClick={() => setMode("3d")}
          >
            <Box size={14} />
            {t("3D View", "عرض 3D")}
          </Button>
          <Button
            size="sm"
            variant={mode === "2d" ? "secondary" : "ghost"}
            aria-pressed={mode === "2d"}
            onClick={() => setMode("2d")}
          >
            <Layers size={14} />
            {t("2D Pattern", "رسم 2D")}
          </Button>
        </div>
        {mode === "3d" && (
          <Button
            size="sm"
            variant={autoRotate ? "secondary" : "ghost"}
            aria-pressed={autoRotate}
            onClick={() => setAutoRotate((v) => !v)}
            aria-label={autoRotate ? t("Pause rotation", "إيقاف الدوران") : t("Auto-rotate", "تدوير تلقائي")}
          >
            {autoRotate ? <Pause size={13} /> : <Play size={13} />}
            {autoRotate ? t("Pause", "إيقاف") : t("Spin", "تدوير")}
          </Button>
        )}
      </div>

      {mode === "3d" ? (
        <div className="turntable turntable-3d">
          <DressPreview3D
            design={design}
            angle={angle}
            onAngleChange={setAngle}
            autoRotate={autoRotate}
            resetKey={resetKey}
            t={t}
          />
          <span className="preview-3d-hint">
            {t("Drag to rotate 360° · Scroll to zoom", "اسحبي للتدوير ٣٦٠° · مرري للتقريب")}
          </span>
        </div>
      ) : (
        <div
          className="turntable"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={end}
          onPointerCancel={end}
          title={t("Drag to turn the dress", "اسحبي لتدوير الثوب")}
        >
          <div
            className="turntable-dress"
            style={{
              transform: `scaleX(${scale})`,
              filter: `brightness(${1 - (1 - scale) * 0.18})`,
            }}
          >
            <DressPreview design={design} view={view} />
          </div>
        </div>
      )}

      <div className="turntable-controls">
        <input
          type="range"
          min="0"
          max="359"
          value={Math.round(angle)}
          aria-label={t("Turn the dress", "تدوير الثوب")}
          onChange={(e) => handleSelectAngle(Number(e.target.value))}
        />
        <div className="turntable-views">
          {views.map(([a, name]) => (
            <Button
              key={a}
              size="sm"
              variant={Math.round(angle) === a ? "secondary" : "ghost"}
              onClick={() => handleSelectAngle(a)}
            >
              {name}
            </Button>
          ))}
          <Button
            size="icon"
            variant="ghost"
            aria-label={t("Reset view", "إعادة العرض")}
            onClick={handleReset}
          >
            <RotateCcw />
          </Button>
        </div>
      </div>
    </div>
  );
}
