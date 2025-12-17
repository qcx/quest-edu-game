from PIL import Image, ImageDraw
import os

def remove_background_floodfill(input_path, output_path):
    try:
        img = Image.open(input_path).convert("RGBA")
        width, height = img.size
        
        # Create a mask initialized to 0 (transparent)
        # We will mark the background pixels
        # Top-left corner
        ImageDraw.floodfill(img, (0, 0), (0, 0, 0, 0), thresh=50)
        
        # Also try other corners if the background is not uniform or connected
        ImageDraw.floodfill(img, (width-1, 0), (0, 0, 0, 0), thresh=50)
        ImageDraw.floodfill(img, (0, height-1), (0, 0, 0, 0), thresh=50)
        ImageDraw.floodfill(img, (width-1, height-1), (0, 0, 0, 0), thresh=50)
        
        img.save(output_path, "PNG")
        print(f"Processed {input_path} with floodfill")
    except Exception as e:
        print(f"Error processing {input_path}: {e}")

sprites_dir = "/home/ubuntu/na-boa-game/client/public/images/sprites"
files = [
    "hero_lucas.png",
    "hero_pamela.png",
    "hero_jordania.png",
    "hero_stefani.png",
    "hero_kaique.png"
]

for f in files:
    path = os.path.join(sprites_dir, f)
    if os.path.exists(path):
        remove_background_floodfill(path, path)
    else:
        print(f"File not found: {path}")
