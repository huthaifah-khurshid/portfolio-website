# Huthaifah Khurshid Siddiqui — Portfolio

Plain HTML + CSS + JavaScript, with all content in one JSON file.
Layout inspired by the [Logsfolio](https://preview.themewagon.com/logsfolio/) template by ThemeWagon.

## Run it locally

The page loads `data/portfolio.json` with `fetch()`, which browsers block on `file://`,
so open it through a local server:

```
node serve.js
```

then visit http://localhost:5500 (Ctrl+C to stop).
VS Code's "Live Server" extension works too.

## Edit the content

Everything you see lives in [data/portfolio.json](data/portfolio.json). You never need to touch the HTML.

| Want to change…                | Edit in the JSON                    |
| ------------------------------ | ----------------------------------- |
| Name, bio, links, photo        | `profile` (set `photo` to e.g. `"assets/img/me.jpg"`) |
| Internship / jobs              | `experience.entries`                |
| Astra Chem + MangroveOS cards  | `experience.liveWork.items`         |
| Projects & research            | `projects.items`                    |
| Degree / courses               | `education.entries`                 |
| Skills                         | `skills.groups`                     |

To add another live-work card, copy one object in `experience.liveWork.items`, put a
screenshot in `assets/img/`, and update `title`, `url`, `image`, `description`, `tags`.

## Structure

```
index.html            page shell (header, footer, empty <main>)
css/style.css         styling, light + dark theme variables at the top
js/main.js            reads the JSON and builds each section
data/portfolio.json   all content
assets/               favicon and images
serve.js              zero-dependency local preview server
```

## Deploying

It is a static site: upload the folder (without the CV PDF) to Netlify, GitHub Pages or Vercel.
`serve.js` is only for local preview and is not needed in production.
