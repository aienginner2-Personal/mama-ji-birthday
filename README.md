# Happy Birthday, Mama Ji! 🎂🎁

A warm, emotional, mobile-first birthday wish website built with plain **HTML, CSS, and JavaScript** — zero backend and zero build tools needed.

## Folder Structure

```text
mama-ji-birthday/
├── index.html          # Main webpage
├── config.js           # Edit EVERYTHING here (names, age, message, photos, music, colors)
├── css/
│   └── styles.css      # Responsive gold, maroon & cream theme (dark-mode-safe)
├── js/
│   ├── audio.js        # Background music + soft built-in Happy Birthday instrumental
│   ├── effects.js      # Welcome balloons/sparkles, confetti bursts & celebration balloons
│   ├── cake.js         # Interactive cake, "Make a Wish", "Phoonk Maro" & mic blow detection
│   └── app.js          # Core flow, animated 1:1 bg frames, typewriter, slideshow & lightbox
├── photos/             # Put Mama Ji's photos here
└── audio/              # Optional: put your own birthday.mp3 file here
```

## Quick Customization (`config.js`)

Open `config.js` in any text editor and update:
1. **`mamaJi.name` & `mamaJi.age`**: Set Mama Ji's name (and optional age).
2. **`wish.messageParagraphs`**: Edit the heartfelt Hinglish birthday letter.
3. **`gallery.photos`**: Add, remove, or reorder photo paths from `/photos/`. Even if you provide only 2–3 photos, the gallery automatically loops them to stay full!
4. **`music.src`**: Leave `""` to use the built-in soft Happy Birthday music-box melody, or put `"audio/song.mp3"` after adding your `.mp3` file to `/audio/`.
5. **`theme`**: Customize maroon, gold, and cream colors.

## Free Deployment (Vercel / Netlify / GitHub Pages)

- **Netlify Drop**: Go to https://app.netlify.com/drop and drag-and-drop the `mama-ji-birthday` folder. You'll get a live HTTPS link immediately (HTTPS is also required on phones for microphone blow detection).
- **Vercel**: Run `npx vercel` inside `mama-ji-birthday/` or connect the folder from a GitHub repo.
- **GitHub Pages**: Push this folder to a GitHub repo and enable **Settings → Pages → Deploy from branch (`main` / root)**.
