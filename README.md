# CloudStack Christmas Theme

A Christmas theme for the Apache CloudStack UI. It covers the whole UI, from the login page to the dashboard, lists, forms and error pages, and it all looks like one theme.

## See it

![CloudStack Christmas theme](docs/walkthrough.gif)

Full walkthrough: [docs/walkthrough.mp4](docs/walkthrough.mp4)

## What you get

- Login page with a night sky, falling snow, a string of lights, snowy trees, a cabin and a snowman. The login box is wrapped like a gift.
- Evergreen sidebar, a garland of lights under the header and a slow golden shine across the logo.
- Snow on the dashboard cards, candy cane progress bars and a snowflake loading spinner.
- 403, 404 and 500 pages with a small cloud in a Santa hat.
- Works in light and dark mode.
- Snow stops if your computer is set to reduce motion.
- Nothing to host. All the art is inside the theme.

## What you need

- CloudStack 4.21 or later. Tested on 4.22.1.
- [CloudMonkey (cmk)](https://github.com/apache/cloudstack-cloudmonkey) set up with an admin account on your cloud.

## Install

```
git clone https://github.com/damans227/cloudstack-christmas-theme.git
cd cloudstack-christmas-theme
./install.sh
```

Reload the UI. That's it.

To use a named cmk profile, pass it as the first argument:

```
./install.sh mycloud
```

With no scope the theme becomes the default for everyone, login page included. CloudStack allows only one default theme. If you already have one, limit this theme to a domain, an account or the address people use to open the UI:

```
./install.sh --domain <domain id>
./install.sh --account <account id>
./install.sh --host cloud.example.com
```

Running the script again updates the theme in place.

## Remove

```
./uninstall.sh
```

## Turn the snow off

Set `--x-snow: 1` to `0` at the top of `src/theme.css`, then build and install again.

## Change it

```
npm install
npm run build
./install.sh
```

The art is drawn in code under `tools/`. The styles are in `src/theme.css` and the login text, footer and error pictures are in `src/theme.json`. `npm run build` writes `dist/`, which is what `install.sh` sends to CloudStack. CloudStack accepts at most 64 KB for each, and the build fails if either one is too big.

## Known issues

- After logout the theme can disappear until you refresh. This is a CloudStack bug and happens with any theme. If the session already expired, logout cancels the theme lookup and the UI drops the theme. A refresh brings it back.
- Right after login the footer greeting shows only after a refresh. CloudStack draws the footer before the theme finishes loading.
- 4.21 and 4.22 accept only a few theme settings, so all the colours are done in CSS. 4.23 also applies the colour settings in `src/theme.json`.

## The logo

The theme does not change the CloudStack logo. It only adds a glow and a shine around it. If you run your own brand, add your own `logo` and `banner` to `src/theme.json`.

## License

Apache License 2.0. See [LICENSE](LICENSE). All the art in this repo is original and under the same license.
