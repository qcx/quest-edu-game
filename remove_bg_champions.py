from PIL import Image
import os

def remove_background(input_path, output_path):
    try:
        img = Image.open(input_path).convert("RGBA")
        datas = img.getdata()
        new_data = []
        
        # Detect background color (assuming top-left pixel is background)
        bg_color = datas[0]
        threshold = 30
        
        for item in datas:
            # Check if pixel is close to background color
            if all(abs(item[i] - bg_color[i]) < threshold for i in range(3)):
                new_data.append((255, 255, 255, 0))  # Transparent
            else:
                new_data.append(item)
                
        img.putdata(new_data)
        img.save(output_path, "PNG")
        print(f"Processed {input_path}")
    except Exception as e:
        print(f"Error processing {input_path}: {e}")

sprites_dir = "/home/ubuntu/na-boa-game/client/public/images/sprites"
files = ["champion_lift.png", "champion_run.png", "champion_pushup.png"]

for f in files:
    remove_background(os.path.join(sprites_dir, f), os.path.join(sprites_dir, f))
