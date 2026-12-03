import { readFileSync } from "node:fs";
import path from "node:path";

export interface DesignToken {
  name: string;
  value: string;
  category: "color" | "typography" | "spacing" | "size" | "radius" | "shadow" | "z-index" | "other";
}

function classifyToken(name: string): DesignToken["category"] {
  if (name.includes("color") || name.includes("backdrop")) return "color";
  if (name.includes("font") || name.includes("line-height")) return "typography";
  if (name.includes("space") || name.includes("padding")) return "spacing";
  if (name.includes("radius")) return "radius";
  if (name.includes("shadow")) return "shadow";
  if (name.includes("z-index")) return "z-index";
  if (
    name.includes("size") ||
    name.includes("width") ||
    name.includes("height") ||
    name.includes("control")
  ) {
    return "size";
  }
  return "other";
}

function loadTokens(): DesignToken[] {
  const tokensPath = path.resolve(process.cwd(), "../src/tokens.css");
  const css = readFileSync(tokensPath, "utf8");
  const tokens: DesignToken[] = [];
  const pattern = /(--spectra-[a-z0-9-]+)\s*:\s*([^;]+);/g;

  for (const match of css.matchAll(pattern)) {
    const name = match[1].trim();
    const value = match[2].replace(/\s+/g, " ").trim();
    tokens.push({
      name,
      value,
      category: classifyToken(name),
    });
  }

  return tokens;
}

export const allTokens: DesignToken[] = loadTokens();

export const tokenValueMap: Record<string, string> = Object.fromEntries(
  allTokens.map((t) => [t.name, t.value]),
);
