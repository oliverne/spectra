import type { Locale } from "../i18n/ui";

export type BundleName = "base" | "exp" | "icons" | "rtl";

export interface PreviewDocOptions {
  id: string;
  html: string;
  bundles: BundleName[];
  rtl: boolean;
  padded: boolean;
  extraCss: string;
  lang: Locale;
}

export function buildPreviewSrcdoc({
  id,
  html,
  bundles,
  rtl,
  padded,
  extraCss,
  lang,
}: PreviewDocOptions): string {
  const stylesheetLinks: string[] = [];
  if (bundles.includes("rtl")) {
    stylesheetLinks.push('<link rel="stylesheet" href="/spectra/spectra-rtl.css" />');
  } else {
    if (bundles.includes("base")) {
      stylesheetLinks.push('<link rel="stylesheet" href="/spectra/spectra.css" />');
    }
    if (bundles.includes("exp")) {
      stylesheetLinks.push('<link rel="stylesheet" href="/spectra/spectra-exp.css" />');
    }
  }
  if (bundles.includes("icons")) {
    stylesheetLinks.push('<link rel="stylesheet" href="/spectra/spectra-icons.css" />');
  }

  const paddingStyle = padded ? "padding: 1.25rem;" : "padding: 0;";
  const scriptClose = "</scr" + "ipt>";

  return `<!doctype html>
<html lang="${lang}"${rtl ? ' dir="rtl"' : ""}>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
${stylesheetLinks.join("\n")}
<style>
  body {
    margin: 0;
    background: #ffffff;
    min-height: 100%;
    ${paddingStyle}
  }
  ${extraCss}
</style>
</head>
<body>
${html}
<script>
  (function () {
    var frameId = ${JSON.stringify(id)};
    function postHeight() {
      var h = Math.max(
        document.documentElement.scrollHeight,
        document.body ? document.body.scrollHeight : 0
      );
      window.parent.postMessage({ type: "spectra-preview-height", id: frameId, height: h }, "*");
    }
    window.addEventListener("load", postHeight);
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(postHeight).observe(document.documentElement);
    }
    setTimeout(postHeight, 80);

    var appliedKeys = [];
    window.addEventListener("message", function (event) {
      if (!event.data || event.data.type !== "spectra-apply-theme") return;
      var root = document.documentElement.style;
      for (var i = 0; i < appliedKeys.length; i++) {
        root.removeProperty(appliedKeys[i]);
      }
      appliedKeys = [];
      var vars = event.data.vars || {};
      for (var key in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, key)) {
          root.setProperty(key, vars[key]);
          appliedKeys.push(key);
        }
      }
      postHeight();
    });
  })();
${scriptClose}
</body>
</html>`;
}
