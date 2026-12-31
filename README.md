# swatchstar

A simple, playful color palette maker. Build a palette of 2 to 10 colors, see them together as stars or squares, and grab the hexcodes or a picture when you're done.

**[Try it live](https://rainbow-swatches.vercel.app)**

![swatchstar showing six blue star swatches with their hexcodes below](docs/palette.png)

## Features

- **Palette background:** the starry gradient behind the app is made from your own colors.
- **Add colors:** each new color is a slightly darker shade of the last, so you can build a monochromatic palette by pressing **+**.
- **Edit colors:** click a swatch to open the color picker beside your palette and preview changes live. You can also type a hexcode or, in browsers that support it, pick a color from your screen.
- **Reorder and delete:** drag swatches to rearrange them, or drop one on the trashcan to delete it. This works by touch too.
- **Hexcodes:** press the magnifying glass to show the hexcode for every color.
- **Stars or squares:** switch shapes for a more playful or more professional look.
- **Save a picture:** download your palette as a PNG, with or without hexcodes. Choose wide (1920 × 1080), compact (1080 × 1920) or a single-row banner (1584 × 396).
- **Remembers your palette:** your colors and shape are saved in your browser, so they're there when you come back. There's no account, and nothing is uploaded.

![The color picker open beside the swatches](docs/color-picker.png)

## Run it locally

You'll need [Node.js](https://nodejs.org) 20.9 or newer, which includes npm, and [Git](https://git-scm.com).

1. Clone the repository and go into its folder:

   ```bash
   git clone https://github.com/Eliotpearsonjr/rainbow-swatches.git
   cd rainbow-swatches
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the address it prints, usually <http://localhost:5173>.

The page updates as you edit the code. Press `Ctrl+C` in the terminal to stop the server.

## Scripts

| Command             | What it does                                       |
| ------------------- | -------------------------------------------------- |
| `npm run dev`       | Starts the development server                      |
| `npm run build`     | Builds the app for production into `dist/`         |
| `npm run preview`   | Serves the production build locally, to check it   |
| `npm run lint`      | Checks the code with ESLint                        |
| `npm run typecheck` | Checks the types with TypeScript                   |

## Built with

- [React](https://react.dev) and [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Lucide](https://lucide.dev) icons

## Project structure

```text
src/
├── App.tsx        Main screen and palette state
├── components/    Swatches, color picker, menus and background
├── hooks/         Shared React hooks
├── lib/           Color math, layout, saving and picture export
└── assets/        Star shape and font
```

## Contributing

Suggestions and bug reports are welcome in the [issues](https://github.com/Eliotpearsonjr/rainbow-swatches/issues). To make a change, create a branch, check that `npm run lint`, `npm run typecheck` and `npm run build` all pass, then open a pull request.

## Credits

The [Quicksand](https://fonts.google.com/specimen/Quicksand) font is used under the [SIL Open Font License](src/assets/fonts/OFL.txt).
