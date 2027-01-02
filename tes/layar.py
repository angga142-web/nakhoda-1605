"""Main satu putaran penuh di browser tanpa kepala dan simpan gambarnya ke hasil/layar/.

Butuh: pip install playwright && playwright install chromium
Jalankan dari akar repo: python3 tes/layar.py
THREE_LOKAL=/path/three.min.js dipakai kalau CDN tidak bisa dijangkau.
"""
import asyncio, functools, http.server, os, pathlib, threading
from playwright.async_api import async_playwright

AKAR = pathlib.Path(__file__).resolve().parent.parent
GAMBAR = AKAR / "hasil" / "layar"; GAMBAR.mkdir(parents=True, exist_ok=True)
KOTA = ["Banten", "Gresik", "Banjarmasin", "Makassar", "Banda", "Palembang", "Aceh"]

class Diam(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

async def gagal_dan_mendatar(b, url):
    """Tanpa Three.js duel harus kembali ke pilihan, dan di HP mendatar panel harus tetap kelihatan."""
    pg = await b.new_page(viewport={"width": 740, "height": 340})
    await pg.route("**/three.min.js", lambda r: r.abort())
    await pg.goto(url, wait_until="domcontentloaded"); await pg.click("[data-a=baru]"); await pg.click("[data-a=tutup]"); await pg.wait_for_timeout(500)
    assert await pg.locator("#asih .balon").count() == 1, "saran Asih tidak muncul"
    await pg.click('#nav [data-a="tab:pasar"]')
    assert (await pg.locator("#isi").bounding_box())["height"] > 90, "panel hilang di posisi mendatar"
    await pg.screenshot(path=str(GAMBAR / "12-mendatar.png"))
    await pg.evaluate("() => { const { g, G, gambar } = nakhoda; G.berangkat(g, 'Makassar'); g.laut.rencana = [{ pada: 0, jenis: 'perompak' }]; g.jam -= G.HARI_NYATA; gambar(); }")
    await pg.wait_for_function("!!nakhoda.g.soal", timeout=60000); await pg.click('[data-a="soal:duel"]')
    await pg.wait_for_function("!document.getElementById('duel')", timeout=20000)
    assert await pg.evaluate("!!nakhoda.g.soal"), "pilihan hilang setelah duel gagal dimuat"

async def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Diam, directory=str(AKAR / "tampilan")))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    galat = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 390, "height": 780})
        pg.on("pageerror", lambda e: galat.append(str(e)))
        if os.environ.get("THREE_LOKAL"):
            async def lokal(r): await r.fulfill(path=os.environ["THREE_LOKAL"], content_type="text/javascript")
            await pg.route("**/three.min.js", lokal)
        foto = lambda n: pg.screenshot(path=str(GAMBAR / f"{n}.png"))

        async def pilih(kota):
            """Buka peta, geser sampai pelabuhannya kelihatan seperti pemain, lalu ketuk."""
            await pg.click('#rute [data-a="atas:peta"]'); await pg.wait_for_timeout(900)
            k = await pg.locator("#peta").bounding_box(); w, h = k["width"], k["height"]
            for _ in range(12):
                x, y = await pg.evaluate("k => nakhoda.peta.letak(k)", kota); dx = 40 - x if x < 40 else w - 40 - x if x > w - 40 else 0; dy = 60 - y if y < 60 else h - 30 - y if y > h - 30 else 0
                if not dx and not dy: break
                a, b = k["x"] + w / 2, k["y"] + h / 2; await pg.mouse.move(a, b); await pg.mouse.down(); await pg.mouse.move(a + max(-w * .4, min(w * .4, dx)), b + max(-h * .4, min(h * .4, dy)), steps=4); await pg.mouse.up(); await pg.wait_for_timeout(60)
            await pg.mouse.click(k["x"] + x, k["y"] + y)

        async def kejadian(jenis):
            await pg.evaluate("j => { nakhoda.g.laut.rencana = [{ pada: 0, jenis: j }]; }", jenis)
            await pg.evaluate("() => { nakhoda.g.jam -= nakhoda.G.HARI_NYATA; }"); await pg.wait_for_function("!!nakhoda.g.soal", timeout=60000)

        await pg.goto(f"http://127.0.0.1:{srv.server_port}/index.html", wait_until="domcontentloaded"); await pg.wait_for_timeout(700); await foto("01-awal")
        await pg.click("[data-a=baru]"); await pg.wait_for_timeout(300); await foto("02-asih"); await pg.click("[data-a=tutup]"); await pg.wait_for_function("document.querySelectorAll('#geladak .siap').length === 4", timeout=30000); await pg.wait_for_timeout(1500); await foto("02-dermaga")
        bekal = await pg.evaluate("nakhoda.g.bekal"); await pg.evaluate("document.querySelector('[data-a=\"biota:0\"]').click()"); assert await pg.evaluate("nakhoda.g.bekal") == bekal + 2, "tangkapan tidak masuk bekal"; await pg.wait_for_timeout(300); assert not await pg.locator('[data-a="biota:0"]').is_visible(), "rombongan yang ditangkap masih ada"
        await pg.click('[data-a="alat:lapak"]'); assert await pg.evaluate("nakhoda.g.uang") == 603, "hasil lapak tidak masuk kas"; await pg.click('[data-a="alat:lapak"]'); await pg.wait_for_timeout(300); await foto("02-geladak"); await pg.click('[data-a="naikAlat:jala"]'); assert await pg.evaluate("nakhoda.g.geladak.tingkat.jala") == 2, "jala tidak naik tingkat"; await pg.click("#tirai [data-a=tutup]")
        await pg.click("#ganti"); await pg.wait_for_timeout(600); await foto("02-pelabuhan")
        assert await pg.locator("#papan button").count() == 4, "papan nama bangunan kurang"
        assert await pg.evaluate("document.getElementById('app').classList.contains('tiga')"), "latar kota belum 3D"
        await pg.click("#jaga"); await pg.wait_for_timeout(300); await foto("02-angga"); assert await pg.locator("#tirai .sosok.jaga").count() == 1, "laporan Angga tidak terbuka"; await pg.click("#tirai [data-a=tutup]")
        await pg.click('#nav [data-a="atas:kabin"]'); await pg.wait_for_timeout(500); await foto("02-kabin"); await pg.click('#nav [data-a="atas:kota"]')
        for kota in KOTA:
            if kota == "Gresik": continue
            await pilih(kota); await pg.wait_for_timeout(120); assert kota in await pg.locator("#rute").inner_text(), f"{kota} tidak bisa diketuk di peta"
            if kota == "Aceh": await foto("03-peta-aceh")
            await pg.click('#nav [data-a="atas:kota"]')
        await pilih("Makassar"); await pg.wait_for_timeout(300); await foto("03-peta"); await pg.click('#rute [data-a="tab:pasar"]'); await pg.click('[data-a="barang:beras"]'); await pg.wait_for_timeout(200); await foto("03-pasar")
        await pg.click("[data-a=laksana]")
        assert await pg.locator("[data-a=berangkat]").count() == 0, "tidak boleh ada tombol Berlayar di pasar"
        await pg.click('#nav [data-a="tab:palka"]'); await pg.wait_for_timeout(300); await foto("03-palka"); assert "Beras" in await pg.locator("#isi").inner_text(), "barang yang dibeli tidak ada di menu Palka"
        await pg.click("#menu"); await pg.click("[data-a=nama]"); await pg.fill("#nama-asih", "Ratna <b>Sari"); await pg.fill("#nama-angga", ""); await foto("03-nama"); await pg.click("[data-a=simpanNama]"); await pg.click('#nav [data-a="atas:kota"]')
        await pg.click("#asih .muka"); assert await pg.locator("#tirai h2").inner_text() == "Ratna <b>Sari", "nama baru tidak dipakai"; await pg.click("#tirai [data-a=tutup]")
        await pg.click("#jaga"); assert await pg.locator("#tirai h2").inner_text() == "Angga Wirayuda", "nama kosong harus kembali ke nama awal"; await pg.click("#tirai [data-a=tutup]")
        for i, t in enumerate(["kapal", "kontrak", "kedai", "catatan", "gelar", "surat", "neraca", "capai", "legenda"]):
            if t in ("catatan", "gelar", "surat", "neraca", "capai", "legenda"): await pg.click('#nav [data-a="atas:kabin"]'); await pg.wait_for_timeout(400); await pg.click(f'#papan [data-a="tab:{t}"]')
            else: await pg.click(f'#nav [data-a="tab:{t}"]')
            await pg.wait_for_timeout(300); await foto(f"{4 + i:02}-{t}")
        await pg.click('#nav [data-a="atas:kota"]')
        assert await pg.locator("[data-a=berangkat]").count() == 0, "tidak boleh ada tombol Berlayar di kota"
        t = await pg.locator('#rute [data-a="atas:peta"]').bounding_box(); await pg.mouse.dblclick(t["x"] + t["width"] / 2, t["y"] + t["height"] / 2); await pg.wait_for_timeout(200)
        assert not await pg.evaluate("!!nakhoda.g.laut"), "ketukan ganda di Buka peta memberangkatkan kapal"
        await pg.click('#nav [data-a="atas:kota"]'); await pg.click('#rute [data-a="atas:peta"]'); await pg.wait_for_timeout(200); await foto("07-nasihat"); assert await pg.locator("#rute .nasihat .bisik").count() == 2, "saran Asih dan Angga tidak ada di peta"
        await pg.evaluate("() => { const { g, G, gambar } = nakhoda; g.harta = { relik: G.DAFTAR_RELIK[0], palsu: false, dicari: [] }; gambar(); }"); await pg.click("#harta"); assert await pg.locator("#tirai .petaharta").count() == 1, "peta harta tidak bisa dibuka dari peta laut"; await pg.click("#tirai [data-a=tutup]")
        await pg.click("[data-a=berangkat]"); await pg.wait_for_timeout(300); await foto("08-mudi"); assert await pg.locator('[data-a="mudi:nakhoda"]').is_disabled(), "nakhoda bisa dipilih tanpa disewa"; await pg.click('[data-a="mudi:asih"]'); assert await pg.evaluate("nakhoda.g.mudi") == "asih", "pilihan kemudi tidak tersimpan"; await pg.evaluate("() => { nakhoda.g.laut.rencana = []; nakhoda.g.laut.tunda = 30; }")
        await pg.wait_for_timeout(1500); await foto("08-berlayar"); await pg.click("#ganti"); await pg.wait_for_timeout(4000); await foto("08-kemudi")
        await pg.click("#ganti"); await pg.click("#ganti"); assert await pg.evaluate("document.getElementById('app').classList.contains('dek')"), "tombol ganti tidak kembali ke kapal"
        for j in ("mancing", "bintang", "onet"):
            await pg.click("#santai"); await pg.click(f'[data-a="hibur:{j}"]'); await pg.wait_for_timeout(400); await foto(f"08-{j}"); assert await pg.locator("#senggang .arena").count() == 1, f"{j} tidak terbuka"
            if j == "onet": assert await pg.locator(".papan button").count() == 40, "kartu Onet kurang"
            await pg.click("[data-a=tutupSenggang]")
        await kejadian("legenda"); await pg.wait_for_timeout(1200); await foto("09-legenda"); assert await pg.locator("#adegan svg").count() == 1, "gambar legenda tidak muncul"
        await pg.click(".pilihan button:not([disabled])"); await pg.wait_for_timeout(300); assert await pg.evaluate("Object.keys(nakhoda.g.legenda).length") == 1 and not await pg.locator("#adegan").is_visible(), "legenda tidak tercatat"; await pg.evaluate("() => { nakhoda.g.laut.tunda = 30; }")
        await kejadian("perompak"); await pg.wait_for_timeout(3000); await foto("09-perompak")
        assert await pg.locator(".pilihan .saran").count() == 1, "saran Asih tidak ditandai"
        await pg.click('[data-a="soal:duel"]'); f = None
        for _ in range(80):
            await pg.wait_for_timeout(500); f = next((x for x in pg.frames if "duel.html" in x.url), None)
            if f and await f.evaluate("!!window.nakhoda?.laga && !document.getElementById('hud').hidden"): break
        await pg.wait_for_timeout(3000); await foto("10-duel"); assert await f.evaluate("document.getElementById('saran').textContent.length > 5"), "aba-aba Angga kosong"
        await f.click("#jeda"); await f.click("#menyerah"); await f.click("#menyerah"); await pg.wait_for_timeout(500)
        assert await pg.evaluate("!document.getElementById('duel') && !nakhoda.g.soal"), "duel tidak kembali ke pelayaran"
        await pg.evaluate("() => { const v = nakhoda.g.laut; v.rencana = []; v.tunda = 0; v.sisa = 900; }")
        await pg.click("[data-a=lewati]"); assert await pg.evaluate("!!nakhoda.g.laut && !nakhoda.g.laut.lewat"), "token terpakai tanpa konfirmasi"; token = await pg.evaluate("nakhoda.g.token"); await pg.click('[data-a="lewati:ya"]')
        await pg.wait_for_function("!nakhoda.g.laut", timeout=60000); await pg.wait_for_timeout(300); await foto("11-tiba"); assert await pg.evaluate("nakhoda.g.token") >= token - 1, "token terpakai lebih dari satu"
        assert await pg.evaluate("nakhoda.g.di") == "Makassar"
        await pg.reload(wait_until="domcontentloaded"); await pg.wait_for_timeout(500); await pg.click("[data-a=lanjutkan]")
        assert await pg.evaluate("nakhoda.g.di") == "Makassar", "simpanan tidak terbaca"
        assert await pg.evaluate("document.documentElement.scrollWidth") <= 390, "halaman melebar ke samping"
        await pg.evaluate("() => { const { g, G, gambar } = nakhoda; G.beliBekal(g, 200); G.berangkat(g, 'Gresik'); g.laut.rencana = []; gambar(); }"); await pg.wait_for_timeout(300)
        await pg.evaluate("() => { const k = 'nakhoda-1605-simpanan', g = JSON.parse(JSON.stringify(nakhoda.g)); g.jam -= 3600e3; addEventListener('pagehide', () => localStorage.setItem(k, JSON.stringify(g))); }"); await pg.reload(wait_until="domcontentloaded"); await pg.click("[data-a=lanjutkan]")
        await pg.wait_for_function("nakhoda.g && !nakhoda.g.laut", timeout=10000); assert await pg.evaluate("nakhoda.g.di") == "Gresik", "kapal tidak jalan selama halaman ditutup"
        await pg.click("#menu"); assert await pg.locator("[data-a=kirimUji]").count() == 1, "tombol catatan main hilang"
        await gagal_dan_mendatar(b, f"http://127.0.0.1:{srv.server_port}/index.html")
        await b.close()
    srv.shutdown()
    assert not galat, galat
    print("LULUS. Gambar di", GAMBAR)

asyncio.run(main())
