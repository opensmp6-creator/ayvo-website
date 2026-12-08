from PIL import Image, ImageFilter, ImageOps

src = Image.open("public/images/logo.webp").convert("RGB")
w, h = src.size

# the attachment is a screenshot crop: neutralise the coloured corner frame,
# then blank the outer ring so only the mark survives
grey = ImageOps.grayscale(src)
lum = grey.point(lambda v: 0 if v < 10 else min(255, int((v - 10) * 1.3)))
px = lum.load()
ring = 14
for y in range(h):
    for x in range(w):
        if x < ring or y < ring or x >= w - ring or y >= h - ring:
            px[x, y] = 0

bbox = lum.getbbox()
print("bbox", bbox)
alpha = lum.crop(bbox)
base = grey.crop(bbox)

scale = 8
size = (base.width * scale, base.height * scale)
base = base.resize(size, Image.LANCZOS)
alpha = alpha.resize(size, Image.LANCZOS)
out = Image.merge("RGBA", (base, base, base, alpha))
out = out.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
out.save("public/images/logo-mark.png")
print("mark", out.size)

side = 512
icon = Image.new("RGB", (side, side), (0, 0, 0))
fit = 400
ratio = min(fit / out.width, fit / out.height)
resized = out.resize((int(out.width * ratio), int(out.height * ratio)), Image.LANCZOS)
icon.paste(resized, ((side - resized.width) // 2, (side - resized.height) // 2), resized)
icon.save("public/images/logo-icon.png")
print("icon", icon.size)
