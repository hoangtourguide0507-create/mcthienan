// Cấu hình Tailwind (chuyển từ tailwind.config inline trong index.html).
// Build lại sau khi sửa class trong index.html — xem tailwind/README.md
module.exports = {
  content: ['./index.html', './content.json'],
  theme: {
    extend: {
      colors: {
        luxury: {
          bg: '#FBF3F6',           /* Pearl White */
          card: '#FFFFFF',         /* Pure White */
          gold: '#B08D57',         /* Bronze Gold */
          goldHover: '#95773F',
          roseDust: '#D8B4A0',     /* Rose Dust */
          blush: '#D5A9B8',        /* Bright Pearl Rose (secondary accent) */
          blushDeep: '#C3839B',    /* Bright Rose (primary accent) */
          blushSoft: '#F7E7ED',    /* Pearl Pink Wash */
          textDark: '#241C1E',     /* Rich Charcoal */
          textMuted: '#7A6870',    /* Warm Rose Taupe (darkened for readability) */
          border: '#F0DEE5'
        }
      },
      fontFamily: {
        heading: ['"Cormorant Garamond"', '"Times New Roman"', 'serif'],
        body: ['Manrope', 'sans-serif'],
        script: ['Manrope', 'sans-serif']
      }
    }
  }
}
