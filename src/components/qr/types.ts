export type EyeShape = "square" | "rounded" | "circle" | "leaf";
export type BodyShape = "square" | "rounded" | "circle" | "diamond";
export type FrameStyle = "none" | "simple" | "rounded" | "badge" | "banner" | "ticket";
export type Tier = "guest" | "sosmed" | "office";

export interface GradientConfig {
  enabled: boolean;
  startColor: string;
  endColor: string;
  direction: "horizontal" | "vertical" | "diagonal";
}

export interface QROptions {
  value: string;
  size: number;
  fgColor: string;
  bgColor: string;
  gradient: GradientConfig;
  eyeShape: EyeShape;
  bodyShape: BodyShape;
  logo: string | null;
  logoSize: number;
  frame: FrameStyle;
  frameColor: string;
  frameText: string;
  errorCorrectionLevel: "L" | "M" | "Q" | "H";
}

export const DEFAULT_QR_OPTIONS: QROptions = {
  value: "https://example.com",
  size: 256,
  fgColor: "#000000",
  bgColor: "#ffffff",
  gradient: {
    enabled: false,
    startColor: "#6366f1",
    endColor: "#ec4899",
    direction: "diagonal",
  },
  eyeShape: "square",
  bodyShape: "square",
  logo: null,
  logoSize: 50,
  frame: "none",
  frameColor: "#000000",
  frameText: "Scan Me",
  errorCorrectionLevel: "M",
};
