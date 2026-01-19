
# Local Threads — Static Storefront

A ready-to-use, professional, clean static website for a local clothing store. Open `index.html` in your browser. No setup needed.

## Pages
- `index.html` — Home with hero, featured products
- `shop.html` — Shop with category filters and search (client-side)
- `about.html` — About us
- `contact.html` — Contact form (mailto)
- `cart.html` — Shopping cart (localStorage)
- `checkout.html` — Checkout with address form (demo)
- `thank-you.html` — Order confirmation

## Features
- Responsive design (mobile/tablet/desktop)
- Client-side cart using `localStorage`
- 12 sample products with images generated locally
- No external dependencies (works offline)

## Optional: Local server
For best results (routing and some browser security rules), you can serve the folder locally:

Python 3:
```bash
python -m http.server 8000
```
Then visit http://localhost:8000

## Customize (optional)
- Edit brand name/logo in `assets/img/logo.png` and `<title>` tags
- Update products in `assets/js/products.js`
- Theme colors in `assets/css/styles.css`
