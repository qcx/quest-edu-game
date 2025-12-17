from PIL import Image
import os

def remove_white_bg(image_path):
    try:
        img = Image.open(image_path).convert("RGBA")
        datas = img.getdata()

        newData = []
        for item in datas:
            # Se o pixel for branco (ou muito próximo de branco), torna transparente
            if item[0] > 240 and item[1] > 240 and item[2] > 240:
                newData.append((255, 255, 255, 0))
            else:
                newData.append(item)

        img.putdata(newData)
        img.save(image_path, "PNG")
        print(f"Fundo removido de: {image_path}")
    except Exception as e:
        print(f"Erro ao processar {image_path}: {e}")

sprites_dir = "/home/ubuntu/na-boa-game/client/public/images/sprites"
sprites = ["body_lift.png", "body_run.png", "body_pushup.png", "body_idle.png"]

for sprite in sprites:
    remove_white_bg(os.path.join(sprites_dir, sprite))
