import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type HtmlTagDescriptor} from 'vite';

function escapeHtmlAttr(value: string): string {
  return value.replace(/[&"'<>]/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;';
      case '"':
        return '&quot;';
      case "'":
        return '&#39;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      default:
        return char;
    }
  });
}

export default defineConfig(() => {
  const siteVerification = process.env.VITE_GOOGLE_SITE_VERIFICATION?.trim();
  const gaMeasurementId = process.env.VITE_GA_MEASUREMENT_ID?.trim();
  const gtmId = process.env.VITE_GTM_ID?.trim();

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-optional-seo-analytics',
        transformIndexHtml() {
          const tags: HtmlTagDescriptor[] = [];

          if (siteVerification) {
            tags.push({
              tag: 'meta',
              attrs: {
                name: 'google-site-verification',
                content: escapeHtmlAttr(siteVerification),
              },
              injectTo: 'head',
            });
          }

          if (gaMeasurementId && /^G-[A-Z0-9]+$/i.test(gaMeasurementId)) {
            tags.push(
              {
                tag: 'script',
                attrs: {
                  async: true,
                  src: `https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`,
                },
                injectTo: 'head',
              },
              {
                tag: 'script',
                children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaMeasurementId}');`,
                injectTo: 'head',
              },
            );
          }

          if (gtmId && /^GTM-[A-Z0-9]+$/i.test(gtmId)) {
            tags.push({
              tag: 'script',
              children: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`,
              injectTo: 'head',
            });
          }

          return tags;
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
