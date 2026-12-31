// ĐO LƯỜNG VIỆC HỌC: ghi phút học, số câu đúng/sai theo kỹ năng, từng lần làm bài kiểm tra; và vẽ bảng số liệu ở trang Tiến độ.
// "tgt-nhat-ky": { "2026-12-30": { p: số giây học, k: { tv: [đã làm, đúng], ng: [...] } } }     "tgt-diem": [[ngày, mã bài, điểm %], ...]
// "tgt-on"[từ]: thêm h = số lần hỏi, sa = số lần sai. Các mục "tgt-" tự đi theo đồng bộ.
const KY_NANG = { tv: "Từ vựng", ng: "Nghe", np: "Ngữ pháp", dc: "Ghép câu", dh: "Đọc hiểu", noi: "Nói (tự chấm)" };

// ---- Ghi ---- gom trong bộ nhớ, 30 giây chép một lần để không gửi đồng bộ sau từng câu
let GOM = { p: 0, k: {}, tu: {} }, lucCham = Date.now();
function ghiCau(kn, ok, tu) { const x = (GOM.k[kn] ??= [0, 0]); x[0]++; if (ok) x[1]++; if (tu) { const t = (GOM.tu[tu] ??= [0, 0]); t[0]++; if (!ok) t[1]++; } }
function chepSo() {
  const g = GOM; if (!g.p && !Object.keys(g.k).length) return; GOM = { p: 0, k: {}, tu: {} };
  const nk = doc("nhat-ky", {}), x = (nk[ngay()] ??= { p: 0, k: {} }); x.p += g.p; for (const [kn, [n, d]] of Object.entries(g.k)) { const c = (x.k[kn] ??= [0, 0]); c[0] += n; c[1] += d; }
  for (const c of Object.keys(nk).sort().slice(0, -400)) delete nk[c]; ghi("nhat-ky", nk);
  if (Object.keys(g.tu).length) { const o = doc("on", {}); for (const [t, [h, sa]] of Object.entries(g.tu)) o[t] = { ...(o[t] || { s: "new", c: 0, iv: 0, e: 2.5 }), h: (o[t]?.h || 0) + h, sa: (o[t]?.sa || 0) + sa }; ghi("on", o); }
}
const ghiDiem = (ma, p) => ghi("diem", [...doc("diem", []), [ngay(), ma, p]].slice(-500));
for (const s of ["pointerdown", "keydown", "scroll"]) addEventListener(s, () => (lucCham = Date.now()), { passive: true, capture: true });
// Chỉ tính giờ khi đang mở bài, flashcard hoặc tra từ, và có thao tác trong 90 giây qua hoặc đang phát tiếng
const dangHocThat = () => document.visibilityState === "visible" && /^#\/(bai|on|tra|thi)/.test(location.hash) && (Date.now() - lucCham < 9e4 || !LOA.paused || !!window.speechSynthesis?.speaking);
let nhip = 0; setInterval(() => { if (dangHocThat()) GOM.p += 10; if (++nhip % 3 === 0) chepSo(); }, 1e4);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") chepSo(); }); addEventListener("pagehide", chepSo); addEventListener("hashchange", chepSo);

// ---- Tính ----
const phanTram = (d, n) => n ? Math.round(d / n * 100) : null, coSo = (n) => n.toLocaleString("vi-VN");
const gioPhut = (s) => { const p = Math.round(s / 60); return p < 60 ? p + " phút" : Math.floor(p / 60) + " giờ" + (p % 60 ? " " + p % 60 + " phút" : ""); };
const ngayNgan = (d) => +d.slice(8) + "/" + +d.slice(5, 7), THU = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"], thuCua = (d) => THU[new Date(d + "T12:00").getDay()];
function chuoiDai() { const n = [...new Set(doc("ngay", []))].sort(); let dai = 0, d = 0, truoc = null; for (const x of n) { d = truoc && Math.round((new Date(x + "T12:00") - new Date(truoc + "T12:00")) / 864e5) === 1 ? d + 1 : 1; truoc = x; dai = Math.max(dai, d); } return dai; }
function gomNgay(cac) { const nk = doc("nhat-ky", {}), o = Object.values(doc("on", {})), r = { p: 0, n: 0, d: 0, tu: 0, k: {} }; for (const c of cac) { const x = nk[c]; r.tu += o.filter((t) => t.d === c).length; if (!x) continue; r.p += x.p; for (const [kn, [n, d]] of Object.entries(x.k)) { const y = (r.k[kn] ??= [0, 0]); y[0] += n; y[1] += d; if (kn !== "noi") { r.n += n; r.d += d; } } } return r; }
const diemBai = (ma) => { const l = doc("diem", []).filter((x) => x[1] === ma).map((x) => x[2]), cu = TD()[ma]?.d, cao = Math.max(...l, cu ?? -1); return { lan: l.length || (cu != null ? 1 : 0), cao: cao < 0 ? null : cao, moi: l.at(-1) ?? cu ?? null }; };
const luyenBai = (ma) => { let d = 0, n = 0; for (const v of Object.values(doc("luyen", {})[ma] || {})) { const [a, b] = v.split("/").map(Number); d += a; n += b; } return phanTram(d, n); };

// ---- Vẽ ----
const DO = { khoang: "7", so: "p" }, KHOANG = { 7: "7 ngày", 30: "30 ngày", 84: "12 tuần" }, SO_DO = { p: ["Phút học", (r) => Math.round(r.p / 60), "phút"], n: ["Câu đã làm", (r) => r.n, "câu"], tu: ["Từ mới", (r) => r.tu, "từ mới"] };
// Cột: cot = [{ nhan, ten, v }]. Rê chuột, chạm hoặc Tab vào cột nào thì dòng chữ phía trên đọc số của cột đó.
function bieuDoCot(cot, donVi, moTa, moc) {
  const dinh = Math.max(moc || 0, ...cot.map((c) => c.v)), buoc = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000].find((b) => b * 4 >= dinh) || dinh / 4, tran = Math.max(buoc, Math.ceil(dinh / buoc) * buoc), vach = []; for (let v = 0; v <= tran; v += buoc) vach.push(v);
  const cach = cot.length > 12 ? 5 : 1;
  return `<figure class="bd"><figcaption data-goc="${chu(moTa)}" aria-live="polite">${chu(moTa)}</figcaption><div class="bd-ve">${vach.map((v) => `<i class="vach" style="bottom:${v / tran * 100}%"><span>${coSo(v)}</span></i>`).join("")}${moc ? `<i class="moc" style="bottom:${moc / tran * 100}%"></i>` : ""}<div class="cac-cot">${cot.map((c) => `<div class="cot" tabindex="0" role="img" aria-label="${chu(c.ten)}: ${coSo(c.v)} ${donVi}"><b style="height:${c.v / tran * 100}%"></b></div>`).join("")}</div></div><div class="truc" aria-hidden="true">${cot.map((c, i) => `<span>${(cot.length - 1 - i) % cach ? "" : chu(c.nhan)}</span>`).join("")}</div></figure>`;
}
function noiCot(g) { $$(".bd", g).forEach((f) => { const t = $("figcaption", f), ve = (e) => { const c = e.target.closest?.(".cot"); t.textContent = c ? c.getAttribute("aria-label") : t.dataset.goc; }; for (const s of ["pointerover", "focusin", "click"]) f.addEventListener(s, ve); f.addEventListener("pointerleave", () => (t.textContent = t.dataset.goc)); f.addEventListener("focusout", () => (t.textContent = t.dataset.goc)); }); }
const bangSo = (tieuDe, dau, dong) => `<details class="bang-so"><summary>${tieuDe}</summary><table class="bang so-lieu"><thead><tr>${dau.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${dong.map((d) => `<tr>${d.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></details>`;
const thanhNgang = (ten, pt, ghiThem) => `<div class="ngang"><span>${ten}<small>${ghiThem}</small></span><div><i style="width:${pt}%"></i></div><b>${pt}%</b></div>`;

function goiY() {
  const on = canOn().length, san = BAI.filter((b) => b.san), yeu = san.map((b) => [b, diemBai(b.ma).cao]).filter(([, d]) => d != null && d < 90).sort((a, b) => a[1] - b[1])[0], tiep = san.find((b) => !xongBuoc(b.ma, 6)), r = gomNgay(Array.from({ length: 30 }, (_, i) => themNgay(-i))), kn = Object.entries(r.k).filter(([k, [n]]) => k !== "noi" && n >= 10).map(([k, [n, d]]) => [k, phanTram(d, n)]).sort((a, b) => a[1] - b[1])[0], l = [];
  if (on) l.push(["#/on", `Ôn ${on} từ đến hạn`, "Ôn đúng ngày thì nhớ lâu hơn"]);
  const cau = cauDenHan().length; if (cau) l.push(["#/on-cau", `Ôn ${cau} câu đã sai`, "Ngữ pháp, nghe, đọc, ghép câu"]);
  if (yeu) l.push([`#/bai/${yeu[0].ma}/6`, `Làm lại bài kiểm tra: ${chu(yeu[0].viet)}`, `${yeu[0].cuon.ten}, bài ${yeu[0].so}, cao nhất ${yeu[1]}%`]);
  if (kn && kn[1] < 80) l.push([`#/bai/${(tiep || san.at(-1)).ma}/${{ np: 3, tv: 1 }[kn[0]] || 4}`, `Tập thêm phần ${KY_NANG[kn[0]].toLowerCase()}`, `30 ngày qua đúng ${kn[1]}%, thấp nhất trong các kỹ năng`]);
  const de = CUON.flatMap(cacDe).find((x) => x.cao == null && x.bai.every((b) => xongBuoc(b.ma, 6))); if (de) l.push([`#/thi/${de.ma}`, `${de.ten} ${de.cuon.ten}`, `Đã học xong ${de.pham}, làm ${soCauDe(de.loai)} câu để xem còn hổng chỗ nào`]);
  if (tiep) l.push([`#/bai/${tiep.ma}/${[1, 2, 3, 4, 5, 6].find((x) => !xongBuoc(tiep.ma, x))}`, `${soBuoc(tiep.ma) ? "Học tiếp" : "Bắt đầu"}: ${chu(tiep.viet)}`, `${tiep.cuon.ten}, bài ${tiep.so}, xong ${soBuoc(tiep.ma)}/6 bước`]);
  return l.slice(0, 4);
}
function veHoatDong(g) {
  const n = +DO.khoang, cac = Array.from({ length: n }, (_, i) => themNgay(i - n + 1)), [ten, lay, dv] = SO_DO[DO.so], nhom = n === 84 ? Array.from({ length: 12 }, (_, i) => cac.slice(i * 7, i * 7 + 7)) : cac.map((c) => [c]), so = nhom.map((x) => gomNgay(x)), r = gomNgay(cac), hoc = cac.filter((c) => { const x = gomNgay([c]); return x.p || x.n || x.tu || doc("ngay", []).includes(c); }).length;
  const tenN = (x) => x.length > 1 ? `${ngayNgan(x[0])} – ${ngayNgan(x.at(-1))}` : `${thuCua(x[0])} ${ngayNgan(x[0])}`, cot = nhom.map((x, i) => ({ nhan: n === 7 ? (x[0] === ngay() ? "Nay" : thuCua(x[0])) : ngayNgan(x[0]), ten: tenN(x), v: lay(so[i]) })), pt = phanTram(r.d, r.n), kn = Object.keys(KY_NANG).filter((k) => r.k[k]?.[0]);
  g.innerHTML = `<div class="hang loc"><div class="gat" role="group" aria-label="Khoảng thời gian">${Object.entries(KHOANG).map(([k, t]) => `<button data-khoang="${k}" aria-pressed="${k === DO.khoang}">${t}</button>`).join("")}</div><div class="gat" role="group" aria-label="Số liệu trên biểu đồ">${Object.entries(SO_DO).map(([k, [t]]) => `<button data-so-do="${k}" aria-pressed="${k === DO.so}">${t}</button>`).join("")}</div></div>
    <div class="hai-so vua"><div><b>${hoc}/${n}</b>ngày có học</div><div><b>${gioPhut(r.p)}</b>thời gian học</div><div><b>${coSo(r.n)}</b>câu đã làm</div><div><b>${pt == null ? "–" : pt + "%"}</b>trả lời đúng</div><div><b>${coSo(r.tu)}</b>từ mới</div></div>
    ${!cot.some((c) => c.v) ? `<p class="mach">Chưa có ${dv === "phút" ? "phút học" : dv} nào trong ${KHOANG[n]} qua.</p>` : bieuDoCot(cot, dv, `${ten} ${n === 84 ? "mỗi tuần" : "mỗi ngày"}`)}${bangSo("Xem dạng bảng", [n === 84 ? "Tuần" : "Ngày", "Phút", "Câu", "Đúng", "Từ mới"], nhom.map((x, i) => [tenN(x), Math.round(so[i].p / 60), so[i].n, so[i].n ? phanTram(so[i].d, so[i].n) + "%" : "–", so[i].tu]).reverse())}
    <h3>Tỉ lệ đúng theo kỹ năng</h3>${kn.length ? `<div class="cac-ngang">${kn.map((k) => thanhNgang(KY_NANG[k], phanTram(r.k[k][1], r.k[k][0]), `${coSo(r.k[k][0])} câu`)).join("")}</div>` : `<p class="mach">Chưa có câu nào trong ${KHOANG[n]} qua. Làm bài luyện tập, flashcard hoặc bài kiểm tra là số liệu hiện ở đây.</p>`}`;
  $$("[data-khoang]", g).forEach((b) => (b.onclick = () => { DO.khoang = b.dataset.khoang; veHoatDong(g); $(`[data-khoang="${DO.khoang}"]`, g).focus(); })); $$("[data-so-do]", g).forEach((b) => (b.onclick = () => { DO.so = b.dataset.soDo; veHoatDong(g); $(`[data-so-do="${DO.so}"]`, g).focus(); })); noiCot(g);
}
function veDiem(g) {
  const san = BAI.filter((b) => b.san), l = doc("diem", []).slice(-20), ten = (ma) => { const b = san.find((x) => x.ma === ma), d = !b && timDe(ma); return b ? `${b.cuon.ten}, bài ${b.so}` : d ? `${d.ten} ${d.cuon.ten}` : ma; };
  g.innerHTML = (l.length > 1 ? bieuDoCot(l.map(([d, ma, p]) => ({ nhan: ngayNgan(d), ten: `${ten(ma)}, ngày ${ngayNgan(d)}`, v: p })), "%", `Điểm ${l.length} lần kiểm tra gần nhất (%). Đường đứt: mức đạt 80%`, 80) : "") + CUON.map((q) => { const ds = san.filter((b) => b.cuon === q), co = ds.map((b) => diemBai(b.ma).cao).filter((x) => x != null), xong = ds.filter((b) => xongBuoc(b.ma, 6)).length, dang = ds.some((b) => soBuoc(b.ma));
    return `<details class="bang-so cuon-diem" ${dang ? "open" : ""}><summary>${q.ten}<small>${xong}/${ds.length} bài xong${co.length ? `, điểm trung bình ${Math.round(co.reduce((a, b) => a + b) / co.length)}%` : ""}</small></summary><table class="bang so-lieu"><thead><tr><th>Bài</th><th>Bước</th><th>Luyện tập</th><th>Kiểm tra</th><th>Số lần</th></tr></thead><tbody>${ds.map((b) => { const d = diemBai(b.ma), lt = luyenBai(b.ma); return `<tr><td><a href="#/bai/${b.ma}/1">${b.so}. ${chu(b.viet)}</a></td><td>${soBuoc(b.ma)}/6</td><td>${lt == null ? "–" : lt + "%"}</td><td>${d.cao == null ? "–" : `<b>${d.cao}%</b>${d.cao < 80 ? "<small>chưa đạt</small>" : ""}`}</td><td>${d.lan || "–"}</td></tr>`; }).join("")}${cacDe(q).map((x) => `<tr><td><a href="#/thi/${x.ma}">${x.ten}</a></td><td>–</td><td>–</td><td>${x.cao == null ? "–" : `<b>${x.cao}%</b>${x.cao < 80 ? "<small>chưa đạt</small>" : ""}`}</td><td>${diemBai(x.ma).lan || "–"}</td></tr>`).join("")}</tbody></table></details>`; }).join(""); noiCot(g);
}
// Phần từ vựng cần đủ kho từ của các bài: vẽ số đã học trước, tải xong thì thêm tổng số từ và nghĩa
async function veTuVung(g) {
  const o = doc("on", {}), dem = (s) => Object.keys(o).filter((t) => ttTu(t) === s).length, thuoc = dem("mastered"), dang = dem("learning");
  const ve = (kho) => {
    if (!kho && !thuoc && !dang) return void (g.innerHTML = `<p class="mach">Chưa học từ nào. <a href="#/on">Mở flashcard</a> để bắt đầu.</p>`);
    const cua = kho && new Map(kho.map((w) => [w[0], w])), tong = kho ? Math.max(kho.length, thuoc + dang) : thuoc + dang, chua = tong - thuoc - dang, ph = [["thuoc", "Đã thuộc", thuoc], ["dang", "Đang học", dang], ...(kho ? [["chua", "Chưa học", chua]] : [])];
    const lich = Array.from({ length: 7 }, (_, i) => { const d = themNgay(i); return { nhan: i ? thuCua(d) : "Nay", ten: i ? `${thuCua(d)} ${ngayNgan(d)}` : "Hôm nay, kể cả từ quá hạn", v: Object.entries(o).filter(([t, x]) => x.n && ttTu(t) !== "new" && (i ? x.n === d : x.n <= d)).length }; });
    const sai = Object.entries(o).filter(([, x]) => x.sa >= 2).sort((a, b) => b[1].sa / b[1].h - a[1].sa / a[1].h || b[1].sa - a[1].sa).slice(0, 10);
    g.innerHTML = `<div class="chong" role="img" aria-label="${ph.map(([, t, n]) => `${t} ${n}`).join(", ")}">${ph.filter((x) => x[2]).map(([k, , n]) => `<i class="${k}" style="flex-grow:${n}"></i>`).join("")}</div><ul class="chu-giai">${ph.map(([k, t, n]) => `<li><i class="${k}"></i>${t} <b>${coSo(n)}</b></li>`).join("")}</ul>
      ${lich.some((x) => x.v) ? `<h3>Lịch ôn 7 ngày tới</h3>${bieuDoCot(lich, "từ cần ôn", "Số từ cần ôn mỗi ngày")}` : ""}<h3>Từ hay sai</h3>${sai.length ? sai.map(([t, x]) => `<div class="dong-sai"><b class="th">${chu(t)}</b><button class="loa" data-doc="${chu(t)}" aria-label="Nghe ${chu(t)}"></button><span>${cua?.get(t) ? chu(cua.get(t)[2]) + "<br>" : ""}<small>sai ${x.sa}/${x.h} lần</small></span></div>`).join("") : `<p class="mach">Chưa có từ nào sai từ 2 lần trở lên.</p>`}`; noiCot(g);
  }; ve(null); try { const kho = await moiTu(); if (g.isConnected) ve(kho); } catch {}   // chưa nhập mã hoặc mất mạng: giữ bản không có tổng
}
function trangTienDo() {
  chepSo(); const nk = doc("nhat-ky", {}), dau = Object.keys(nk).sort()[0], san = BAI.filter((b) => b.san), cao = san.map((b) => diemBai(b.ma).cao).filter((x) => x != null), tuan = gomNgay(Object.keys(nk));
  chinh().innerHTML = `<h1>Tiến độ</h1><div class="hai-so tong"><div><b>${chuoi()}</b>ngày học liền<small>dài nhất ${chuoiDai()}</small></div><div><b>${san.filter((b) => xongBuoc(b.ma, 6)).length}/${san.length}</b>bài đã xong</div><div><b>${coSo(soTuDaHoc())}</b>từ đã học</div><div><b>${cao.length ? Math.round(cao.reduce((a, b) => a + b) / cao.length) + "%" : "–"}</b>điểm kiểm tra trung bình<small>${cao.length} bài đã thi</small></div><div><b>${gioPhut(tuan.p)}</b>tổng thời gian học</div></div>
    <section class="the"><h2>Nên làm tiếp</h2><ul class="goi-y">${goiY().map(([h, t, m]) => `<li><a href="${h}"><b>${t}</b><small>${m}</small></a></li>`).join("")}</ul></section>
    <section class="the" id="do-ngay"><h2>Hoạt động</h2><div class="do-than"></div><p class="mach">${dau ? `Thời gian và tỉ lệ đúng ghi từ ngày ${ngayNgan(dau)}.` : "Thời gian và tỉ lệ đúng bắt đầu ghi từ bây giờ."} Không tính lúc để máy đó không học. Phần nói do bạn tự chấm nên không tính vào tỉ lệ đúng chung.</p></section>
    <section class="the" id="do-diem"><h2>Điểm từng bài</h2><div class="do-than"></div></section><section class="the" id="do-tu"><h2>Từ vựng</h2><div class="do-than"></div></section>
    ${veDongBo()}<section class="the"><h2>Vai khi nói</h2>${chonVai()}${nutGat()}</section><section class="the"><h2>Về nội dung</h2><p>Chép theo bộ giáo trình tiếng Thái của Trường ĐH Ngoại ngữ – ĐHQG Hà Nội (tác giả Sơ cấp 1: Nguyễn Mai Phương; Sơ cấp 2: Nguyễn Thị Vân Chi). Dùng để tự học. Phần app thêm: nghĩa câu hội thoại, mẹo, câu hỏi thêm.</p></section>`;
  veHoatDong($("#do-ngay .do-than")); veDiem($("#do-diem .do-than")); veTuVung($("#do-tu .do-than"));
}
