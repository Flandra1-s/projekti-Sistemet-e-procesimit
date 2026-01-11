# 🖼️ Vendosja e Fotove në Menu

## 📍 Lokacioni i Fotove

**Të gjitha fotot duhet të vendosen në:**
```
frontend/public/images/
```

## 📝 Emërtimi i Fotove

Përdorni emra me shkronja të vogla dhe me vizë:
- ✅ `americano.jpg`
- ✅ `latte.jpg`
- ✅ `mint-tea.jpg`
- ✅ `chocolate-cake.jpg`
- ❌ `Americano.jpg` (case-sensitive)
- ❌ `mint_tea.jpg` (përdorni vizë)

## 🗂️ Lista e Fotove të Nevojshme

### Kafe (Coffee)
- `americano.jpg` - Americano
- `espresso.jpg` - Espresso
- `latte.jpg` - Latte
- `cappuccino.jpg` - Cappuccino
- `macchiato.jpg` - Macchiato
- `mocha.jpg` - Mocha

### Çaj (Tea)
- `mint-tea.jpg` - Çaj me mentë
- `lemon-tea.jpg` - Çaj me limon
- `rooibos-tea.jpg` - Çaj Rooibos
- `jasmine-tea.jpg` - Çaj me jasemin
- `ginger-tea.jpg` - Çaj me xhenxhefil
- `tea.jpg` - Çaj i përgjithshëm

### Ëmbëlsira (Desserts)
- `waffle.jpg` - Waffle
- `pancake.jpg` - Pancake
- `tiramisu.jpg` - Tiramisu
- `cheesecake.jpg` - Cheesecake
- `chocolate-cake.jpg` - Torta me çokollatë
- `brownie.jpg` - Brownie
- `donut.jpg` - Donut

## 🔧 Si të Vendosni Fotot

1. **Kopjoni fotot në folder:**
   ```
   frontend/public/images/
   ```

2. **Sigurohuni që emrat përputhen:**
   - Kontrolloni emrin e artikullit në menu
   - Përdorni emrin e përputhshëm për foton

3. **Rinisni serverin:**
   ```bash
   # Stop server (Ctrl+C)
   npm run dev
   ```

## ✅ Verifikimi

1. Hapni browser console (F12)
2. Shikoni për logs: `[MenuItemCard] Item: "..." → Image: ...`
3. Kontrolloni Network tab për 404 errors
4. Fotot duhet të shfaqen në menu cards

## 🐛 Troubleshooting

**Nëse fotot nuk shfaqen:**

1. **Kontrolloni lokacionin:**
   - Duhet të jenë në `frontend/public/images/`
   - JO në `frontend/src/assets/`

2. **Kontrolloni emrin:**
   - Emri i file-it duhet të përputhet me artikullin
   - Përdorni lowercase dhe vizë

3. **Kontrolloni format:**
   - `.jpg`, `.jpeg`, `.png`, ose `.webp`
   - Sigurohuni që file-i ekziston

4. **Rinisni serverin:**
   - Vite duhet të rikthejë file-et e reja

5. **Kontrolloni console:**
   - Shikoni për error messages
   - Verifikoni rrugën e imazhit

## 📋 Shembull

Nëse keni një artikull "Americano" në menu:
- Foto: `frontend/public/images/americano.jpg`
- Në database (opsionale): `image_url = '/images/americano.jpg'` ose `'americano.jpg'`

Sistemi do të gjejë automatikisht foton bazuar në emrin e artikullit!

