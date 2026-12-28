# The Racing Manual, version 2

A plain-English guide to motorsport for people who are new to it. It covers nine championships (IMSA, Formula 1, IndyCar, WEC and Le Mans, GT3, the GT1 era, NASCAR, Super GT and DTM), plus circuits, race weekends, racing terms, a car comparison, a quiz and a manual on how cars work.

Made by Kuzey. The first version is [racing-manual](https://github.com/kuzeyfirat44/racing-manual).

## Changing the site

The pages are built from a few files, so you never edit the HTML by hand:

| To change | Edit |
| --- | --- |
| Championships, drivers, cars | `src/data/series.mjs` |
| Terms, flags, circuits, quiz, car manual | `src/data/guides.mjs` |
| The real cars seen from above | `src/data/top-cars.mjs` and `img/top` |
| Race calendar, Find your series, Watch along | `src/data/calendar.mjs`, `match.mjs` and `watch.mjs` |
| Colours and layout | `style.css` |
| Quiz, search and other interactions | `app.js` |

Then run this with [Node.js](https://nodejs.org) installed. It needs nothing else:

```
node src/build.mjs
```

## Credits

Photos and track maps come from Wikimedia Commons under free licences, listed on the sources page. The typeface is Archivo (SIL Open Font License).
