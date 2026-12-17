# PFVISA — Visa Photo Studio

PFVISA is a browser-based visa/passport photo editor and print-sheet tool. Image processing runs locally in the visitor browser; the application does not upload source photos to a PFVISA application backend.

## Live application

Production URL: https://pfvisa-appdg.pages.dev

PFVISA is deployed as a separate Cloudflare Pages project and remains independent from the VANNDIK site and AutoCollage.

## Deploy to Cloudflare Pages

PFVISA is a static site. Connect this public GitHub repository to Cloudflare Pages with:

- Framework preset: None
- Build command: leave empty
- Build output directory: `.`
- Root directory: `/`

The entry point is `index.html`. Relative asset paths and the PWA manifest/service worker are designed to work from the deployment root.

## Add PFVISA to VANNDIK

VANNDIK CMS catalog stores application metadata and a deployment URL; it does not import application source ZIP files into its own Media Library.

1. Open VANNDIK Admin CMS → **Aplikasi & Tools**.
2. Paste `https://github.com/dickv940-star/PFVISA-appDG` in the GitHub Repository field.
3. Choose **Analisis dengan AI**. The generated catalog record is saved as Draft.
4. Review title, description, category, cover, repository and deployment settings.
5. Use **Hubungkan & buat Cloudflare Pages**. This requires `CLOUDFLARE_API_TOKEN` (Cloudflare Pages Write) and `CLOUDFLARE_ACCOUNT_ID` configured as secrets/variables in the VANNDIK Pages project, and the Cloudflare GitHub App must have access to this repository.
6. Preview and test the deployment. Publish the Draft only after approval.

Once published, the CMS public content API supplies the app card to VANNDIK `/aplikasi/`. Visitors open PFVISA on its own Cloudflare Pages deployment; they do not load the app source into the VANNDIK site origin.

## Automated maintenance

GitHub Actions workflow `.github/workflows/pfvisa-health-check.yml` runs on pushes, pull requests, manual dispatch and every six hours. It checks:

- JavaScript syntax for the editor, print, install and service-worker scripts.
- Manifest JSON validity.
- Live HTTP availability of the page and critical assets/icons.
- Presence of editor and print-canvas feature markers.
- Service-worker app-shell entries and versioned script references.
- An incident issue is opened on failure and closed after a successful recovery check.

By default, live checks target `https://pfvisa-appdg.pages.dev/`. You can override this with the repository Actions variable `PFVISA_BASE_URL`.

The service worker caches the static app shell for offline use and removes older caches using the `pfvisa-` prefix only. It does not touch AutoCollage caches or files.

## Privacy and scaling

- Source photos are processed in the browser and are not sent to a PFVISA server.
- The app has no image-processing backend or application database to become a central bottleneck.
- Static assets are served through the hosting CDN.
- Browser memory, image dimensions, CPU and available storage still vary by device. A CDN does not guarantee unlimited concurrency or 100% uptime.
- The scheduled health check is an availability/syntax smoke test, not a full browser end-to-end test or a load test.

## Scope and safety

This repository is PFVISA only. Do not copy, rename, modify or deploy AutoCollage assets, code, storage keys or service-worker caches as part of PFVISA maintenance.

Automated checks detect regressions and raise an incident. They do not rewrite production application code automatically; code repair must be reviewed and tested before deployment.
