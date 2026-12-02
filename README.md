# Image Source Finder

Drop, paste, or pick an image and open reverse image searches on Google Lens, Bing, TinEye and Yandex at the same time. You can also right-click any image on a web page and choose **Find image source**.

## Folders

| Path | What it is |
|------|------------|
| `extension/` | The Chrome extension (Manifest V3), including its icons |
| `site/` | Download page: `index.html`, `logo.png`, and the built `image-source-finder.zip` |
| `build.py` | Re-packs `extension/` into `site/image-source-finder.zip` |

## After changing the extension

```
python build.py
```

Then upload the `site/` folder to any static host (Netlify, Vercel, GitHub Pages, or your portfolio).

## Install (what visitors do)

1. Click **Download for Chrome** on the site and unzip the file
2. Open `chrome://extensions` and turn on **Developer mode**
3. Click **Load unpacked** and select the `image-source-finder` folder

Chrome doesn't allow one-click installs from your own website. Only the Chrome Web Store gets an "Add to Chrome" button. To offer that, publish `extension/` to the store (one-time $5 developer fee).

## Logo

The logo is original artwork drawn in code (a gradient tile, a photo card and a magnifying glass). No third-party images or fonts are used, so you own it outright.
