# 🎨 Convite — Miguel faz 11!

Convite digital premium para o aniversário de 11 anos do Miguel, com tema de Artes.
Feito em React + Vite, com fontes self-hosted (Fontsource), animações em CSS/Canvas
e foco total na experiência mobile (WhatsApp).

## Festa

- **Data:** terça-feira, 18 de agosto de 2026 · 19h
- **Local:** Station Pizza Burger — Rua Alferes Paulo Saldanha, 1161
- **Confirmação:** botão abre o WhatsApp (wa.me) com mensagem pronta

## Rodar localmente

```bash
npm install
npm run dev
```

## Publicar

```bash
npm run build
```

A pasta `dist/` é 100% estática — pode ser publicada em Vercel, Netlify, Cloudflare
Pages, etc. Depois do deploy, vale trocar o `og:image` no `index.html` para a URL
absoluta do site (ex.: `https://seusite.com/miguel-hero.jpg`) para a prévia da foto
aparecer no WhatsApp.

## Detalhes de implementação

- Confetes em `<canvas>` (disparo na abertura e ao confirmar presença)
- Contagem regressiva ao vivo até 18/08/2026 19:00 (fuso de Manaus)
- Scroll reveal com IntersectionObserver + parallax leve
- Microinterações: ripple nos botões, hover nos cards, som "pop" sutil no RSVP
- Respeita `prefers-reduced-motion`
# convite-miguel
