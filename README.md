# Clock

The time and date for [Family Frame](https://github.com/atamsingh/family-frame), five ways: in big digits, on a clock
face, in words, as a calendar page, and as a bar showing how much of the day has gone. It also has a full page.

## Install

In your frame, open Settings and paste this under Modules:

```
atamsingh/family-frame-module-clock
```

You get the newest version, pinned: it won't change until you choose to. For a particular one, add its tag, like
`atamsingh/family-frame-module-clock@v1.2.0`.

A new frame already comes with a copy of this module, so remove that one first.

## Views

![Every view at every size](docs/views.png)

| View | Sizes | What it shows |
|---|---|---|
| Digits | 12x5, 12x3, 8x4, 6x4, 4x3, 6x2, 4x2 | The time, with the date when there's room |
| Face | 8x8, 6x6, 4x4, 3x3, 2x2 | A clock face. The two smallest drop the second hand and small marks |
| Words | 12x4, 12x2, 6x4, 4x4 | The time to the nearest five minutes, in English |
| Date | 6x6, 4x4, 3x3, 2x2 | Today, as a page from a calendar |
| Day | 12x2, 12x1, 6x2, 6x1 | How much of today has gone |
| Page | Full page | A face, the digits and the day, opened from the bar |

Sizes are in grid cells, width by height.

## Settings

Each clock on the wall has its own, so you can have one for home and one for every place you call. In Arrange the wall,
press a clock to change them.

| Setting | On | Without it |
|---|---|---|
| Time zone | Every view | The screen's own |
| Name | Every view | A clock in another time zone shows its city |
| Hours: 12 or 24 | Digits, Day | The screen's own style |
| Show the date | Digits | On |
| Second hand | Face | On |

When it's a different day somewhere else and the tile has no date on it, the weekday goes after the name, like
"Honolulu, Thu". The full page shows the first clock on the wall. Dates are in the screen's language.

## Themes

The clock has no colours or fonts of its own. It takes everything from the frame's theme, so it changes when the theme
does.

![The same views in every theme](docs/themes.png)

| From the theme | Used for |
|---|---|
| `--ink` | The time and the hands |
| `--accent` | What to notice: the weekday, AM or PM, the second hand, the hour in words, the day so far |
| `--on-accent` | The weekday on the calendar page |
| `--dim`, `--line` | Small marks, hour labels, and the part of the day still to come |
| `--font-display` | Digits and headings |

Each theme's font has a different width, so the text is measured and sized to fit its tile.

## Change it

`views.js` is the whole module; there's no build step and no server half. `node --test` checks the wording of the time and the
time zones.
To redo the pictures, run this in a copy of the Family Frame repo:

```bash
npm run pictures -- ../family-frame-module-clock
```

To release a version, change `version` in `module.json`, commit, and tag the commit with the same number, like
`v1.3.0`.
