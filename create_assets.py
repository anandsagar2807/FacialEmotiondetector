"""
Create assets for the Facial Expression Recognition project
"""
import os

# Create SVG favicon
svg_content = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea"/>
      <stop offset="100%" style="stop-color:#764ba2"/>
    </linearGradient>
  </defs>
  <circle cx="50" cy="50" r="45" fill="url(#gradient)"/>
  <circle cx="35" cy="40" r="6" fill="white"/>
  <circle cx="65" cy="40" r="6" fill="white"/>
  <path d="M 30 60 Q 50 80 70 60" stroke="white" stroke-width="5" fill="none" stroke-linecap="round"/>
</svg>'''

# Save SVG
svg_path = os.path.join(os.path.dirname(__file__), 'frontend', 'public', 'emotion.svg')
with open(svg_path, 'w', encoding='utf-8') as f:
    f.write(svg_content)
print(f'Created: {svg_path}')

print('Assets created successfully!')