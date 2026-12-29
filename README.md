# Viocode website

Project website and documentation for [Viocode](https://github.com/elicondigital/viocode).

The published site is [https://viocode.elicon.io](https://viocode.elicon.io).

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run check:links
npm run check:copy
```

## Hosting

GitHub Pages serves the `dist` output from the custom domain `viocode.elicon.io`. The workflow in `.github/workflows/pages.yml` builds pull requests and deploys `main`.
