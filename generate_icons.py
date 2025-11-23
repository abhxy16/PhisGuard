#!/usr/bin/env python3
"""
Generate resized icons for PhishGuard Defender Chrome Extension
"""

from PIL import Image
import os

def resize_icon(input_path, output_dir, sizes):
    """Resize icon to multiple sizes"""
    try:
        # Open the original image
        img = Image.open(input_path)
        
        # Convert to RGBA if not already
        if img.mode != 'RGBA':
            img = img.convert('RGBA')
        
        # Create output directory if it doesn't exist
        os.makedirs(output_dir, exist_ok=True)
        
        # Generate icons at different sizes
        for size in sizes:
            resized = img.resize((size, size), Image.Resampling.LANCZOS)
            output_path = os.path.join(output_dir, f'icon{size}.png')
            resized.save(output_path, 'PNG')
            print(f'✓ Created {output_path}')
        
        print('\n✅ All icons generated successfully!')
        return True
        
    except Exception as e:
        print(f'❌ Error: {e}')
        return False

if __name__ == '__main__':
    input_icon = 'icons/icon128.png'
    output_dir = 'icons'
    sizes = [16, 32, 128]
    
    resize_icon(input_icon, output_dir, sizes)
