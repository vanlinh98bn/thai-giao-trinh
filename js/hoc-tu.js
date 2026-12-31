// HỌC TỪ BẰNG FLASHCARD – làm theo web HSK 4 (src/lib/hoc-tu.ts, src/lib/srs.ts, trang /flashcards).
// Từ mới đi theo cụm 5 từ: xem từ → hỏi ngay → hỏi lại lẫn với cụm sau. Trả lời sai thì vài câu sau hỏi lại.
// Một từ chỉ ghi vào tiến độ khi đã trả lời hết các lượt hỏi của nó trong phiên.

// ---- Tiến độ từng từ ---- "tgt-on": { từ: { s: trạng thái, c: mốc, iv: số ngày, n: ngày ôn, e: hệ số dễ, d: ngày học đầu, kho: từ khó } }
const MOC = [1, 3, 7, 14, 30], TU_MOI_MOI_NGAY = 10;
const TEN_TT = { new: "Chưa học", learning: "Đang học", mastered: "Đã thuộc" };
const ttTu = (t) => { const x = doc("on", {})[t]; return !x ? "new" : x.s || (x.c >= 4 ? "mastered" : "learning"); };
function suaTu(t, f) { const o = doc("on", {}); o[t] = { ...o[t], ...f({ s: "new", c: 0, iv: 0, e: 2.5, ...o[t], ...(o[t] ? { s: ttTu(t) } : {}) }) }; ghi("on", o); }
/** Xong hết lượt hỏi của một từ. Đúng hết: lên một mốc. Có lần sai: về mốc đầu, mai ôn lại. Chưa đến hạn mà đúng: giữ nguyên lịch. */
const xongTu = (t, sai) => suaTu(t, (x) => {
  const d = x.d || ngay();
  if (sai) return { s: "learning", c: 1, iv: 1, n: themNgay(1), e: Math.max(1.3, +(x.e - .54).toFixed(2)), d };
  if (x.s !== "new" && x.n > ngay()) return { d };
  let c = x.c + 1, iv = MOC[c - 1]; if (c > MOC.length) { iv = Math.round(Math.max(30, x.iv) * x.e); c = MOC.length + 1; }
  return { s: iv >= 14 ? "mastered" : "learning", c, iv, n: themNgay(iv), d };
});
const datTT = (t, s) => suaTu(t, (x) => s === "mastered" ? { s, c: 4, iv: 14, n: themNgay(14), d: x.d || ngay() } : s === "new" ? { s, c: 0, iv: 0, n: null, d: null } : { s, c: Math.min(x.c, 1), iv: 0, n: ngay(), d: x.d || ngay() });
const canOn = () => { const h = ngay(); return Object.entries(doc("on", {})).filter(([t, x]) => x.n && x.n <= h && ttTu(t) !== "new").map(([t]) => t); };
const soTuDaHoc = () => Object.keys(doc("on", {})).filter((t) => ttTu(t) !== "new").length;
const nutTT = (t) => `<div class="nhom-tt" role="group" aria-label="Trạng thái ghi nhớ">${Object.entries(TEN_TT).map(([s, n]) => `<button data-tt="${s}" data-cua="${chu(t)}" aria-pressed="${ttTu(t) === s}">${n}</button>`).join("")}</div>`;
document.addEventListener("click", (e) => { const n = e.target.closest("[data-tt]"); if (!n) return; datTT(n.dataset.cua, n.dataset.tt); $$("[data-tt]").forEach((x) => x.dataset.cua === n.dataset.cua && x.setAttribute("aria-pressed", x.dataset.tt === n.dataset.tt)); });

// ---- Câu hỏi ----
const TEN_HOI = { nghia: "Chọn nghĩa đúng", thai: "Chọn chữ Thái đúng", am: "Chọn phiên âm đúng", dien: "Điền từ vào chỗ trống", nghe: "Nghe và chọn từ đúng" };
function nghiaNgan(v) { const s = v.replace(/\([^()]*\)/g, " ").replace(/\s+/g, " ").replace(/ ,/g, ",").trim(), p = s.split(",").map((x) => x.trim()).filter(Boolean); let ra = p[0] || v; for (const x of p.slice(1)) if (`${ra}, ${x}`.length <= 28) ra += `, ${x}`; else break; return ra[0].toUpperCase() + ra.slice(1); }
const dang = dangTu, manhVD = (w) => w[3][1].split("|"), coDien = (w) => manhVD(w).some((x) => dang(w).includes(x));
const tiengViet = (v) => new Set(v.toLowerCase().replace(/[(),./]/g, " ").split(/\s+/).filter(Boolean));
// Không lấy từ gần nghĩa, chứa nhau hay cùng âm: câu chỉ được có một đáp án đúng.
const quaGan = (a, b, chat) => a[0] === b[0] || trungNghia(a[2], b[2]) || a[1] === b[1] || dang(a).some((x) => dang(b).some((y) => x.includes(y) || y.includes(x))) || (chat && [...tiengViet(a[2])].some((x) => tiengViet(b[2]).has(x)));
function taoHoi(w, kieu, kho) {
  const chuTheo = (x) => kieu === "nghia" ? nghiaNgan(x[2]) : kieu === "am" ? x[1] : x[0], dung = [w]; let ds = xao(kho);
  if (kieu !== "nghia") ds.sort((a, b) => Math.abs(a[0].length - w[0].length) - Math.abs(b[0].length - w[0].length));
  for (const chat of [true, false]) for (const x of ds) { if (dung.length === 4) break; if (dung.includes(x) || quaGan(x, w, chat) || dung.some((u) => chuTheo(u) === chuTheo(x))) continue; dung.push(x); }
  return { kieu, chon: xao(dung.map((x) => ({ t: chuTheo(x), dung: x === w }))) };
}
function chonHoi(w, tin, kho) {
  let k = ["nghia", "thai", "am"]; if (coDien(w)) k.push("dien", "dien"); if (coTieng()) k.push("nghe");
  if (tin.moi && !tin.daHoi) k = ["nghia"]; else if (tin.daHoi) k = k.filter((x) => x !== "nghia");
  return taoHoi(w, xao(k)[0], kho);
}

// ---- Phiên học ----
let HOC = null;   // { buoc: [{ k: "xem" | "hoi", w }], o, tin, hoi, bam, kho, ten, bai }
function vaoBuoc() { const b = HOC.buoc[HOC.o]; HOC.hoi = null; HOC.bam = null; if (b?.k === "hoi") { const t = HOC.tin[b.w[0]]; HOC.hoi = chonHoi(b.w, t, HOC.kho); t.daHoi++; } }
function xepPhien(on, moi) {
  const hoi = (w) => ({ k: "hoi", w }), du = xao(on), buoc = []; let mang = [];
  for (let i = 0; i < moi.length; i += 5) { const cum = moi.slice(i, i + 5); buoc.push(...cum.map((w) => ({ k: "xem", w })), ...xao([...cum.map(hoi), ...mang, ...du.splice(0, 6).map(hoi)])); mang = cum.map(hoi); }
  buoc.push(...xao([...mang, ...du.map(hoi)]));
  // Không hỏi cùng một từ hai câu liền nhau; chỉ đổi chỗ với từ đã được xem.
  const daXem = (w, i) => !moi.includes(w) || buoc.findIndex((x) => x.k === "xem" && x.w === w) < i;
  for (let i = 1; i < buoc.length; i++) { if (buoc[i].k !== "hoi" || buoc[i].w !== buoc[i - 1].w) continue; const j = buoc.findIndex((x, k) => k > i && x.k === "hoi" && x.w !== buoc[i].w && daXem(x.w, i)); if (j > 0) [buoc[i], buoc[j]] = [buoc[j], buoc[i]]; }
  return buoc;
}
function batDau({ on, moi }, kho, ten, bai) {
  const tin = {}, buoc = xepPhien(on, moi); on.forEach((w) => (tin[w[0]] = { con: 0, sai: false, moi: false, daHoi: 0 })); moi.forEach((w) => (tin[w[0]] = { con: 0, sai: false, moi: true, daHoi: 0 })); buoc.forEach((x) => x.k === "hoi" && tin[x.w[0]].con++);
  HOC = { buoc, o: 0, tin, kho, ten, bai }; vaoBuoc(); vePhien();
}
function traLoi(k) {
  const { buoc, o, hoi, tin } = HOC; if (!hoi || HOC.bam !== null || !hoi.chon[k]) return;
  const w = buoc[o].w, t = tin[w[0]], ok = hoi.chon[k].dung; HOC.bam = k; ghiCau(hoi.kieu === "nghe" ? "ng" : "tv", ok, w[0]);
  if (ok) t.con--; else { t.sai = true; buoc.splice(Math.min(o + 4, buoc.length), 0, { k: "hoi", w }); navigator.vibrate?.(150); }
  if (!t.con) xongTu(w[0], t.sai);
  vePhien(); if (tuDoc() && coTieng()) docMay(w[0]); $(".phan-hoi")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
function tiep() { dungTieng(); HOC.o++; vaoBuoc(); vePhien(); scrollTo(0, 0); }
function daBiet() { const w = HOC.buoc[HOC.o].w; datTT(w[0], "mastered"); HOC.tin[w[0]].con = 0; HOC.buoc = HOC.buoc.filter((x, i) => i <= HOC.o || x.w !== w); tiep(); }
const tuDoc = () => localStorage.getItem("tgtx-tu-doc") !== "0";
const nutKho = (t) => `<button class="nut-kho" data-kho="${chu(t)}" aria-pressed="${!!doc("on", {})[t]?.kho}">Đánh dấu khó</button>`;
const tinTu = (w, nho) => `<div class="tin-tu ${nho ? "nho" : ""}"><b class="th">${chu(w[0])}</b><span class="am"><i class="pa">${chu(w[1])}</i><button class="loa" data-doc="${chu(w[0])}" aria-label="Nghe từ"></button></span><p class="y">${chu(w[2])}</p>${w.ghi ? `<small>${chu(w.ghi)}</small>` : ""}${viDu(w[3])}</div>`;
function deHoi(w, hoi, xong) {
  if (hoi.kieu === "nghia") return `<b class="th to-chu">${chu(w[0])}</b>`;
  if (hoi.kieu === "am") return `<b class="th to-chu">${chu(w[0])}</b><p class="mach">${chu(w[2])}</p>`;
  if (hoi.kieu === "thai") return `<p class="y-to">${chu(w[2])}</p>`;
  if (hoi.kieu === "nghe") return `<button class="loa loa-to" data-doc="${chu(w[0])}" aria-label="Nghe lại"></button>`;
  return `<p class="th cau-dien">${manhVD(w).map((x) => dang(w).includes(x) ? `<span class="trong">${xong ? chu(x) : "&nbsp;"}</span>` : chu(x)).join("")}</p><p class="mach">${chu(w[3][2])}</p>`;
}
function vePhien() {
  const { buoc, o, hoi, bam } = HOC, tong = buoc.length; if (o >= tong) return veXong(); const w = buoc[o].w, xong = bam !== null;
  document.body.classList.add("dang-hoc");
  chinh().innerHTML = `<div class="phien"><div class="dau-phien"><button class="nut-gat" data-thoat>Thoát</button><div class="thanh"><i style="width:${o / tong * 100}%"></i></div><small>${o}/${tong}</small><button class="nut-gat" data-tu-doc aria-pressed="${tuDoc()}">Tự đọc</button></div>` + (!hoi
    ? `<section class="the"><div class="dau-the"><small>Từ mới${w.bai ? ` · ${w.bai.cuon.ten}, bài ${w.bai.so}` : ""}</small>${nutKho(w[0])}</div>${tinTu(w)}<p class="mach giua-chu">Đọc to từ và câu ví dụ 2–3 lần trước khi bấm tiếp.</p></section><div class="chan"><button class="nut nhat" data-biet>Đã biết</button><button class="nut" data-tiep>Đã nhớ, tiếp</button></div>`
    : `<section class="the"><p class="mach giua-chu">${TEN_HOI[hoi.kieu]}</p><div class="de-tu">${deHoi(w, hoi, xong)}</div><div class="o-chon ${hoi.kieu === "nghia" ? "" : "hai"}">${hoi.chon.map((x, k) => `<button data-k="${k}" ${xong ? "disabled" : ""} class="${!xong ? "" : x.dung ? "ok" : k === bam ? "hong" : "mo"}"><small>${k + 1}</small><span class="${["nghia", "am"].includes(hoi.kieu) ? "" : "th"}">${chu(x.t)}</span></button>`).join("")}</div></section>` +
      (xong ? `<div class="phan-hoi ket ${hoi.chon[bam].dung ? "ok" : "hong"}" role="status"><div class="dau-the"><b>${hoi.chon[bam].dung ? "Chính xác!" : "Chưa đúng. Ghi nhớ lại nhé, lát nữa sẽ hỏi lại từ này."}</b>${nutKho(w[0])}</div>${tinTu(w, true)}</div><div class="chan"><button class="nut" data-tiep>Tiếp</button></div>` : "")) + "</div>";
  const k = chinh(); $$("[data-k]", k).forEach((n) => (n.onclick = () => traLoi(+n.dataset.k))); $("[data-tiep]", k)?.addEventListener("click", tiep); $("[data-biet]", k)?.addEventListener("click", daBiet);
  $("[data-thoat]", k).onclick = () => { if (confirm("Thoát phiên học? Các từ đã làm xong vẫn được lưu.")) veFlashcard(); };
  $("[data-tu-doc]", k).onclick = (e) => { localStorage.setItem("tgtx-tu-doc", tuDoc() ? "0" : "1"); e.currentTarget.setAttribute("aria-pressed", tuDoc()); };
  $("[data-kho]", k)?.addEventListener("click", (e) => { suaTu(w[0], (x) => ({ s: x.s, kho: !x.kho })); e.currentTarget.setAttribute("aria-pressed", !!doc("on", {})[w[0]].kho); });
  // Từ mới thì đọc từ; câu nghe luôn đọc vì không nghe thì không trả lời được.
  if (!xong && coTieng() && (hoi?.kieu === "nghe" || (!hoi && tuDoc()))) docMay(w[0]);
}
document.addEventListener("keydown", (e) => { if (!document.body.classList.contains("dang-hoc") || e.repeat || !HOC) return; if (HOC.hoi && HOC.bam === null) { if (/^[1-4]$/.test(e.key)) traLoi(e.key - 1); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tiep(); } });

// ---- Chọn bộ từ ---- giống trang Flashcard của web HSK 4
const tachBo = (ds, boThuoc) => { const moi = ds.filter((w) => ttTu(w[0]) === "new"), biet = ds.filter((w) => ttTu(w[0]) !== "new"), dangHoc = biet.filter((w) => ttTu(w[0]) === "learning"); return { moi, on: boThuoc && (moi.length || dangHoc.length) ? dangHoc : biet }; };
const homNay = (kho) => { const h = new Set(canOn()), o = doc("on", {}), da = kho.filter((w) => o[w[0]]?.d === ngay() && ttTu(w[0]) !== "new").length; return { on: kho.filter((w) => h.has(w[0])), moi: kho.filter((w) => ttTu(w[0]) === "new").slice(0, Math.max(0, TU_MOI_MOI_NGAY - da)) }; };
const thanhBo = { "hom-nay": homNay, "hoc-them": (kho) => ({ on: [], moi: kho.filter((w) => ttTu(w[0]) === "new").slice(0, TU_MOI_MOI_NGAY) }), "den-han": (kho) => ({ on: homNay(kho).on, moi: [] }), kho: (kho) => tachBo(kho.filter((w) => doc("on", {})[w[0]]?.kho)) };
const TEN_BO = { "hom-nay": "Bài học hôm nay", "hoc-them": "Học thêm từ mới", "den-han": "Ôn tập đến hạn", kho: "Từ đánh dấu khó" };
const soBo = (d) => d.on.length + d.moi.length;
async function hocBo(bo) { const kho = await moiTu(), d = thanhBo[bo](kho); if (soBo(d)) batDau(d, kho, TEN_BO[bo]); else veFlashcard(); }
async function hocBai(ma) { const kho = await moiTu(), b = BAI.find((x) => x.ma === ma), d = tachBo(kho.filter((w) => w.cacBai.includes(ma)), true); if (!b || !soBo(d)) return veFlashcard(); batDau(d, kho, `${b.cuon.ten}, bài ${b.so}`, ma); }
async function veFlashcard(maChon) {
  dungTieng(); HOC = null; document.body.classList.remove("dang-hoc"); const kho = await moiTu(), nay = homNay(kho), them = thanhBo["hoc-them"](kho).moi.length, san = BAI.filter((b) => b.san); let ma = maChon || san[0].ma;
  chinh().innerHTML = `<h1>Flashcard</h1><p class="mach">Xem từ mới rồi trả lời câu hỏi ngắn. Sai thì lát nữa hỏi lại. Đúng thì ôn lại sau 1 → 3 → 7 → 14 → 30 ngày.</p>
    <section class="the"><h2>Bài học hôm nay</h2><div class="hai-so"><div><b>${nay.on.length}</b>từ cần ôn</div><div><b>${nay.moi.length}</b>từ mới</div></div>${soBo(nay) ? `<button class="nut to" data-bo-tu="hom-nay">Bắt đầu học</button>` : `<p>Hôm nay bạn đã xong phần ôn và từ mới.</p>${them ? `<button class="nut nhat to" data-bo-tu="hoc-them">Học thêm ${them} từ mới</button>` : ""}`}</section>
    <section class="the" id="cau-sai"><h2>Câu đã sai</h2><div class="hai-so"><div><b>${cauDenHan().length}</b>câu cần ôn</div><div><b>${Object.keys(soSai()).length}</b>câu trong sổ</div></div>${cauDenHan().length ? `<a class="nut to" href="#/on-cau">Ôn câu</a>` : ""}<p class="mach">Câu ngữ pháp, nghe, đọc và ghép câu bạn trả lời sai tự vào sổ, ôn lại sau 1 → 3 → 7 → 14 → 30 ngày. Đúng đủ năm lần thì rời sổ.</p></section>
    <section class="the"><h2>Học theo bài</h2><select id="chon-bai" aria-label="Chọn bài">${san.map((b) => `<option value="${b.ma}" ${b.ma === ma ? "selected" : ""}>${b.cuon.ten} · Bài ${b.so}: ${chu(b.viet)}</option>`).join("")}</select><p class="mach" id="dem-bai"></p><button class="nut" id="hoc-bai"></button></section>
    <section class="the"><h2>Nhóm khác</h2><div class="hang">${["den-han", "kho"].map((x) => { const n = soBo(thanhBo[x](kho)); return `<button class="nut-gat" data-bo-tu="${x}" ${n ? "" : "disabled"}>${TEN_BO[x]} (${n})</button>`; }).join("")}</div></section>`;
  const dem = () => { const ds = kho.filter((w) => w.cacBai.includes(ma)), so = (s) => ds.filter((w) => ttTu(w[0]) === s).length; $("#dem-bai").textContent = `${so("new")} từ chưa học · ${so("learning")} đang học · ${so("mastered")} đã thuộc`; $("#hoc-bai").textContent = so("new") + so("learning") ? "Học bài này" : "Ôn lại cả bài"; }; dem();
  $("#chon-bai").onchange = (e) => { ma = e.target.value; dem(); }; $("#hoc-bai").onclick = () => hocBai(ma); $$("[data-bo-tu]").forEach((n) => (n.onclick = () => hocBo(n.dataset.boTu)));
}
async function veXong() {
  document.body.classList.remove("dang-hoc"); const { buoc, tin, ten, bai } = HOC, ds = boTrung(buoc.map((x) => x.w)), sai = ds.filter((w) => tin[w[0]].sai), kho = await moiTu(), con = homNay(kho), them = thanhBo["hoc-them"](kho).moi.length;
  const n = doc("ngay", []); if (!n.includes(ngay())) ghi("ngay", [...n, ngay()].slice(-400));
  chinh().innerHTML = `<section class="the giua-chu"><h1>Hoàn thành phiên học!</h1><p class="mach">${ten}</p><div class="hai-so ba"><div><b>${ds.length}</b>từ đã luyện</div><div><b>${Math.round((ds.length - sai.length) / ds.length * 100)}%</b>không sai lần nào</div><div><b>${sai.length}</b>từ cần chú ý</div></div>
    <div class="hang giua">${bai ? `<a class="nut" href="#/bai/${bai}/1">Về bài học</a>` : ""}${soBo(con) ? `<button class="nut ${bai ? "nhat" : ""}" data-bo-tu="hom-nay">Học tiếp (${con.on.length} ôn, ${con.moi.length} mới)</button>` : them ? `<button class="nut nhat" data-bo-tu="hoc-them">Học thêm ${them} từ mới</button>` : ""}<button class="nut nhat" data-khac>Chọn bài khác</button></div></section>` +
    (sai.length ? `<section class="the"><h2>Các từ trả lời sai, mai sẽ ôn lại</h2>${sai.map((w) => `<div class="dong-sai"><b class="th">${chu(w[0])}</b><button class="loa" data-doc="${chu(w[0])}" aria-label="Nghe"></button><i class="pa">${chu(w[1])}</i><span>${chu(w[2])}</span></div>`).join("")}</section>` : "");
  $$("[data-bo-tu]").forEach((x) => (x.onclick = () => hocBo(x.dataset.boTu))); $("[data-khac]").onclick = () => veFlashcard(bai);
}
