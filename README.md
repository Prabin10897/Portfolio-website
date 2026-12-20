# Prabin Sharma Thakur · Portfolio

A static site (plain HTML, CSS and JavaScript, no build step).

```
index.html                      all content
css/style.css                   styles, light/dark theme, print resume
js/main.js                      theme toggle, menu, animations, form, lightbox
assets/                         favicon, certificate image
```

## Preview locally
Open `index.html` in a browser, or serve the folder:

```
npx serve .
```

## Publish (free)
- **Netlify:** drag this folder onto https://app.netlify.com/drop
- **GitHub Pages:** push to a repo, then Settings → Pages → deploy from branch
- **Vercel:** `npx vercel` in this folder

## Things to fill in
- GitHub: add a link in the hero contact row and the footer (`<!-- Add GitHub link here when ready -->`). LinkedIn is already linked.
- Project code or demo links for Nepal Gold Price Prediction, if public.
- "Download Resume" prints the hidden resume at the bottom of `index.html`; choose **Save as PDF**. Edit that block to change the resume.
- The contact form opens the visitor's email app. For messages straight to your inbox, point the form at a service such as Formspree.
