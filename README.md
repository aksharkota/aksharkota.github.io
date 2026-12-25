# aksharkota.com

A plain HTML site with no build step. Edit a file, push it, and GitHub Pages publishes it.

- `index.html`: home page
- `steel-aluminum.html`, `groove-engineering.html`, `hybrid-milling.html`, `bead-prediction.html`, `powder-bed-energy.html`: project pages
- `publications.html`: papers and patent, with BibTeX
- `about.html`: lab work, teaching, awards and background
- `js/site.js`: the interactive pieces; each names the paper and figure its numbers come from
- `Akshar-Kota-CV.pdf`: replace this file, keeping its name, to update the CV
- `img/papers/`: figures from published papers

## 1. Put it on GitHub

1. Create a public repository named `aksharkota.github.io`.
2. Upload everything inside this folder to the top level of the repository, so `index.html` is not inside another folder.
3. Open Settings, then Pages. Under "Deploy from a branch", choose `main` and `/ (root)`, then save.
4. Open https://aksharkota.github.io and check every page. The current site at aksharkota.com is not affected yet.

## 2. Move the domain (Namecheap)

Do this only when you are happy with the site at aksharkota.github.io.

1. In the repository, open Settings, then Pages. Enter `www.aksharkota.com` as the custom domain and save. GitHub adds a file named `CNAME`; leave it there.
2. In Namecheap, open Domain List, then Manage next to aksharkota.com, then Advanced DNS.
3. Take a screenshot of the current records. To undo the move, put them back.
4. Remove only the existing A, CNAME and URL Redirect records whose host is `www` or `@`. Leave MX and TXT records alone, because they can carry email and domain verification.
5. Add these records:

| Type | Host | Value |
|---|---|---|
| CNAME | www | aksharkota.github.io |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |

6. Save. DNS changes can take up to a day to spread.
7. Back in Settings, then Pages, turn on "Enforce HTTPS" when it becomes available.

## Rights

Figures and first pages in `img/papers/` come from open-access papers and are credited beside each figure. Those marked CC BY-NC-ND 4.0 must stay whole and unedited, for non-commercial use. Figures labelled "author manuscript" come from the accepted manuscripts of the two Manufacturing Letters papers. The hero film (`img/hero.mp4`) is a computer-drawn animation made for this site. The font is Hanken Grotesk, under the SIL Open Font License (see `fonts/`).

After editing `css/site.css` or `js/site.js`, change the `?v=` number wherever pages load that file, so returning visitors get the new version.


## Logos

Logos in `img/logos/` belong to their organizations and only show where I studied or worked. The pages are generated, so a new logo needs a rebuild to appear.
