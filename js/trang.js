// CÁC TRANG: trang chủ, bài học, ôn từ, tra từ, tiến độ + khóa mã mở sách.
const MA_SACH = "tgtx-ma", KHO_BAI = "tgtx-bai-";   // không bắt đầu bằng "tgt-" nên không đi theo đồng bộ
const chinh = () => $("#noi-dung");
let phienVe = 0;
async function layBai(ma) {
  const khoa = localStorage.getItem(MA_SACH); if (!khoa) throw { khoa: true };
  try { const r = await fetch(diaChiApi("sach") + "?bai=" + ma, { headers: { "X-Ma-Sach": khoa } }); if (r.status === 401) { localStorage.removeItem(MA_SACH); throw { khoa: true }; } if (!r.ok) throw new Error("Máy chủ báo lỗi " + r.status); const b = await r.json(); try { localStorage.setItem(KHO_BAI + ma, JSON.stringify(b)); } catch {} napTu(b); return b; }
  catch (e) { if (e.khoa) throw e; const c = localStorage.getItem(KHO_BAI + ma); if (c) { const b = JSON.parse(c); napTu(b); return b; } throw e; }
}
function veKhoa() {
  chinh().innerHTML = `<section class="khu-choi"><h2>Mở sách</h2><p>Nội dung chép nguyên văn từ giáo trình nên cần mã. Mỗi máy chỉ nhập một lần.</p><div id="ma-o" aria-live="polite">••••</div><div class="phim">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "Xóa", 0].map((n) => `<button data-so="${n}">${n}</button>`).join("")}</div><p id="ma-loi" role="alert"></p></section>`;
  let m = ""; const ve = () => ($("#ma-o").textContent = "●".repeat(m.length) + "○".repeat(4 - m.length)); ve();
  $$("[data-so]").forEach((n) => (n.onclick = async () => { if (n.dataset.so === "Xóa") { m = m.slice(0, -1); return ve(); } if (m.length > 3) return; m += n.dataset.so; ve(); if (m.length < 4) return;
    try { const r = await fetch(diaChiApi("sach") + "?kiem=1", { headers: { "X-Ma-Sach": m } }); if (r.ok) { localStorage.setItem(MA_SACH, m); return hienTrang(); } $("#ma-loi").textContent = "Mã chưa đúng, thử lại nhé."; } catch { $("#ma-loi").textContent = "Không kết nối được máy chủ."; } m = ""; ve(); }));
}
const soBuoc = (ma) => Object.keys(TD()[ma]?.b || {}).length;
function chuoi() { const n = new Set(doc("ngay", [])); let d = 0; for (let i = n.has(ngay()) ? 0 : -1; n.has(themNgay(i)); i--) d++; return d; }

function trangChu() {
  const san = BAI.filter((b) => b.san), tiep = san.find((b) => !xongBuoc(b.ma, 6)) || san.at(-1), on = canOn().length, c = chuoi();
  chinh().innerHTML = `<section class="chao"><div><small>${tiep.cuon.ten}, bài ${tiep.so}${soBuoc(tiep.ma) ? ` · đã xong ${soBuoc(tiep.ma)}/6 bước` : ""}</small><h1><span class="th">${chu(tiep.thai)}</span></h1><h2>${chu(tiep.viet)}</h2>
    <div class="hang"><a class="nut" href="#/bai/${tiep.ma}/${Math.min(6, [1, 2, 3, 4, 5, 6].find((x) => !xongBuoc(tiep.ma, x)) || 1)}">${soBuoc(tiep.ma) ? "Học tiếp" : "Bắt đầu học"}</a>${on ? `<a class="nut nhat" href="#/on">Ôn ${on} từ đến hạn</a>` : ""}</div></div>
    <div class="so"><span><b>${c}</b>ngày học liền</span><span><b>${BAI.filter((b) => xongBuoc(b.ma, 6)).length}/${BAI.length}</b>bài đã xong</span></div></section>` +
    CUON.map((q) => `<section class="cuon"><h2>${q.ten}<small>${((n) => n === q.bai.length ? n + " bài" : n ? `Mới có ${n}/${q.bai.length} bài` : `${q.bai.length} bài, đang soạn`)(BAI.filter((b) => b.cuon === q && b.san).length)}</small></h2><div class="ds-bai">${BAI.filter((b) => b.cuon === q).map((b) => { const n = soBuoc(b.ma), t = `<span class="so-bai">${b.so}</span><span class="ten"><b class="th">${chu(b.thai)}</b><span>${chu(b.viet)}</span></span>`; return b.san ? `<a href="#/bai/${b.ma}/1" class="o-bai">${t}<em>${xongBuoc(b.ma, 6) ? TD()[b.ma].d + "%" : n ? n + "/6" : "Học"}</em></a>` : `<div class="o-bai cho">${t}</div>`; }).join("")}</div></section>`).join("");
}
function trangBai(b, so) {
  const i = BAI.find((x) => x.ma === b.ma);
  chinh().innerHTML = `<div class="trang-bai"><div class="ben-trai"><header class="dau-bai"><a class="lui" href="#/">← ${i.cuon.ten}</a><h1><span><small>บทที่ ${b.so}</small><b class="th">${chu(b.thai)}</b><em>${chu(b.viet)}</em></span></h1></header><nav class="cac-buoc" aria-label="Các bước">${BUOC.map((t, k) => `<a href="#/bai/${b.ma}/${k + 1}" ${k + 1 === so ? 'aria-current="step"' : ""}><span>${xongBuoc(b.ma, k + 1) ? "✓" : k + 1}</span>${t}</a>`).join("")}</nav></div><div id="buoc"></div></div>`;
  [veBuoc1, veBuoc2, veBuoc3, veBuoc4, veBuoc5, veBuoc6][so - 1](b, $("#buoc"));
  const o = $(".cac-buoc [aria-current]"); o.parentElement.scrollLeft = o.offsetLeft - o.parentElement.clientWidth / 2 + o.offsetWidth / 2;
  $("#buoc").addEventListener("click", (e) => { if (e.target.closest("[data-xong-buoc]")) { danhDau(b.ma, so); location.hash = `#/bai/${b.ma}/${so + 1}`; } });
}
// Mọi từ của các bài đã soạn, mỗi từ một lần. w = [thái, phiên âm, nghĩa, ví dụ] kèm bai (bài đầu tiên), cacBai (mã các bài có từ này), ghi (ghi chú)
async function moiTu() { const m = new Map(); const san = BAI.filter((b) => b.san), cac = await Promise.all(san.map((x) => layBai(x.ma))); for (const [i, x] of san.entries()) { const b = cac[i]; for (const t of tuBai(b)) { const w = m.get(t[0]); if (w) { if (!w.cacBai.includes(x.ma)) w.cacBai.push(x.ma); } else m.set(t[0], Object.assign([...t], { bai: x, cacBai: [x.ma], ghi: b.appGhiChuTu[t[0]] })); } } return [...m.values()]; }
async function trangTra() {
  const kho = await moiTu(), cac = BAI.filter((b) => b.san); let loc = "";
  chinh().innerHTML = `<h1>Tra từ</h1><div class="gat" id="loc"><button data-b="" aria-pressed="true">Tất cả</button>${cac.map((b) => `<button data-b="${b.ma}" aria-pressed="false">${chu(b.viet)}</button>`).join("")}</div><div class="gat" id="chu-dau"></div><ul class="ds-tu" id="kq"></ul>`;
  const dau = (t) => (t[0].match(/[ก-ฮ]/) || ["?"])[0]; let am = "";
  const ve = () => { const trong = kho.filter((t) => !loc || t.cacBai.includes(loc)), cd = [...new Set(trong.map(dau))].sort((a, b) => a.localeCompare(b, "th")); if (!cd.includes(am)) am = "";
    $("#chu-dau").innerHTML = ["", ...cd].map((c) => `<button data-am="${c}" aria-pressed="${c === am}">${c ? `<span class="th">${c}</span>` : "Mọi chữ đầu"}</button>`).join(""); $$("[data-am]").forEach((n) => (n.onclick = () => { am = n.dataset.am; ve(); }));
    $("#kq").innerHTML = trong.filter((t) => !am || dau(t) === am).map((t) => theTu(t, { appGhiChuTu: { [t[0]]: `${t.bai.cuon.ten}, bài ${t.bai.so}` } })).join(""); };
  $$("[data-b]").forEach((n) => (n.onclick = () => { loc = n.dataset.b; $$("[data-b]").forEach((x) => x.setAttribute("aria-pressed", x === n)); ve(); })); ve();
}
function trangTienDo() {
  chinh().innerHTML = `<h1>Tiến độ</h1><div class="so to"><span><b>${chuoi()}</b> ngày liền</span><span><b>${soTuDaHoc()}</b> từ đã học</span></div><section class="the"><h2>Vai khi nói</h2>${chonVai()}${nutGat()}</section>${veDongBo()}<section class="the"><h2>Về nội dung</h2><p>Chép theo bộ giáo trình tiếng Thái của Trường ĐH Ngoại ngữ – ĐHQG Hà Nội (tác giả Sơ cấp 1: Nguyễn Mai Phương; Sơ cấp 2: Nguyễn Thị Vân Chi). Dùng để tự học. Phần app thêm: nghĩa câu hội thoại, mẹo, câu hỏi thêm.</p></section>`;
}
