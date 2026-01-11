# Menu Item Images

## 📁 Location
All menu item images should be placed in this directory: `frontend/public/images/`

## 📝 Image Naming Convention

Use lowercase, hyphenated filenames:
- ✅ `americano.jpg`
- ✅ `mint-tea.jpg`
- ✅ `chocolate-cake.jpg`
- ❌ `Americano.jpg` (case-sensitive)
- ❌ `mint_tea.jpg` (use hyphens)

## 🖼️ Supported Image Formats
- `.jpg` / `.jpeg`
- `.png`
- `.webp`

## 📋 Image Mapping

The following images are expected for menu items:

### Coffee
- `americano.jpg` - Americano coffee
- `espresso.jpg` - Espresso
- `latte.jpg` - Latte
- `cappuccino.jpg` - Cappuccino
- `macchiato.jpg` - Macchiato
- `mocha.jpg` - Mocha

### Tea
- `mint-tea.jpg` - Mint tea
- `lemon-tea.jpg` - Lemon tea
- `rooibos-tea.jpg` - Rooibos tea
- `jasmine-tea.jpg` - Jasmine tea
- `ginger-tea.jpg` - Ginger tea
- `tea.jpg` - Generic tea

### Desserts
- `waffle.jpg` - Waffles
- `pancake.jpg` - Pancakes
- `tiramisu.jpg` - Tiramisu
- `cheesecake.jpg` - Cheesecake
- `chocolate-cake.jpg` - Chocolate cake
- `brownie.jpg` - Brownies
- `donut.jpg` - Donuts

## 🔗 Database Setup

In your database, set the `image_url` field to one of:
- Full path: `/images/americano.jpg`
- Filename only: `americano.jpg` (will be normalized automatically)

## ✅ Verification

After adding images:
1. Restart Vite dev server
2. Check browser console for `[MenuItemCard]` logs
3. Verify images load in menu cards
4. Check Network tab for any 404 errors

