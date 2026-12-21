import { defineConfig } from 'vite';

function minifyHtmlPlugin() {
  return {
    name: 'minify-html',
    apply: 'build',
    transformIndexHtml(html) {
      const preserved = [];
      let out = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, (match) => {
        const idx = preserved.length;
        if (match.toLowerCase().startsWith('<style')) {
          const compactStyle = match
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/\s+/g, ' ')
            .replace(/\s*([{}:;,])\s*/g, '$1')
            .replace(/;}/g, '}');
          preserved.push(compactStyle);
        } else {
          preserved.push(match);
        }
        return `___PRESERVE_${idx}___`;
      });

      out = out
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/\s*\r?\n\s*/g, ' ')
        .replace(/>\s+</g, '><')
        .replace(/\s{2,}/g, ' ')
        .trim();

      return out.replace(/___PRESERVE_(\d+)___/g, (_, idx) => preserved[Number(idx)]);
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [minifyHtmlPlugin()],
  build: {
    target: 'es2020',
    minify: 'esbuild',
    cssMinify: true,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        main: 'index.html',
        interno: 'interno.html',
      },
    },
  }
});
