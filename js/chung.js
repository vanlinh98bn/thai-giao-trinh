// HÀM CHUNG: lưu dữ liệu, thông báo, phát tiếng, tách từ, câu hỏi.
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const chu = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const doc = (k, md) => { try { return JSON.parse(localStorage.getItem("tgt-" + k)) ?? md; } catch { return md; } };
const ghi = (k, v) => { try { localStorage.setItem("tgt-" + k, JSON.stringify(v)); } catch { baoTin("Trình duyệt không cho lưu dữ liệu (có thể đang ở chế độ ẩn danh)."); } };
let henBao; function baoTin(t) { const o = $("#bao-tin"); o.textContent = t; o.classList.add("hien"); clearTimeout(henBao); henBao = setTimeout(() => o.classList.remove("hien"), 3500); }
const xao = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ngay = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const themNgay = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ngay(d); };

// ---- Cài đặt ---- vai: "nu" | "nam" | null (chưa chọn)
const CD = Object.assign({ vai: null, nghia: true, phienAm: true, cham: false }, doc("cai-dat", {}));
function apDungCD() { document.body.classList.toggle("an-nghia", !CD.nghia); document.body.classList.toggle("an-pa", !CD.phienAm); }
function doiCD(k, v) { CD[k] = v; ghi("cai-dat", CD); apDungCD(); }
const theoVai = (s) => { const nam = CD.vai === "nam"; return s.replaceAll("{toi}", nam ? "ผม" : "ดิฉัน").replaceAll("{chan}", nam ? "ผม" : "ฉัน").replaceAll("{nu}", nam ? "ผม" : "หนู").replaceAll("{khaq}", nam ? "ครับ" : "คะ").replaceAll("{kha}", nam ? "ครับ" : "ค่ะ"); };

// ---- Tiếng ---- thứ tự ưu tiên: người Thái đọc trong sách → giọng Thái có sẵn trên máy (trừ câu của vai nam) → giọng thu sẵn của app
const LOA = new Audio(); LOA.preload = "auto"; let dungO = 0, khiXong = null, giongThai = null, khiHong = null, KHO = "";   // KHO: thư mục giọng thu sẵn, địa chỉ đi kèm nội dung bài đã khóa mã
const coTieng = () => !!KHO || !!giongThai;
// Tên tệp thu sẵn = mã băm của câu (bỏ khoảng trắng và dấu |). Phải giống hệt hàm ma() trong cong-cu/giong/tao.mjs.
const maTieng = (v) => { const s = v.replace(/[\s|]/g, ""); let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
function dungTieng() { LOA.pause(); if ("speechSynthesis" in window) speechSynthesis.cancel(); $$(".dang-doc").forEach((n) => n.classList.remove("dang-doc")); const f = khiXong; khiXong = null; f && f(false); }
function xongTieng() { LOA.pause(); $$(".dang-doc").forEach((n) => n.classList.remove("dang-doc")); const f = khiXong; khiXong = null; f && f(true); }
LOA.addEventListener("ended", xongTieng);
(function canh() { if (!LOA.paused && LOA.currentTime >= dungO) xongTieng(); setTimeout(canh, 30); })();   // hẹn giờ chứ không dùng khung hình, để tắt màn hình vẫn dừng đúng chỗ
function phat(url, o, nut) {
  if (url[0] === "/") url = MAY_CHU + url;
  dungTieng(); khiHong = null; nut && nut.classList.add("dang-doc");
  return new Promise((ok) => {
    khiXong = ok; const dau = o ? Math.max(0, o[0] - .12) : 0; dungO = o ? o[1] + .22 : Infinity;
    const chuan = () => { LOA.currentTime = dau; LOA.playbackRate = CD.cham ? .75 : 1; LOA.muted = false; };
    // Gọi play() ngay trong lúc chạm (iPhone bắt buộc), tắt tiếng tới khi nhảy đúng chỗ.
    if (LOA.dataset.url !== url) { LOA.dataset.url = url; LOA.muted = true; LOA.src = url; LOA.addEventListener("loadedmetadata", chuan, { once: true }); }
    else if (LOA.readyState) chuan(); else LOA.addEventListener("loadedmetadata", chuan, { once: true });
    LOA.play().catch((e) => { if (e.name !== "AbortError" && e.name !== "NotSupportedError") { baoTin("Chưa phát được file nghe. Bấm lại lần nữa."); dungTieng(); } });
  });
}
LOA.addEventListener("error", () => { if (LOA.dataset.url) { if (khiHong) { const f = khiHong; khiHong = null; LOA.dataset.url = ""; return f(); } LOA.dataset.url = ""; baoTin("Không tải được file nghe."); dungTieng(); } });
// Android ghi th_TH, nơi khác ghi th-TH. Máy có cả giọng nam và nữ thì lấy giọng nữ, vì câu vai nam đã có tệp riêng.
function chonGiong() { const g = speechSynthesis.getVoices().filter((v) => /^th([-_]|$)/i.test(v.lang)), nu = g.filter((v) => !/niwat|นิวัฒน์|pattara|\bmale/i.test(v.name)), ds = nu.length ? nu : g; giongThai = ds.find((v) => /natural|premium|enhanced/i.test(v.name)) || ds[0] || null; }
let lanHong = 0;   // giọng của máy hỏng 2 lần thì thôi, dùng tệp thu sẵn tới khi mở lại trang
if ("speechSynthesis" in window) { chonGiong(); speechSynthesis.addEventListener?.("voiceschanged", chonGiong); }
// van: một câu, hoặc danh sách câu đọc nối nhau
async function docMay(van, nut) {
  if (Array.isArray(van)) { for (const v of van) if (!(await docMay(v, nut))) return false; return true; }
  const g = GHI[van]; if (g) return phat(g[0], g[1], nut);
  const m = maTieng(van); if (!giongThai && "speechSynthesis" in window) chonGiong();
  if (giongThai && lanHong < 2 && !VAI_NAM.has(m)) { const kq = await docTrinhDuyet(van, nut, { im: !!KHO, cao: VAI_NU2.has(m) ? .8 : 1 }); if (kq !== "hong") return kq; lanHong++; }
  if (!KHO) return docTrinhDuyet(van, nut);
  const p = phat(KHO + m + ".mp3", null, nut); let thay = null; khiHong = () => { thay = docTrinhDuyet(van, nut); };
  const kq = await p; return thay || kq;
}
// im: hỏng thì trả "hong" để nơi gọi phát tệp thu sẵn, không báo lỗi. cao: cao độ, để phân biệt vai nữ thứ hai
function docTrinhDuyet(van, nut, { im = false, cao = 1 } = {}) {
  dungTieng(); const hong = (t) => { baoTin(t); return Promise.resolve(false); };
  if (!("speechSynthesis" in window)) return hong("Trình duyệt này không đọc được tiếng Thái.");
  if (!giongThai) chonGiong(); if (!giongThai && speechSynthesis.getVoices().length) return hong("Máy chưa có giọng đọc tiếng Thái. Dùng Edge, hoặc cài thêm giọng Thái trong cài đặt máy.");
  const sach = (van.replace(/\([^)]*\)/g, " ").trim() || van).replace(/\//g, ", ").replace(/\.{3,}/g, " ").replace(/ฯลฯ/g, "และอื่นๆ").replace(/ฯ/g, "").replace(/\s+/g, " ");
  // Đoạn dài cắt thành khúc ngắn ở chỗ cách: đọc một hơi quá dài thì vài trình duyệt tự ngắt giữa chừng
  const khuc = []; for (const x of sach.split(" ")) { const c = khuc.at(-1); c && (c + x).length < 160 ? (khuc[khuc.length - 1] = c + " " + x) : khuc.push(x); }
  nut && nut.classList.add("dang-doc");
  return new Promise((ok) => {
    let i = 0, cho = 0; const xong = (kq) => { if (khiXong !== tat) return; clearTimeout(cho); khiXong = null; nut && nut.classList.remove("dang-doc"); ok(kq); }, tat = () => { clearTimeout(cho); ok(false); }; khiXong = tat; if (im) cho = setTimeout(() => { xong("hong"); speechSynthesis.cancel(); }, 5000);   // 5 giây chưa lên tiếng là hỏng
    const doc1 = () => { if (khiXong !== tat) return; if (i >= khuc.length) return xong(true); const c = new SpeechSynthesisUtterance(khuc[i++]); c.lang = "th-TH"; if (giongThai) c.voice = giongThai; c.rate = CD.cham ? .6 : .9; c.pitch = cao; c.onstart = () => clearTimeout(cho); c.onend = doc1; c.onerror = () => xong(im && i === 1 ? "hong" : false); window.cauDoc = c; speechSynthesis.speak(c); }; doc1();
  });
}

// ---- Từ ----
const tuBai = (b) => [...(b.bangTu || []).flatMap((x) => x.tu), ...b.tuVung, ...b.moRong];   // mọi từ của một bài
const dangTu = (w) => [...(w[3][3] ? [w[3][3]] : []), ...w[0].split(" / ")];   // các dạng của từ có thể gặp trong câu
let TU = {};   // từ → { pa, v }
const GHI = {};   // câu → [tệp, [đầu, cuối]]: câu có người Thái đọc trong sách thì phát tiếng thật
function napTu(b) { if (b.kho) KHO = b.kho; for (const [am, cau] of [[b.hoiThoai.am, b.hoiThoai.cau], ...b.luyenTap.filter((l) => l.loai === "nghe-noi").map((l) => [l.am, l.cau])]) for (const c of cau) if (!c.appGhi && c.o && b.am[am]) GHI[cauTron(c.c)] = [b.am[am], c.o];
  for (const x of b.bangTu || []) x.o?.forEach((o, i) => (GHI[x.tu[i][0]] = [b.am[x.am], o])); for (const l of b.luyenTap) if (l.loai === "nghe-chon") for (const c of l.cau) if (c.loi?.length === 1 && b.am[l.am]) GHI[c.loi[0]] = [b.am[l.am], c.o];
  for (const [t, v] of Object.entries(b.tuDien)) TU[t] = v.v ? v : { v }; for (const w of tuBai(b).reverse()) { const [t, pa, v] = w; if (w[3][3]) TU[w[3][3]] = { v }; TU[t] = { pa, v }; const p = t.split(" / "), q = pa.split(" / "); if (p.length > 1) p.forEach((x, i) => (TU[x] = { ...TU[x], pa: q[i], v: TU[x]?.v || v })); } }
const cauTu = (c) => c.split("|").map((t) => t === " " ? " " : TU[t] ? `<button class="tu" data-tu="${chu(t)}">${chu(t)}</button>` : chu(t)).join("");
const cauTron = (c) => c.replaceAll("|", "");
function moTu(t, moc) {
  const x = TU[t]; if (!x) return; $("#o-tu")?.remove();
  document.body.insertAdjacentHTML("beforeend", `<div id="o-tu" role="dialog" aria-label="Nghĩa của từ"><b class="th">${chu(t)}</b>${x.pa ? `<i>${chu(x.pa)}</i>` : ""}<span>${chu(x.v)}</span><button class="loa" data-doc="${chu(t)}" aria-label="Nghe ${chu(t)}"></button></div>`);
  const o = $("#o-tu"), r = moc.getBoundingClientRect(), w = o.offsetWidth; o.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px"; o.style.top = (r.bottom + o.offsetHeight + 12 > innerHeight ? r.top - o.offsetHeight - 8 : r.bottom + 8) + "px";
}

// ---- Câu hỏi ---- { de, nghe?, chon:[html], dung, giai } hoặc { de, manh:[...], dap:["a|b"], giai }
// tuyChon: truoc = kết quả [1|0] của các câu đã làm (làm tiếp đề dở), sau(q, ok) = gọi sau mỗi câu, cuon = về đầu khung khi sang câu
const kyNang = (q) => q.kn || (q.manh ? "dc" : q.nghe ? "ng" : "tv");
function choiCauHoi(khung, ds, xong, { truoc = [], sau, cuon } = {}) {
  let i = truoc.length, dungSo = truoc.filter(Boolean).length; const sai = ds.filter((_, k) => k < i && !truoc[k]);
  const ve = () => {
    if (i >= ds.length) return xong(dungSo, ds.length, sai);
    const q = ds[i]; let daTra = false;
    khung.innerHTML = `<div class="hoi"><div class="thanh"><i style="width:${i / ds.length * 100}%"></i></div><p class="dem">Câu ${i + 1}/${ds.length}</p><div class="de">${q.de}</div>${q.nghe ? `<button class="nut nghe" data-nghe-lai>Nghe</button>` : ""}<div class="cho-tra"></div><div class="ket" aria-live="polite"></div></div>`;
    const cho = $(".cho-tra", khung), ket = $(".ket", khung);
    const tra = (ok, dapAn) => { if (daTra) return; daTra = true; ok ? dungSo++ : sai.push(q); ghiCau(kyNang(q), ok, q.tu); if (q.id) ghiCauSai(q.id, ok); sau?.(q, ok); ket.className = "ket " + (ok ? "ok" : "hong"); ket.innerHTML = `<b>${ok ? "Đúng rồi!" : "Chưa đúng"}</b>${ok ? "" : `<p>Đáp án: <span class="th">${dapAn}</span></p>`}${q.giai ? `<p>${q.giai}</p>` : ""}<button class="nut" data-tiep>${i + 1 < ds.length ? "Câu tiếp" : "Xem kết quả"}</button>`; q.sauTra?.(); const n = $("[data-tiep]", ket); n.onclick = () => { dungTieng(); i++; ve(); if (cuon && i < ds.length) scrollTo(0, 0); }; n.focus({ preventScroll: true }); n.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
    if (q.nghe) { const n = $("[data-nghe-lai]", khung); n.onclick = () => q.nghe(n); if (!q.imLang) q.nghe(n); }
    if (q.chon) {
      const thuTu = q.giuThuTu ? q.chon.map((_, k) => k) : xao(q.chon.map((_, k) => k));
      cho.innerHTML = `<div class="chon ${q.chon.length === 2 ? "hai" : q.chon.length > 6 || q.chon.length > 4 && q.chon.every((x) => x.replace(/<[^>]*>/g, "").length < 17) ? "nhieu" : ""}">` + thuTu.map((k) => `<button data-k="${k}">${q.chon[k]}</button>`).join("") + "</div>";
      $$("[data-k]", cho).forEach((n) => (n.onclick = () => { if (daTra) return; const k = +n.dataset.k; $(`[data-k="${q.dung}"]`, cho).classList.add("ok"); if (k !== q.dung) n.classList.add("hong"); $$("button", cho).forEach((x) => (x.disabled = true)); tra(k === q.dung, q.chon[q.dung]); }));
    } else {
      const o = xao(q.manh), da = []; const veXep = () => {
        cho.innerHTML = `<div class="xep">${da.map((k, v) => `<button class="manh" data-bo="${v}">${chu(o[k])}</button>`).join("") || "<span>Chạm từ bên dưới để ghép câu</span>"}</div><div class="kho">${o.map((t, k) => `<button class="manh" data-lay="${k}" ${da.includes(k) ? "disabled" : ""}>${chu(t)}</button>`).join("")}</div><button class="nut" data-cham ${da.length ? "" : "disabled"}>Kiểm tra</button>`;
        $$("[data-lay]", cho).forEach((n) => (n.onclick = () => { da.push(+n.dataset.lay); veXep(); })); $$("[data-bo]", cho).forEach((n) => (n.onclick = () => { da.splice(+n.dataset.bo, 1); veXep(); }));
        $("[data-cham]", cho).onclick = () => { const s = da.map((k) => o[k]).join(""); $$("button", cho).forEach((x) => (x.disabled = true)); $("[data-cham]", cho).remove(); tra(q.dap.some((d) => d.replaceAll("|", "") === s), chu(q.dap[0].replaceAll("|", " "))); };
      }; veXep();
    }
  }; ve();
}
const nghiaTach = (v) => v.toLowerCase().replace(/\(.*?\)/g, "").split(/[,/;]/).map((x) => x.trim()).filter(Boolean);
const trungNghia = (a, b) => { const x = nghiaTach(a), y = nghiaTach(b); return x.some((k) => y.includes(k)); };
function layNhieu(tu, kho, n = 3) { const ra = []; for (const k of xao(kho)) { if (k[0] === tu[0] || trungNghia(k[2], tu[2]) || ra.some((r) => r[0] === k[0] || trungNghia(r[2], k[2]))) continue; ra.push(k); if (ra.length === n) break; } return ra; }
function hoiTu(tu, kho, kieu) {
  const nh = layNhieu(tu, kho), [t, , v] = tu, giai = `<span class="th">${chu(t)}</span> ${chu(v)}`;
  if (kieu === "nghia") return { tu: t, de: `<span class="th lon">${chu(t)}</span>`, chon: [chu(v), ...nh.map((k) => chu(k[2]))], dung: 0, giai };
  if (kieu === "nghe") return { tu: t, de: "Nghe và chọn từ đúng", nghe: (n) => docMay(t, n), chon: [t, ...nh.map((k) => k[0])].map((x) => `<span class="th">${chu(x)}</span>`), dung: 0, giai };
  return { tu: t, de: chu(v), chon: [t, ...nh.map((k) => k[0])].map((x) => `<span class="th">${chu(x)}</span>`), dung: 0, giai };
}
const boTrung = (ds) => ds.filter((t, i) => ds.findIndex((x) => x[0] === t[0]) === i);

