# The 10,000

Build me an iPhone and Android app for The 10,000 (native mobile app with Expo), per this brief:

I want to build The 10,000, a web app for sneaker buyers who have the problem of wanting a pair that is truly their own and connected to a city, while today's city editions are the same for everyone who buys them. Today they solve it with limited editions made for one city at a time (like adidas City of Seoul). The 10,000 helps them find their own one-of-10,000 Nike Air Force 1 Low — a unique combination of capital, pattern and colourway, with its own name and story, that no one else has.

Happy path:
1. Input: The buyer chooses a capital (Stockholm, Kyiv, Seoul, Nairobi or Mexico City), types a 4-digit ID, or presses "Random".
2. Step: The ID is decoded into capital, pattern and colourway: always the same shoe for the same ID, never a duplicate (Rule)
3. Step: The shoe's name and one-line story are built from fixed templates (Rule)
4. Step: The buyer compares two pairs side by side and picks the one they like (You)
5. Output: A shoe passport: the shoe visual, ID, local city name, name, story, pattern, colourway and symbol, with a shareable link to that exact pair.

Main functionality:
- ID rule "ABCD" (0000–9999): AB = capital, C = pattern, D = colourway.
- Patterns: 0 Stripes, 1 Dots, 2 Topography, 3 Waves, 4 Grid, 5 Diamonds, 6 Splatter, 7 City noise, 8 Check, 9 Gradient.
- Colourway D: material = floor(D/2) → Leather, Suede, Canvas, Mesh, Reflective; D%2 = 0 → white base + accent overlays, 1 → accent base + white overlays.
- Name: "{Capital} {Symbol} · {CD}/100". Story: "Born in {Capital}, carrying its {symbol}, it moves {quality} to a {rhythm} rhythm."
- Capitals (ID · name · local name · symbol · accent):
  00 Stockholm · Stockholm · Three crowns · #1F3A68
  29 Kyiv · Київ · Chestnut leaf · #F5C518
  31 Seoul · 서울 · Magpie · #4FA38A
  70 Nairobi · Nairobi · Matatu bus · #E63946
  82 Mexico City · Ciudad de México · Axolotl · #E4007C
- Shoe visual: SVG side view of an Air Force 1 Low (toe left) whose zones change with the ID: base panels, overlays with the pattern, heel tab with the local name, lace tag with "#ID", white midsole with "AIR".
- Compare page: two shoes and passports side by side with a "Random pair" button and a "Pick this pair" button that saves the choice as "My pair" in the browser.
- No AI, no login, no payments, no backend.

Design guidelines:
Colours: #1A1714 (charcoal), #CDE05F (acid lime accent), #EEECE7 (paper background)
References: my Figma plan https://www.figma.com/design/xh4gfB6FOmkxY7OcquXyJX/AI-Nike-brief · adidas Superstar "Seoul" (Hangul name on the tongue, embroidered symbol) https://houseofheat.co/adidas/adidas-superstar-seoul-ji0108
Style: Swiss, editorial, minimal, premium, lots of white space, bold numbers, Archivo font

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6acf58eb-513b-415b-993c-aa5bafe13b97).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
