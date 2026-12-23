# ELK Acquisitions website (public files only)

This repo only holds the built website that GitHub Pages serves: https://edwardskhezrie.github.io/elk-holdings-site/
Notes, rules and the build tool are in Eddie's PRIVATE repo EdwardSKhezrie/elk-deal-room, folder `site-tools/` (read `site-tools/ELK_WEBSITE_NOTES.md` before changing anything here).

Privacy rule: this repo is public. Never write a deal name, address, LLC, owner, partner, split, amount, holding, code or private link into any file, code comment or commit message here. Use plain commit messages like "Update site" or "Update app".

Before every push: run `python3 site-tools/bust_assets.py <this repo>` from the private repo (stamps picture/script links so updates show on every device right away), and bump CACHE in sw.js when sw.js changes.
