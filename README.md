# The games' website

The public site at https://thetundev90.github.io for Pulse Chain, Clawgic, Maze Mind, Echo Jump and Rule Runner. GitHub Pages builds it with Jekyll on every push to `main`.

- **Support address:** `support_email` in `_config.yml`. Every page takes it from there.
- **Names and descriptions:** `_data/games.yml`. To rename a game, change `name`. Its web address comes from `slug` and its folder.
- `app-ads.txt` must stay at the top level, because AdMob looks for it there.
- `<game>/privacy/` and `support/` are the addresses to give the App Store.
- `assets/try.js` runs the playable Pulse Chain boards on the home page, with the game's own rules in `assets/engine.js`.

To see it on your computer: `gem install jekyll`, then `jekyll serve`.

The fonts are under the SIL Open Font License (`assets/fonts/LICENSES.txt`).
