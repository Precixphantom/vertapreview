# Styling guide for Omolade and Mary

1. Wrap your page in `<main className="page">`.
2. Use the shared pieces in `src/components`: `Button`, `TextField`, `PasswordField`, `Loading`, `ErrorBox`.
   A link that should look like a button: `<Link className="button" to="/courses">`.
3. Never type a colour (like `#ffffff` or `white`) in your files. Use a name from `src/theme/tokens.css`,
   for example `color: var(--muted)` or `background: var(--card)`.
4. Put your own styles in a CSS file inside your own folder, with class names that start with your page name.
5. Do not edit the shared files. Ask Precious.
6. Before you push: `npm run lint`, `npm run build`, then look at your page on a phone sized screen.
