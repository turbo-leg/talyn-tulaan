# The board of the promo: python3 promo/board.py <folder with p1.jpg ... p9.jpg, p7b.jpg> <board.jpg>
from still import *
C = [('Салхи үлээж байвал мангас унтана.', 'While the wind blows, the monster sleeps.'), ('Газрын гүнд, есөн тугийн доор.', 'Deep in the earth, under nine banners.'),
     ('Нэг шөнө хэн нэгэн зангилааг нь тайлжээ.', 'One night, somebody untied the knots.'), ('Салхи зогсов. Адуу зогсов. Гал бөхөв.', 'The wind stops. The horses stop. The fires go out.'),
     ('Мангас сэрлээ.', 'The monster wakes.'), ('Би тэр тугийг сахидаг байсан.', 'I was the one guarding them.'), ('Хялгас бүрийн төлөө нэг тулаан.', 'One fight for every hair.'),
     ('Туг бүрэн боллоо.', 'The banner is whole.'), ('Салхи ирлээ. Гэхдээ хэн тайлсан бэ?', 'The wind is back. But who untied them?')]
if __name__ == '__main__':
    d, out = sys.argv[1:3]; pic = lambda i: 'data:image/jpeg;base64,' + base64.b64encode(open(f'{d}/{i}.jpg', 'rb').read()).decode()
    H = ''.join(f'<div><div class=i style="background-image:url({pic(f"p{n + 1}")})"><b>{n + 1}</b>{"<s style=background-image:url(" + pic("p7b") + ")></s>" if n == 6 else ""}</div><h2>{m}</h2><h3>{e}</h3></div>' for n, (m, e) in enumerate(C))
    with sync_playwright() as p:
        b = p.chromium.launch(); q = b.new_page(viewport=dict(width=1920, height=1370))
        q.set_content(f"""<style>*{{margin:0;box-sizing:border-box}}body{{background:#14110f;color:#f6ead2;padding:28px;width:1920px}}.g{{display:grid;grid-template-columns:repeat(3,1fr);gap:28px 22px}}.i{{aspect-ratio:16/9;background-size:cover;position:relative;border-radius:6px}}
b{{position:absolute;left:0;top:0;background:#c2332a;color:#fff;font:800 34px 'Sofia Sans Semi Condensed';width:54px;height:54px;line-height:54px;text-align:center;border-radius:6px 0 6px 0}}s{{position:absolute;right:10px;bottom:10px;width:36%;aspect-ratio:16/9;background-size:cover;border:3px solid #f6ead2;border-radius:4px}}
h2{{font:800 32px/1.15 'Sofia Sans Semi Condensed';margin-top:13px}}h3{{font:600 25px/1.2 'Sofia Sans Semi Condensed';color:#f3c14b;margin-top:4px}}</style><div class=g>{H}</div>""")
        fonts(q); q.wait_for_timeout(600); q.screenshot(path=out, full_page=True, type='jpeg', quality=93); b.close()
