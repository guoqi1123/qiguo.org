# Guo Lab website

This repository contains the source for [Guo Lab @ Purdue ECE](https://www.qiguo.org/). The site uses HTML, CSS, and JavaScript and runs without a build step.

## Preview and edit

Run this command from the repository root and open [localhost:8000](http://localhost:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Edit `index.html` for the homepage or the `index.html` file inside `pi`, `people`, `publication`, `teaching`, `outreach`, or `join-us`. The original `/home` address redirects to the homepage. Keep existing page paths and fragment IDs so incoming links continue to work.

`styles.css` controls the shared layout and `site.js` handles mobile navigation and search. Search reads the current page files, so text updates do not require a separate index. Site images and fonts live under `assets/`. The outreach video and linked resources such as the CV, course sites, and paper PDFs use their public URLs.

The publication thumbnails for Generative Quanta Color Imaging, Polarization Multi-Image Synthesis, Raycast Calibration, and the FLAT Dataset come from the original website asset folder. The MetaSpectra+ thumbnail uses the image-formation diagram from the project page because the Google Sites image download was incomplete. [MetaSpectra+ project](https://meta-imaging.qiguo.org/)

To make a change with AI, open this repository in your coding agent and point it to the page and content you want to edit. Preview the result before committing.

## Publish with the existing domain

1. Push the repository to GitHub with `main` as the default branch. In **Settings → Pages**, select **GitHub Actions** as the source. The workflow in `.github/workflows/pages.yml` deploys pushes to `main` and can also run manually. Check the deployment link before switching the domain.
2. Verify domain ownership under the GitHub account or organization that owns the repository. Set the Pages custom domain to `www.qiguo.org` to preserve the existing canonical host. [GitHub's domain verification guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
3. Point the `www` and apex DNS records at GitHub Pages using GitHub's instructions. Preserve the DNS records for the lab’s course and research subdomains. With both main hostnames configured, `qiguo.org` redirects to `www.qiguo.org`. Once the certificate is ready, enable **Enforce HTTPS** and verify both hostnames and existing page URLs. [GitHub's custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
