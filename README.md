# KUB web – kub.hr

Statična stranica Križevačke udruge biciklista.

- `site/` – sadržaj koji ide u `public_html` (stranice, `assets/`, `.htaccess`, sitemap…)
- `.cpanel.yml` – cPanel Git™ Version Control kod „Deploy HEAD Commit” kopira `site/` u `/home/kub/public_html/`

## Objava izmjene
cPanel → Git™ Version Control → kub-web → Manage → Pull or Deploy → **Update from Remote** → **Deploy HEAD Commit**.

Izvor dizajna je Claude Design artefakt „KUB web – draft”; izvoz se radi iz njega i sprema u `site/`.
