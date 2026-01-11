# 📸 Image Filename Guide

## How to Save Your Images

Based on the images you have, here's the exact filename mapping:

### ☕ Coffee Images

| Image Description | Save As |
|------------------|---------|
| Clear glass mug with dark coffee, light brown crema | `americano.jpg` |
| Double-walled espresso cup with dark espresso, golden crema | `espresso.jpg` |
| White ceramic cup with latte, rosetta art, coffee beans | `latte.jpg` |
| White ceramic cup with cappuccino, latte art | `cappuccino.jpg` |
| Clear plastic cup with iced coffee, layered drink | `mocha.jpg` or `iced-coffee.jpg` |

### 🍵 Tea Images

| Image Description | Save As |
|------------------|---------|
| White teacup with jasmine flowers and leaves | `jasmine-tea.jpg` |
| White teacup with mint sprig and ginger root | `mint-tea.jpg` or `ginger-tea.jpg` |
| Clear glass teacup with dark amber tea, tea leaves | `tea.jpg` |
| White ceramic teacup with amber tea, golden spoon | `lemon-tea.jpg` or `tea.jpg` |

### 🍰 Dessert Images

| Image Description | Save As |
|------------------|---------|
| Stack of brownies, dark brown, crumbly | `brownie.jpg` |
| Slice of strawberry cheesecake with strawberries | `cheesecake.jpg` |
| Slice of chocolate cake with chocolate shavings | `chocolate-cake.jpg` |
| Stack of three frosted donuts with sprinkles | `donut.jpg` |
| Stack of waffles with raspberries and syrup | `waffle.jpg` |
| Stack of pancakes with butter and maple syrup | `pancake.jpg` |
| Glass with tiramisu layers | `tiramisu.jpg` |

## 📁 Save Location

**ALL images must be saved to:**
```
frontend/public/images/
```

## ✅ Naming Rules

1. **Lowercase only**: `americano.jpg` ✅ (NOT `Americano.jpg` ❌)
2. **Use hyphens**: `mint-tea.jpg` ✅ (NOT `mint_tea.jpg` ❌)
3. **Standard extensions**: `.jpg`, `.jpeg`, or `.png`
4. **No spaces**: `chocolate-cake.jpg` ✅ (NOT `chocolate cake.jpg` ❌)

## 🔍 Quick Checklist

After saving images, verify:

- [ ] All files are in `frontend/public/images/`
- [ ] All filenames are lowercase
- [ ] All filenames use hyphens (not underscores or spaces)
- [ ] File extensions are `.jpg`, `.jpeg`, or `.png`
- [ ] Test in browser: `http://localhost:5173/images/americano.jpg`

## 🎯 Priority Images

If you have limited images, prioritize these common menu items:

1. `americano.jpg` - Americano coffee
2. `latte.jpg` - Latte
3. `cappuccino.jpg` - Cappuccino
4. `waffle.jpg` - Waffle
5. `tiramisu.jpg` - Tiramisu
6. `mint-tea.jpg` - Mint tea

## 🐛 Troubleshooting

**Image still not showing?**

1. Check filename matches exactly (case-sensitive!)
2. Verify file is in `frontend/public/images/`
3. Restart Vite dev server
4. Clear browser cache (Ctrl+Shift+R)
5. Check browser console for errors
6. Test direct URL: `http://localhost:5173/images/filename.jpg`

