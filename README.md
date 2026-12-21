# My Reading Archive

This project has two versions:

- `index.html`, `styles.css`, and `script.js` make a website that can be uploaded to GitHub Pages and connected to your shared Supabase database.
- `archive.cpp` is a simple console version for practicing C++ structures, vectors, loops, input, and functions.

## Website

Open `index.html` in a browser. Add a title, author, pairing, link, summary, tags, notes, and an optional image. The website is configured with your Supabase project and will share entries online after the database setup below is completed. It also keeps a local copy for offline fallback.

## Enable permanent shared online storage

1. Open your Supabase project dashboard.
2. Go to **SQL Editor**, create a new query, paste all of `supabase-schema.sql`, and click **Run**.
3. In **Project Settings → Data API**, make sure the `works` table is exposed to the Data API if Supabase asks you to expose it.
4. Upload the website files to GitHub and enable GitHub Pages.
5. Visit the published site. The status message should say **Connected: entries are shared and saved online.**

The current policies allow anyone with the site link to view, add, edit, and delete entries. This is useful for a shared archive, but the link should not be posted publicly unless you are comfortable with that. Supabase login can be added later to restrict editing to signed-in users.

To upload it to GitHub, create a repository, upload the website files and `supabase-schema.sql`, then go to **Settings → Pages → Deploy from a branch** and choose the main branch and root folder. GitHub Pages hosts the website, while Supabase permanently stores the shared entries.

## C++

Compile with:

```bash
g++ archive.cpp -o archive
./archive
```

The C++ version stores entries only while the program is running. A future lesson can add file handling so it saves permanently.
