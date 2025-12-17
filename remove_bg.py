from PIL import Image

def remove_black_background(input_path, output_path):
    img = Image.open(input_path)
    img = img.convert("RGBA")
    datas = img.getdata()

    newData = []
    for item in datas:
        # Se o pixel for preto (ou muito próximo de preto), torna-o transparente
        if item[0] < 10 and item[1] < 10 and item[2] < 10:
            newData.append((0, 0, 0, 0))
        else:
            newData.append(item)

    img.putdata(newData)
    img.save(output_path, "PNG")
    print(f"Imagem salva em {output_path}")

if __name__ == "__main__":
    remove_black_background(
        "/home/ubuntu/na-boa-game/client/public/images/logo_na_boa_solid.png",
        "/home/ubuntu/na-boa-game/client/public/images/logo_na_boa.png"
    )
