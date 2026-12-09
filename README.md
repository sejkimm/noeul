# Noeul

> A design system for Web, Ghostty, zsh, Neovim, pi and Claude Desktop

| | Light | Dark |
| --- | --- | --- |
| Neovim | ![Neovim, markdown in the light theme](docs/screenshots/nvim-markdown-light.png) | ![Neovim, markdown in the dark theme](docs/screenshots/nvim-markdown-dark.png) |
| Neovim (Python) | ![Neovim, Python in the light theme](docs/screenshots/nvim-python-light.png) | ![Neovim, Python in the dark theme](docs/screenshots/nvim-python-dark.png) |
| Ghostty | ![Ghostty, git output and the 16-color palette in the light theme](docs/screenshots/ghostty-light.png) | ![Ghostty, git output and the 16-color palette in the dark theme](docs/screenshots/ghostty-dark.png) |
| pi | ![pi, a session with a tool call and a Markdown reply in the light theme](docs/screenshots/pi-light.png) | ![pi, a session with a tool call and a Markdown reply in the dark theme](docs/screenshots/pi-dark.png) |
| Web | ![noeul.css, a markdown document in the light theme](docs/screenshots/css-light.png) | ![noeul.css, a markdown document in the dark theme](docs/screenshots/css-dark.png) |

## Changelog

- v2.0.0: Document header, heading anchors, a worded `<details>`, cards, en dash list markers, a rail table of contents for `<nav class="toc">` and `noeul.init()`. The section being read is marked at the bottom of the page too. Breaking: a plain top-level `<nav>` no longer moves into the margin, and only `nav.toc` links are marked
- v1.1.0: pi, Claude Desktop and zsh themes, zsh-syntax-highlighting styles, a copy button for code blocks and the ink figure style on the web
- v1.0.0: Initial release

## Principles

Every port follows these, and so does anything built on Noeul.

- Words say what a control does. No disclosure triangles, chevrons or folder icons: a `<details>` reads Show or Hide.
- Navigation is laid out in full, never folded away. Folding is only for what an author chose to tuck into a `<details>`.
- Text is never cut short with an ellipsis. It wraps, or gets the room it needs.
- Values are separated with commas or words, never a middle dot.
- No em dashes in text.
- Motion is short and quiet, and stops under `prefers-reduced-motion`.

## Install

Neovim (0.10+, `termguicolors` required) with lazy.nvim:

```lua
{ "sejkimm/noeul", lazy = false, priority = 1000,
  config = function() vim.cmd.colorscheme("noeul") end }
```

With the built-in `vim.pack` (0.12+):

```lua
vim.pack.add({ "https://github.com/sejkimm/noeul" })
vim.cmd.colorscheme("noeul")
```

`noeul` follows `'background'`. `noeul-light` and `noeul-dark` pin one variant.

Ghostty:

```sh
mkdir -p ~/.config/ghostty/themes
cp ghostty/noeul-* ~/.config/ghostty/themes/
# in ~/.config/ghostty/config:
# theme = light:noeul-light,dark:noeul-dark
```

zsh, as an [oh-my-zsh](https://ohmyz.sh) theme:

```sh
cp zsh/noeul.zsh-theme ~/.oh-my-zsh/custom/themes/
# in ~/.zshrc:
# ZSH_THEME="noeul"
```

The prompt expects a truecolor terminal with the Noeul palette.

[zsh-syntax-highlighting](https://github.com/zsh-users/zsh-syntax-highlighting) styles:

```sh
mkdir -p ~/.config/zsh
cp zsh/noeul-syntax-highlighting.zsh ~/.config/zsh/
# in ~/.zshrc:
# source ~/.config/zsh/noeul-syntax-highlighting.zsh
```

[pi](https://pi.dev):

```sh
mkdir -p ~/.pi/agent/themes
cp pi/noeul-*.json ~/.pi/agent/themes/
# in ~/.pi/agent/settings.json:
# "theme": "noeul-light/noeul-dark"
```

Claude Desktop, as a mod:

```sh
ln -s "$PWD/claude-desktop" ~/.claude/skills/cc-theme-noeul
```

New sessions start in the theme. `/cc-theme-noeul` puts it back on and `/cc-theme-off` takes it off.

Web:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sejkimm/noeul@2/web/noeul.css">
<script src="https://cdn.jsdelivr.net/gh/sejkimm/noeul@2/web/noeul.js" defer></script>
```

`@2` follows the latest 2.x release. Use `@2.0.0` to pin one version.

`noeul.js` is optional. It draws the table of contents and marks the section being read, and adds a copy button to every `<pre>` block. Skip a block with `<pre data-no-copy>`, or the whole page with `<body data-no-copy>`. Content added after the page loads needs `noeul.init()`, which is safe to call again.

The table of contents is a list of links in `<nav class="toc">`. Nest a list for the level below:

```html
<nav class="toc" aria-label="Contents">
  <ol>
    <li><a href="#">Title</a></li>
    <li><a href="#intro">Introduction</a>
      <ol><li><a href="#scope">Scope</a></li></ol>
    </li>
    <li><a href="#notes">Notes</a></li>
  </ol>
</nav>
```

On screens 82rem and wider it moves into the left margin, where `noeul.js` draws it as a rail: a line the height of the screen with a tick where each entry falls in the page, and a thicker stretch for the part on screen. The names show while the page scrolls or the pointer is on it. Two levels show on the rail. `href="#"` is the top of the page, and an entry can point at any id, such as the footnotes'. Narrower screens show no contents, so the page starts with the text. Print keeps the plain list.

Figures drawn black on white, such as paper-style SVGs or matplotlib plots, take the theme's colors inside `<figure class="ink">`.

The `<header>` that holds the `<h1>` is the document header. Around the title it takes a kicker (a path or category, links allowed), a subtitle, a lead and a one-sentence byline, then an optional metadata `<dl>`:

```html
<header>
  <p class="kicker"><a href="/notes/">Notes</a> / <a href="/notes/philosophy/">Philosophy</a></p>
  <h1>Title</h1>
  <p class="subtitle">Subtitle</p>
  <p class="lead">What the document is about, in a sentence or two.</p>
  <p class="byline">Written 2026-08-20, updated 2026-12-09</p>
</header>
```

A heading's permalink goes inside it, last: `<h2 id="x">Title <a class="header-anchor" href="#x">#</a></h2>` (markdown-it-anchor's `linkInsideHeader`). It shows on hover or focus.

`<details>` has no triangle. Its `<summary>` is followed by Show or Hide; change the words with `--disclosure-show` and `--disclosure-hide`.

`<dialog>` and `<div class="card">` are flat cards: the page's ground, a 1px border, no shadow.

The theme follows the OS. Force it with `<html data-theme="light|dark">`.

## License

- `claude-desktop/hooks/make-colors.js` and `make-colors.d.ts` are Anthropic's theme helper for Claude Code mods
- [Source Serif 4](https://github.com/adobe-fonts/source-serif) by Adobe, SIL Open Font License 1.1
- [IBM Plex Mono](https://github.com/IBM/plex) by IBM, SIL Open Font License 1.1
- [Pretendard](https://github.com/orioncactus/pretendard) by Kil Hyung-jin, SIL Open Font License 1.1
- Accent colors derived from the [Color Hunt palette](https://colorhunt.co/palette/fcf8e8d4e2d4ecb390df7861) #FCF8E8 #D4E2D4 #ECB390 #DF7861

Noeul is released under the [MIT License](LICENSE).
