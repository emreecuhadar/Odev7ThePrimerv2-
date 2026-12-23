const $ = (s) => document.querySelector(`[data-cy="${s}"]`);
const id = (s) => document.getElementById(s);
const DEPO = "primer_oturumlar";
const SUTUNLAR = ["oturum_id", "sahne_no", "sahne_zorlugu", "karar_suresi_sn",
  "karar_degistirme_sayisi", "onceki_yanlis_sayisi", "ipucu_sayisi", "takildi", "kaynak"];

let model, ayar, durum, zamanlayici;

async function tahmin(girdi) {
  const tensor = new ort.Tensor("float32", Float32Array.from(girdi), [1, girdi.length]);
  const cikti = await model.run({ [ayar.girdi_adi]: tensor }, [ayar.olasilik_ciktisi]);
  const p = cikti[ayar.olasilik_ciktisi].data[1];
  $("p").textContent = p.toFixed(6);
  return p;
}

async function yukle() {
  ayar = await (await fetch("model/config.json")).json();
  ort.env.wasm.numThreads = 1;
  model = await ort.InferenceSession.create("model/model.onnx");
  window.primer = { tahmin };
  $("basla").disabled = $("topla").disabled = false;
}

function basla(toplama) {
  durum = { toplama, i: 0, yanlis: 0, ipucu: 0,
    oturum: crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8, "0") };
  id("giris").hidden = true;
  id("oyun").hidden = false;
  sahne();
}

function sahne() {
  const s = SAHNELER[durum.i];
  Object.assign(durum, { secim: null, degisim: 0, yardim: false, bitti: false, t0: performance.now() });
  id("sira").textContent = `Sahne ${durum.i + 1} / ${SAHNELER.length}`;
  id("metin").textContent = s.metin;
  id("ipucu").hidden = id("devam").hidden = true;
  id("onayla").hidden = false;
  id("onayla").disabled = true;
  id("sonuc").textContent = id("sayac").textContent = "";
  id("secenekler").replaceChildren(...s.secenekler.map((metin, k) => {
    const b = document.createElement("button");
    b.textContent = metin;
    b.dataset.cy = "secenek";
    b.onclick = () => {
      if (durum.bitti) return;
      if (durum.secim !== null && durum.secim !== k) durum.degisim++;
      durum.secim = k;
      [...id("secenekler").children].forEach((c) => c.classList.toggle("secili", c === b));
      id("onayla").disabled = false;
      denetle();
    };
    return b;
  }));
  clearInterval(zamanlayici);
  if (!durum.toplama) {
    zamanlayici = setInterval(denetle, 1000);
    denetle();
  }
}

const sure = () => window.primer?.sabit ?? Math.min(120, (performance.now() - durum.t0) / 1000);

// Veri toplama modunda model karismaz: etiketler ipucundan etkilenmesin.
async function denetle() {
  if (durum.toplama || durum.bitti) return;
  const s = SAHNELER[durum.i];
  const sira = durum.i;
  const p = await tahmin([s.zorluk, sure(), durum.degisim, durum.yanlis, durum.ipucu]);
  if (durum.i !== sira || durum.bitti) return;
  if (!durum.yardim && p >= ayar.esik) {
    durum.yardim = true;
    durum.ipucu++;
    id("ipucu").textContent = "Tutor: " + s.ipucu;
    id("ipucu").hidden = false;
  }
  id("sayac").textContent = durum.yardim
    ? "Süre yok, rahat düşün."
    : `Süre: ${Math.max(0, Math.ceil(30 - sure()))} sn`;
}

function onayla() {
  const s = SAHNELER[durum.i];
  const gecen = sure();
  durum.bitti = true;
  clearInterval(zamanlayici);
  const takildi = durum.secim === s.dogru ? 0 : 1;
  if (durum.toplama) {
    const kayit = JSON.parse(localStorage.getItem(DEPO) || "[]");
    kayit.push([durum.oturum, durum.i + 1, s.zorluk, gecen.toFixed(1), durum.degisim,
      durum.yanlis, durum.ipucu, takildi, "gercek"]);
    localStorage.setItem(DEPO, JSON.stringify(kayit));
  }
  durum.yanlis += takildi;
  id("sonuc").textContent = takildi ? `Olmadı. Doğrusu: ${s.secenekler[s.dogru]}` : "Doğru.";
  id("onayla").hidden = true;
  id("devam").hidden = false;
}

function devam() {
  if (++durum.i < SAHNELER.length) return sahne();
  id("oyun").hidden = true;
  id("son").hidden = false;
  id("son").textContent = `Gün bitti: ${SAHNELER.length - durum.yanlis} / ${SAHNELER.length} doğru. Tekrar oynamak için sayfayı yenile.`;
}

function indir() {
  const kayit = JSON.parse(localStorage.getItem(DEPO) || "[]");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([[SUTUNLAR, ...kayit].map((r) => r.join(",")).join("\n") + "\n"], { type: "text/csv" }));
  a.download = "gercek_oturumlar.csv";
  a.click();
}

$("basla").onclick = () => basla(false);
$("topla").onclick = () => basla(true);
$("indir").onclick = indir;
$("onayla").onclick = onayla;
$("devam").onclick = devam;
yukle().catch((e) => { $("p").textContent = "model yüklenemedi: " + e.message; });
