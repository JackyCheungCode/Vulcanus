import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { getComponentChunkLinks, getFontLinks, getIconLinks, getLoaderScript, getMetaTagsAndIconLinks } from '@porsche-design-system/components-js/partials';
import tailwindcss from '@tailwindcss/vite';
import { Features } from 'lightningcss';
import { defineConfig } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REGEX_HEAD = /<\/head>/;
const REGEX_BODY = /<\/body>/;

const sharedHeader = readFileSync(resolve(__dirname, 'src/landing-page/2/shared/header.html'), 'utf8');
const sharedFooter = readFileSync(resolve(__dirname, 'src/landing-page/2/shared/footer.html'), 'utf8');

const transformIndexHtmlPlugin = () => ({
  name: 'html-transform',
  transformIndexHtml(html) {
    const isHomePage = /class=["'][^"']*forged-hero/.test(html);
    const header = sharedHeader.replace('vw-site-header', 'vw-site-header' + (isHomePage ? ' vw-site-header--overlay' : ''));
    // Source pages intentionally contain no duplicated chrome. Inject the
    // canonical shared components at the body boundaries on every route.
    const normalizedHtml = html
      .replace(/<body\b[^>]*>/i, match => match + header)
      .replace(/<\/body>/i, sharedFooter + '</body>');
    const headPartials = [
      getComponentChunkLinks({ components: ['heading', 'text', 'carousel', 'link-tile', 'link-pure', 'link', 'button', 'button-pure', 'drilldown', 'select', 'flag', 'wordmark', 'crest'] }),
      getFontLinks(), getIconLinks(), getMetaTagsAndIconLinks({ appTitle: 'Vulcanus' }),
    ].join('');
    return normalizedHtml.replace(REGEX_HEAD, headPartials + '    return normalizedHtml.replace(REGEX_HEAD, headPartials + '$&').replace(REGEX_BODY, getLoaderScript() + `<script type="module" src="/forged-navigation.js"></script>` + '$&');').replace(REGEX_BODY, getLoaderScript() + '    return normalizedHtml.replace(REGEX_HEAD, headPartials + '$&').replace(REGEX_BODY, getLoaderScript() + `<script type="module" src="/forged-navigation.js"></script>` + '$&');');
  },
});

export default defineConfig({
  root: resolve(__dirname, 'src/landing-page/2'),
  publicDir: resolve(__dirname, 'public'),
  base: '/',
  server: { host: true },
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/landing-page/2/index.html'),
        monoblock: resolve(__dirname, 'src/landing-page/2/wheels/construction/monoblock/index.html'),
        threePiece: resolve(__dirname, 'src/landing-page/2/wheels/construction/three-piece/index.html'),
        twoPiece: resolve(__dirname, 'src/landing-page/2/wheels/construction/two-piece/index.html'),
        street: resolve(__dirname, 'src/landing-page/2/wheels/purpose/street/index.html'),
        sport: resolve(__dirname, 'src/landing-page/2/wheels/performance/sport/index.html'),
        motorsport: resolve(__dirname, 'src/landing-page/2/wheels/performance/motorsport/index.html'),
        design: resolve(__dirname, 'src/landing-page/2/wheels/design/index.html'),
        ySpoke: resolve(__dirname, 'src/landing-page/2/wheels/design/y-spoke/index.html'),
        multiSpoke: resolve(__dirname, 'src/landing-page/2/wheels/design/multi-spoke/index.html'),
        mesh: resolve(__dirname, 'src/landing-page/2/wheels/design/mesh/index.html'),
        deepDish: resolve(__dirname, 'src/landing-page/2/wheels/design/deep-dish/index.html'),
        splitSpoke: resolve(__dirname, 'src/landing-page/2/wheels/design/split-spoke/index.html'),
      },
    },
  },
  css: { transformer: 'lightningcss', lightningcss: { exclude: Features.LightDark } },
  plugins: [transformIndexHtmlPlugin(), tailwindcss()],
});
