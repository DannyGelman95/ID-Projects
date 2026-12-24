# I&D Projects website (id-projects.com)

A static site in Hebrew (`/`) and English (`/en/`). No cookies, trackers or outside requests.

- `build.py`: all the wording, in both languages. Edit it, then run `python3 website/build.py`.
- `public/style.css`: the look. Brand colours are the variables at the top.
- `public/`: the finished site, ready to publish as is.

The employee portal's Pages deploy publishes only `employee-portal/`, so this folder does not affect it.
Do not set id-projects.com as the custom domain of this repository's Pages: that would move the portal's address.
The contact address `info@id-projects.com` must exist before the site goes live.
