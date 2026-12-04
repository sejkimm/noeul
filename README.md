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

- v1.0.0: Initial release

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
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sejkimm/noeul@1/web/noeul.css">
<script src="https://cdn.jsdelivr.net/gh/sejkimm/noeul@1/web/noeul.js" defer></script>
```

`@1` follows the latest 1.x release. Use `@1.0.0` to pin one version.

`noeul.js` is optional. It highlights the table-of-contents link of the section being read, and adds a copy button to every `<pre>` block. Skip a block with `<pre data-no-copy>`, or the whole page with `<body data-no-copy>`.

Figures drawn black on white, such as paper-style SVGs or matplotlib plots, take the theme's colors inside `<figure class="ink">`.

The theme follows the OS. Force it with `<html data-theme="light|dark">`.

## License

- `claude-desktop/hooks/make-colors.js` and `make-colors.d.ts` are Anthropic's theme helper for Claude Code mods
- [Source Serif 4](https://github.com/adobe-fonts/source-serif) by Adobe, SIL Open Font License 1.1
- [IBM Plex Mono](https://github.com/IBM/plex) by IBM, SIL Open Font License 1.1
- [Pretendard](https://github.com/orioncactus/pretendard) by Kil Hyung-jin, SIL Open Font License 1.1
- Accent colors derived from the [Color Hunt palette](https://colorhunt.co/palette/fcf8e8d4e2d4ecb390df7861) #FCF8E8 #D4E2D4 #ECB390 #DF7861

Noeul is released under the [MIT License](LICENSE).
