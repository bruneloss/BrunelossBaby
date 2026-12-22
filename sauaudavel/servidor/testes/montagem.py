# Junta as imagens de uma pasta numa só e escreve no log, para conferir o teste sem baixar anexos.
import base64, glob, io, re, sys
from PIL import Image
pasta, larg, nome = sys.argv[1], int(sys.argv[2]), sys.argv[3]
fs = sorted(glob.glob(pasta + "/*.*g"), key=lambda f: [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", f)])
ims = [Image.open(f).convert("RGB") for f in fs]
ims = [i.resize((larg, i.height * larg // i.width)) for i in ims]
if ims:
    col = 6; alt = max(i.height for i in ims); lin = -(-len(ims) // col)
    m = Image.new("RGB", (min(col, len(ims)) * (larg + 8), lin * (alt + 8)), "red")
    for k, i in enumerate(ims): m.paste(i, (k % col * (larg + 8), k // col * (alt + 8)))
    b = io.BytesIO(); m.save(b, "JPEG", quality=72); t = base64.b64encode(b.getvalue()).decode()
    print("INICIO-" + nome); [print(t[i:i + 4000]) for i in range(0, len(t), 4000)]; print("FIM-" + nome)
