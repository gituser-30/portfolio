# Aryan Mandhare — Portfolio

A redesigned, responsive portfolio built with HTML, CSS and vanilla JavaScript. No build system or npm install is required.

## Preview locally

Open `index.html` in a browser, or run the following from the project directory:

```bash
python -m http.server 8000
```

Visit http://localhost:8000.

## Update your existing repository

Extract the contents of the redesign archive into your existing portfolio folder (the folder that contains `index.html` and `.git`). Keep the existing `.git` directory intact. Review the changes and preview the site before pushing:

```bash
git status
git add index.html style.css script.js assets/ README.md
git commit -m "Redesign portfolio with responsive UI and animations"
git push origin main
```

If you deploy from a branch other than `main`, use your deployment branch instead.

## Notes

- The six original projects, portrait, résumé link and social links are retained. The original Rewind AI URL used a placeholder GitHub username; no link is shown until the real URL is available.
- Project images are optimized WebP versions of the original screenshots. Original files are retained.
- The contact form uses the EmailJS public configuration from the original repository. It reports success only after the SDK resolves successfully. Test it on your deployed domain and check your EmailJS template/domain permissions as needed.
- Google Fonts, Font Awesome, Devicon and EmailJS load from CDNs. The core site remains usable with system fonts and text labels if those resources fail.
- HTML assets and links, JavaScript syntax, filtering, navigation state and mocked contact-form success/error flows have been checked. Live email delivery and browser visual rendering still need testing.
