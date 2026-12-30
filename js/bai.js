// MỘT BÀI HỌC: 6 bước. Mỗi hàm veBuocN(b, khung) vẽ một bước.
// Câu hội thoại: có tiếng thật thì phát, sách không có file nghe thì phát giọng thu sẵn của app
const phatCau = (b, c, nut, am = b.hoiThoai.am) => c.o && b.am[am] ? phat(b.am[am], c.o, nut) : docMay(cauTron(c.c), nut);
const TD = () => doc("tien-do", {});
function danhDau(ma, buoc, diem) { const t = TD(), x = (t[ma] ??= { b: {} }); x.b[buoc] = ngay(); if (diem != null) x.d = Math.max(x.d || 0, diem); ghi("tien-do", t); const n = doc("ngay", []); if (!n.includes(ngay())) ghi("ngay", [...n, ngay()].slice(-400)); }
const xongBuoc = (ma, b) => !!TD()[ma]?.b?.[b];
const dauMuc = (nhan, thai, viet) => `<h2 class="muc">${nhan ? `<span>${nhan}</span>` : ""}<span><b class="th">${chu(thai)}</b>${viet ? `<small>${chu(viet)}</small>` : ""}</span></h2>`;
const viDu = ([loai, c, v]) => `<div class="vi-du"><p class="th">${cauTu(c)}</p><button class="loa" data-doc="${chu(cauTron(c))}" aria-label="Nghe câu ví dụ"></button><p class="nghia">${chu(v)}</p></div>`;
const theTu = ([t, pa, v, vd], b) => `<li class="the-tu"><div class="dau-tu"><b class="th">${chu(t)}</b><button class="loa" data-doc="${chu(t)}" aria-label="Nghe ${chu(t)}"></button><i class="pa">${chu(pa)}</i><small>${chu(vd[0])}</small></div><p class="nghia">${chu(v)}</p>${b.appGhiChuTu[t] ? `<small>${chu(b.appGhiChuTu[t])}</small>` : ""}${viDu(vd)}${nutTT(t)}</li>`;
const chonVai = () => `<div class="chon-vai"><span>Bạn nói vai nào?</span><button data-vai="nu" aria-pressed="${CD.vai === "nu"}">ดิฉัน … ค่ะ</button><button data-vai="nam" aria-pressed="${CD.vai === "nam"}">ผม … ครับ</button></div>`;
const noi = (nhan = "Xong, sang bước tiếp") => `<button class="nut to" data-xong-buoc>${nhan}</button>`;
const nutGat = () => `<div class="gat"><button data-gat="nghia" aria-pressed="${CD.nghia}">Nghĩa</button><button data-gat="phienAm" aria-pressed="${CD.phienAm}">Phiên âm</button><button data-gat="cham" aria-pressed="${CD.cham}">Đọc chậm</button></div>`;

// Bảng số, bảng giờ: chép nguyên bảng của sách, kèm nút đố nhanh
const docBang = (t) => t.split("/")[0].replace(/\(.*?\)/g, "").trim();
const veBang = (g) => !g ? "" : `${g.thai ? dauMuc("", g.thai, g.viet) : ""}<table class="bang"><thead><tr>${g.cot.slice(0, 3).map((c) => `<th class="th">${chu(c)}</th>`).join("")}<th></th></tr></thead><tbody>${g.dong.map(([so, t, pa, nhom], i) => `${nhom !== g.dong[i - 1]?.[3] ? `<tr class="nhom"><th colspan="4" class="th">${chu(nhom)}</th></tr>` : ""}<tr><td>${chu(so)}</td><td class="th">${chu(t)}</td><td><i class="pa">${chu(pa)}</i></td><td><button class="loa" data-doc="${chu(docBang(t))}" aria-label="Nghe ${chu(t)}"></button></td></tr>`).join("")}</tbody></table>${g.appMeo ? `<p class="meo"><b>Mẹo của app:</b> ${chu(g.appMeo)}</p>` : ""}<section class="khu-choi" id="do-bang"><h3>Đố nhanh 10 câu</h3><p>${chu(g.appDo || "Nhìn số, chọn cách đọc tiếng Thái.")}</p><button class="nut" data-do>Bắt đầu</button></section>`;
function doBang(g) { const o = $("#do-bang"); choiCauHoi(o, xao(g.dong).slice(0, 10).map((d) => ({ de: `<span class="lon">${chu(d[0].replace(" ...", ""))}</span>`, chon: [d, ...xao(g.dong.filter((x) => x[0] !== d[0] && x[1] !== d[1])).slice(0, 3)].map((x) => `<span class="th">${chu(x[1])}</span>`), dung: 0, giai: `<i>${chu(d[2])}</i>`, sauTra: () => docMay(docBang(d[1])) })), (d, n) => { o.innerHTML = `<h3>${d === n ? "Đúng hết!" : "Xong"}</h3><p>Đúng ${d}/${n}.</p><button class="nut" data-do>Làm lại</button>`; $("[data-do]", o).onclick = () => doBang(g); }); }
const veBangTu = (x, b) => `${dauMuc(x.nhan || "", x.thai, x.viet)}${x.appGhi ? `<p class="mach">${chu(x.appGhi)}</p>` : ""}<ul class="ds-tu">${x.tu.map((t) => theTu(t, b)).join("")}</ul>${(x.ghi || []).map((t) => `<p class="th">${chu(t)}</p>`).join("")}`;

function veBuoc1(b, k) {
  const dau = (b.bangTu || []).filter((x) => x.nhan), sau = (b.bangTu || []).filter((x) => !x.nhan);
  k.innerHTML = `<div class="muc-tieu"><b>Mục tiêu bài học</b><ul>${b.mucTieu.map((x) => `<li>${chu(x)}</li>`).join("")}</ul></div>
    ${b.hoiDap.length ? dauMuc("A", "ถาม-ตอบ", "Hỏi đáp") : ""}<div class="hoi-dap" ${b.hoiDap.length ? "" : "hidden"}>${b.hoiDap.map((x) => `<div><span class="th">${cauTu(x.c)}</span><button class="loa" data-doc="${chu(cauTron(x.c))}" aria-label="Nghe"></button>${x.app ? `<small>${chu(x.app)}</small>` : ""}</div>`).join("")}</div>
    ${dau.map((x) => veBangTu(x, b)).join("")}${b.bang && !b.bang.thai ? veBang(b.bang) : ""}${dauMuc("B", "คำศัพท์", "Từ vựng")}<div class="hang"><a class="nut" href="#/on/${b.ma}">Học bằng flashcard</a>${nutGat()}</div>${b.bang?.thai ? veBang(b.bang) : ""}<ul class="ds-tu">${b.tuVung.map((t) => theTu(t, b)).join("")}</ul>${sau.map((x) => veBangTu(x, b)).join("")}
    ${b.moRong.length ? `${dauMuc("F", "คำศัพท์เพิ่มเติม", "Từ vựng mở rộng")}<ul class="ds-tu">${b.moRong.map((t) => theTu(t, b)).join("")}</ul>` : ""}${noi()}`;
  if (b.bang) $("[data-do]", k).onclick = () => doBang(b.bang);
}

function veBuoc2(b, k) {
  const h = b.hoiThoai;
  k.innerHTML = `${dauMuc("C", "บทสนทนา", "Hội thoại")}<p class="tinh-huong"><b>สถานการณ์:</b> <span class="th">${chu(h.thai)}</span><br><b>Tình huống:</b> ${chu(h.viet)}</p>${nutGat()}
    <div class="hang"><button class="nut" data-ca-bai>Nghe cả hội thoại</button></div><div class="tro"><button data-dong-vai>Đóng vai</button><button data-dien>Điền từ</button><button data-xep>Xếp hội thoại</button><button data-nhac>Bật ra tiếng Thái</button></div><p class="mach">${h.appViet ? "Sách không có hội thoại cho bài này. Hội thoại và giọng đọc do app thêm." : b.am[h.am] ? "Giọng người Thái trong sách." : "Sách không kèm file nghe. Giọng đọc do app thêm."} Chạm vào từ để xem nghĩa.</p>
    <div id="thoai" class="thoai">${h.cau.map((c, i) => `<div class="cau ${c.ai === h.cau[0].ai ? "" : "phai"}" data-cau="${i}"><span class="mat">${chu(h.vai[c.ai].ten)}</span><div class="bong"><p class="th">${cauTu(c.c)}</p><p class="nghia">${chu(c.app)}</p>${c.appGhi ? `<small>${chu(c.appGhi)}</small>` : ""}</div><button class="loa" data-phat="${i}" aria-label="Nghe câu ${i + 1}"></button></div>`).join("")}</div>${noi()}`;
  const khung = $("#thoai"); let dang = false;
  const nut = $("[data-ca-bai]", k); const nhan = (t) => (nut.textContent = t);
  khung.addEventListener("click", (e) => { const n = e.target.closest("[data-phat]"); if (n) { dang = false; nhan("Nghe cả hội thoại"); phatCau(b, h.cau[+n.dataset.phat], n); } });
  nut.onclick = async () => { if (dang) { dang = false; dungTieng(); return nhan("Nghe cả hội thoại"); } dang = true; nhan("Dừng");
    for (let i = 0; i < h.cau.length && dang; i++) { const o = $(`[data-cau="${i}"]`, khung); if (!o) break; o.scrollIntoView({ block: "nearest", behavior: "smooth" }); if (!(await phatCau(b, h.cau[i], o))) break; } dang = false; nhan("Nghe cả hội thoại"); };
  for (const [m, f] of [["dien", dienTu], ["xep", xepThoai], ["nhac", nhacDap]]) $(`[data-${m}]`, k).onclick = () => { dang = false; dungTieng(); f(b, k); };
  $("[data-dong-vai]", k).onclick = () => { dang = false; dungTieng(); dongVai(b, k); };
}
function dongVai(b, k) {
  const h = b.hoiThoai;
  k.innerHTML = `<section class="khu-choi"><h3>Bạn muốn vào vai ai?</h3><div class="chon hai">${Object.entries(h.vai).map(([m, v]) => `<button data-m="${m}">${chu(v.viet)}</button>`).join("")}</div></section>`;
  $$("[data-m]", k).forEach((n) => (n.onclick = () => {
    const toi = n.dataset.m; let i = 0;
    k.innerHTML = `<div class="hang"><b>Bạn là ${chu(h.vai[toi].viet)}</b><button class="nut nhat" data-thoi>Thôi đóng vai</button></div><div id="vai" class="thoai"></div><div id="dk"></div>`;
    $("[data-thoi]", k).onclick = () => { dungTieng(); veBuoc2(b, k); };
    const them = (c, an) => { $("#vai").insertAdjacentHTML("beforeend", `<div class="cau ${c.ai === toi ? "phai" : ""}"><span class="mat">${chu(h.vai[c.ai].ten)}</span><div class="bong">${an ? `<p>Bạn nói: <b>${chu(c.app)}</b></p>` : `<p class="th">${cauTu(c.c)}</p><p class="nghia">${chu(c.app)}</p>`}</div></div>`); const o = $("#vai").lastElementChild; o.scrollIntoView({ block: "center", behavior: "smooth" }); return o; };
    const buoc = async () => { const dk = $("#dk"); if (!dk) return; dk.innerHTML = "";
      if (i >= h.cau.length) { dk.innerHTML = `<section class="khu-choi"><h3>Hết hội thoại!</h3><div class="hang"><button class="nut" data-lai>Đổi vai, nói lại</button><button class="nut nhat" data-ve>Về hội thoại</button></div></section>`; $("[data-lai]", dk).onclick = () => dongVai(b, k); $("[data-ve]", dk).onclick = () => veBuoc2(b, k); return dk.scrollIntoView({ block: "end", behavior: "smooth" }); }
      const c = h.cau[i++]; if (c.ai !== toi) { const o = them(c); await phatCau(b, c, o); return o.isConnected && buoc(); }
      const o = them(c, true); dk.innerHTML = `<button class="nut to" data-mo>Tôi nói xong, xem câu đúng</button>`; $("[data-mo]", dk).onclick = () => { $(".bong", o).innerHTML = `<p class="th">${cauTu(c.c)}</p><p class="nghia">${chu(c.app)}</p>`; phatCau(b, c, o); dk.innerHTML = `<button class="nut to" data-t>Tiếp</button>`; $("[data-t]", dk).onclick = buoc; }; };
    buoc();
  }));
}

// Trò quanh hội thoại: điền từ, xếp thứ tự câu, nhắc – chờ – đáp
function khungTro(b, k) { k.innerHTML = `<button class="lui" data-lui>← Hội thoại</button><section class="khu-choi" id="tro"></section>`; $("[data-lui]", k).onclick = () => { dungTieng(); veBuoc2(b, k); }; k.scrollIntoView(); return $("#tro"); }
function hetTro(o, b, k, tieu, loi, lai) { o.innerHTML = `<h3>${tieu}</h3><p>${loi}</p><div class="hang"><button class="nut" data-l>Chơi lại</button><button class="nut nhat" data-v>Về hội thoại</button></div>`; $("[data-l]", o).onclick = lai; $("[data-v]", o).onclick = () => veBuoc2(b, k); }
function dienTu(b, k) { const o = khungTro(b, k), h = b.hoiThoai;
  choiCauHoi(o, h.cau.map((c) => { const [d, ...n] = c.dien, m = c.c.split("|"); m[m.indexOf(d)] = "＿＿＿"; return { de: `<small>${chu(h.vai[c.ai].ten)}</small><span class="th">${chu(m.join(""))}</span><small>${chu(c.app)}</small>`, chon: [d, ...n].map((x) => `<span class="th">${chu(x)}</span>`), dung: 0, giai: `<span class="th">${chu(cauTron(c.c))}</span>`, sauTra: () => phatCau(b, c) }; }), (d, n) => hetTro(o, b, k, d === n ? "Đúng hết!" : "Xong", `Đúng ${d}/${n}.`, () => dienTu(b, k))); }
function xepThoai(b, k) { const o = khungTro(b, k), h = b.hoiThoai; let i = 0, nham = 0;
  o.innerHTML = `<h3>Xếp lại hội thoại</h3><p>Chạm các câu theo đúng thứ tự.</p><div class="thoai" id="da"></div><div class="chon" id="con">${xao(h.cau.map((_, j) => j)).map((j) => `<button data-j="${j}"><span class="th">${chu(cauTron(h.cau[j].c))}</span></button>`).join("")}</div>`;
  $$("[data-j]", o).forEach((n) => (n.onclick = () => { if (+n.dataset.j !== i) { nham++; n.classList.add("hong"); return setTimeout(() => n.classList.remove("hong"), 500); }
    const c = h.cau[i++]; n.remove(); $("#da").insertAdjacentHTML("beforeend", `<div class="cau ${c.ai === h.cau[0].ai ? "" : "phai"}"><span class="mat">${chu(h.vai[c.ai].ten)}</span><div class="bong"><p class="th">${chu(cauTron(c.c))}</p></div></div>`); phatCau(b, c).then((x) => { if (i >= h.cau.length && x && o.isConnected) hetTro(o, b, k, nham ? "Xếp xong!" : "Không nhầm câu nào!", `Chạm nhầm ${nham} lần.`, () => xepThoai(b, k)); }); })); }
function nhacDap(b, k) { const o = khungTro(b, k), noiTheo = b.luyenTap.filter((l) => l.loai === "nghe-noi").flatMap((l) => l.cau.map((c) => [c, l.am])), ds = xao([...b.hoiThoai.cau.map((c) => [c, b.hoiThoai.am]), ...noiTheo]).slice(0, 10); let dung = false; const cho = (n) => new Promise((r) => setTimeout(r, n)), con = () => o.isConnected && !dung;
  o.innerHTML = `<h3>Bật ra tiếng Thái</h3><p>Đọc câu tiếng Việt, nói to tiếng Thái trong 5 giây, rồi nghe người Thái nói. Tự chạy 10 câu, không cần chạm.</p><button class="nut to" data-b>Bắt đầu</button>`;
  $("[data-b]", o).onclick = async () => { let i = 0; for (const [c, am] of ds) { if (!con()) return; o.innerHTML = `<p class="dem">Câu ${++i}/${ds.length}</p><div class="de">${chu(c.app)}</div><div class="dong-ho"><i></i></div><div class="dap"></div><button class="nut nhat" data-x>Dừng</button>`; $("[data-x]", o).onclick = () => { dung = true; dungTieng(); veBuoc2(b, k); };
      await cho(5000); if (!con()) return; $(".dong-ho", o).remove(); $(".dap", o).innerHTML = `<div class="de"><span class="th">${cauTu(c.c)}</span></div>`; for (let l = 0; l < 2; l++) { if (!(await phatCau(b, c, null, am)) || !con()) return; await cho(1200); } }
    if (con()) hetTro(o, b, k, "Xong 10 câu!", "Làm lại sẽ ra thứ tự khác.", () => nhacDap(b, k)); }; }

function veBuoc3(b, k) {
  const loaCau = (t) => { if (/กริยา|คำนาม/.test(t)) return "<span></span>"; const s = t.replace(/\/ผม|\/อยู่/g, "").replace(/\s*\+\s*/g, "").replace(/\s*\.{3,}\s*/g, " ").split("/")[0].trim(); return `<button class="loa" data-doc="${chu(s)}" aria-label="Nghe"></button>`; };
  const hop = (h) => `<div class="hop">${h.map(([t, v]) => `<div><span class="th">${chu(t)}</span><span>${chu(v)}</span>${loaCau(t)}</div>`).join("")}</div>`, doan = (x, l = "") => (x ? [x].flat() : []).map((t) => `<p class="${l}">${chu(t)}</p>`).join("");
  k.innerHTML = dauMuc("D", "ไวยากรณ์", "Ngữ pháp") + b.nguPhap.map((g) => `<section class="np"><h3><span>${g.muc}</span><span><b class="th">${chu(g.thai)}</b> <small>(${chu(g.viet)})</small></span></h3>${doan(g.gioiThai, "th")}${doan(g.gioi)}${g.y ? `<ol>${g.y.map((x) => `<li>${chu(x)}</li>`).join("")}</ol>` : ""}${(g.hop || []).map(hop).join("")}${g.luuY ? `<p><b>Lưu ý:</b></p>${doan(g.luuY)}` : ""}${g.viDu ? `<p><b class="th">ตัวอย่าง</b> (Ví dụ):</p>${hop(g.viDu)}` : ""}${g.appMeo ? `<p class="meo"><b>Mẹo của app:</b> ${chu(g.appMeo)}</p>` : ""}</section>`).join("") + `<section class="khu-choi" id="np-thu"><h3>Thử ngay ${b.appCauHoi.length} câu</h3><button class="nut" data-thu>Bắt đầu</button></section>${noi()}`;
  const o = $("#np-thu"); $("[data-thu]", o).onclick = function thu() { choiCauHoi(o, b.appCauHoi.map(cauNguPhap), (d, n) => { o.innerHTML = `<h3>${d === n ? "Nắm chắc rồi!" : "Xong"}</h3><p>Đúng ${d}/${n}.</p><button class="nut" data-thu>Làm lại</button>`; $("[data-thu]", o).onclick = thu; }); };
}
const cauNguPhap = (q) => ({ kn: "np", de: `<span class="th">${chu(theoVai(q.de))}</span>`, chon: q.chon.map((x) => `<span class="th">${chu(x)}</span>`), dung: 0, giai: chu(q.giai) });

function veBuoc4(b, k) {
  const T = { "nghe-chon": "Nghe và chọn", "nghe-noi": "Nghe và nói theo", "tra-loi": "Trả lời câu hỏi", dich: "Dịch sang tiếng Thái", "nhin-chon": "Nhìn và chọn", "dat-hoi": "Đặt câu hỏi", xep: "Xếp thành câu" }, tenBai = (l) => String(l.so).startsWith("thêm") ? "Bài thêm của app" : "Bài " + l.so, loaiBai = (l) => l.appNghe ? (l.loai === "tra-loi" ? "Nghe và trả lời" : "Nghe và chọn") : l.doan ? "Đọc hiểu" : l.am && l.loai === "tra-loi" ? "Nghe và trả lời" : T[l.loai];
  const ve = () => { const x = doc("luyen", {})[b.ma] || {};
    k.innerHTML = `${dauMuc("E", "แบบฝึกหัด", "Bài luyện tập")}${chonVai()}<div class="ds-bt">${b.luyenTap.map((l, i) => `<button data-l="${i}"><span><b>${tenBai(l)}. ${loaiBai(l)}</b><small>${chu(l.viet)}</small></span><em>${x[l.so] ? "Đúng " + x[l.so] : l.cau.length + " câu"}</em></button>`).join("")}</div>${noi()}`;
    $$("[data-l]", k).forEach((n) => (n.onclick = () => lam(b.luyenTap[+n.dataset.l]))); };
  const luu = (l, kq) => { const x = doc("luyen", {}); (x[b.ma] ??= {})[l.so] = kq; ghi("luyen", x); };
  const lam = (l, vao) => {
    const url = b.am[l.am], ngheDoan = (n) => l.appNghe ? docMay(l.appNghe, n) : phat(url, l.o, n); k.innerHTML = `<button class="lui" data-lui>← Các bài luyện tập</button><p class="de-bai">${String(l.so).startsWith("thêm") ? "" : `<b>แบบฝึกหัดที่ ${l.so}:</b> `}${l.thai ? `<span class="th">${chu(l.thai)}</span><br>` : ""}${chu(l.viet)}</p>${l.appGhi ? `<p class="mach">${chu(l.appGhi)}</p>` : ""}${url && l.cau.every((c) => !c.loi && !c.c) ? `<p class="mach">Sách không in lời file nghe này.</p>` : ""}${l.appNghe ? `<p class="mach">Sách không kèm file nghe. Đoạn nghe do app viết theo câu hỏi của sách, giọng đọc do app thêm.</p>` : ""}${l.link ? `<p class="mach">${[l.link].flat().map((u, i, d) => `<a href="${chu(u)}" target="_blank" rel="noopener">Mở video ${d.length > 1 ? i + 1 : "của sách"}</a>`).join(", ")}</p>` : ""}<div id="lam"></div>`; $("[data-lui]", k).onclick = () => { dungTieng(); ve(); }; const o = $("#lam");
    const het = (d, n) => { luu(l, `${d}/${n}`); o.innerHTML = `<section class="khu-choi"><h3>${d === n ? "Đúng hết!" : "Xong bài"}</h3><p>${d}/${n} câu.</p><div class="hang"><button class="nut" data-lai>Làm lại</button><button class="nut nhat" data-ve>Bài khác</button></div></section>`; $("[data-lai]", o).onclick = () => lam(l); $("[data-ve]", o).onclick = ve; };
    // Bài đọc, bài nghe cả đoạn: xem đoạn (và các câu hỏi) trước, bấm nút mới vào trả lời; lúc trả lời vẫn mở lại được
    if ((l.doan || l.o || l.appNghe) && !vao) { const deCau = l.cau.map((c) => `<li class="th">${chu(c.hoi)}</li>`).join("");
      o.innerHTML = `<div class="doan-doc">${l.doan ? `<p class="th">${chu(l.doan)}</p><button class="loa" data-doc="${chu(l.doan)}" aria-label="Nghe đoạn văn"></button><details><summary>Bản dịch</summary><p>${chu(l.appDoan)}</p></details>` : `<button class="nut nghe" data-ca>Nghe cả đoạn</button>`}<ol>${deCau}</ol><button class="nut to" data-vao>Vào trả lời</button></div>`;
      if (!l.doan) $("[data-ca]", o).onclick = (e) => ngheDoan(e.currentTarget); $("[data-vao]", o).onclick = () => { dungTieng(); lam(l, true); }; return k.scrollIntoView({ block: "start" }); }
    if (l.doan) o.insertAdjacentHTML("beforebegin", `<details class="mau-sach"><summary>Xem lại đoạn văn</summary><p class="th">${chu(l.doan)}</p></details>`); if (l.appNghe) o.insertAdjacentHTML("beforebegin", `<details class="mau-sach"><summary>Xem lời đoạn nghe</summary><p class="th">${chu(l.appNghe)}</p><p>${chu(l.appNgheViet)}</p></details>`);
    if (l.loai === "nghe-chon" || l.loai === "nhin-chon") choiCauHoi(o, l.cau.map((c) => ({ kn: l.doan ? "dh" : undefined, de: `<span class="th ${url || c.hoi.length > 20 ? "" : "lon"}">${chu(c.hoi)}</span>`, nghe: (url || l.appNghe) && ((n) => c.o ? phat(url, c.o, n) : ngheDoan(n)), imLang: !c.o, giuThuTu: true, chon: l.hop ? l.hop.map((t) => `<span class="th">${chu(t)}</span>`) : c.chon.map(([t], i) => `<span class="th">${"กขคงจฉชซ"[i]}. ${chu(t)}</span>`), dung: c.dung, giai: [...(c.loi || []).map((x) => `<span class="th">– ${chu(x)}</span>`), ...[c.app, c.appGhi].filter(Boolean).map((x) => `<small>${chu(x)}</small>`)].join("<br>") })), het);
    else if (["dich", "dat-hoi", "xep"].includes(l.loai)) choiCauHoi(o, l.cau.map((c) => { const dap = c.dap.map(theoVai); return { de: c.v ? chu(c.v) : `<span class="th">${l.loai === "dat-hoi" ? "ตอบ: " : ""}${chu(c.hoi)}</span>${c.app ? `<small>${chu(c.app)}</small>` : ""}`, dap, manh: [...dap[0].split("|"), ...c.thua], giai: c.app && c.v ? chu(theoVai(c.app)) : `<button class="loa" data-doc="${chu(dap[0].replaceAll("|", " "))}">Nghe</button>` }; }), het);
    else { let i = 0, d = 0; const buoc = () => { if (i >= l.cau.length) return het(d, l.cau.length); const c = l.cau[i], noiTheo = l.loai === "nghe-noi";
      o.innerHTML = `<div class="hoi"><div class="thanh"><i style="width:${i / l.cau.length * 100}%"></i></div><p class="dem">Câu ${i + 1}/${l.cau.length}</p><div class="de"><span class="th">${noiTheo ? cauTu(c.c) : chu(c.hoi)}</span></div>${noiTheo ? `<p class="nghia-luon">${chu(c.app)}</p>${c.appGhi ? `<p class="meo"><b>Ghi chú:</b> ${chu(c.appGhi)}</p>` : ""}` : ""}<div class="hang"><button class="nut nghe" data-ng>${noiTheo ? "Nghe" : url || l.appNghe ? "Nghe lại đoạn" : "Nghe câu hỏi"}</button>${noiTheo ? "" : `<button class="nut nhat" data-mau>Xem câu mẫu</button>`}</div><div class="mau-tl"></div><p class="mach">${noiTheo ? "Nghe rồi nói to theo, xong tự chấm." : "Nói to câu trả lời của bạn rồi xem câu mẫu."}</p><div class="hang"><button class="nut nhat" data-ch="0">Chưa trôi</button><button class="nut" data-ch="1">Nói được rồi</button></div></div>`;
      const ng = $("[data-ng]", o), nghe = () => c.o ? phat(url, c.o, ng) : url || l.appNghe ? ngheDoan(ng) : docMay(c.hoi.replace(/ \/ ครับ/g, ""), ng); ng.onclick = nghe; if (!l.o && !l.appNghe) nghe();
      $("[data-mau]", o)?.addEventListener("click", () => { const m = theoVai(c.mau); $(".mau-tl", o).innerHTML = `<p class="ket ok"><span class="th">ตอบ: ${chu(m)}</span>${c.app ? `<br><small>${chu(theoVai(c.app))}</small>` : ""}</p>`; });
      $$("[data-ch]", o).forEach((n) => (n.onclick = () => { d += +n.dataset.ch; i++; ghiCau("noi", n.dataset.ch === "1"); dungTieng(); buoc(); })); }; buoc(); }
    k.scrollIntoView({ block: "start" }); if ([...$$(".chon button, .kho button", o)].some((n) => n.getBoundingClientRect().bottom > innerHeight)) o.scrollIntoView({ block: "start" });   // phần đầu dài quá thì cuộn để thấy đủ các ô trả lời
  }; ve();
}

function veBuoc5(b, k) {
  const v = b.viet5, luu = doc("viet", {})[b.ma] || {};
  const cau = () => v.appKhung.map(([c]) => theoVai(c).replace(/\[(\w+)\]/g, (_, m) => luu[m] || v.appO.find((x) => x.k === m).chon[0][0]).replaceAll("|", ""));
  const m = v.mau, doanMau = m ? `<details class="mau-sach"><summary>Đoạn mẫu trong sách</summary>${m.thai ? `<p class="de-bai"><b>แบบฝึกหัดที่ ${m.so}:</b> <span class="th">${chu(m.thai)}</span><br>${chu(m.viet)}</p>` : ""}<p class="hang"><b class="th">ตัวอย่าง</b> <button class="loa" data-doc="${chu(m.c)}" aria-label="Nghe đoạn mẫu"></button></p><p class="th">${chu(m.c)}</p><p>${chu(m.app)}</p></details>` : "";
  k.innerHTML = `${v.so ? `<p class="de-bai"><b>แบบฝึกหัดที่ ${v.so}:</b> <span class="th">${chu(v.thai)}</span><br>${chu(v.vietNam)}</p>` : ""}${v.tinhHuong ? `<ol class="tinh-huong-5">${v.tinhHuong.map(([t, n]) => `<li><span class="th">${chu(t)}</span><br>${chu(n)}</li>`).join("")}</ol>` : ""}${v.app ? `<p class="mach">${chu(v.app)}</p>` : ""}${doanMau}${chonVai()}${v.appO.map((x) => `<div class="chip"><b>${chu(x.nhan)}</b><div>${x.chon.map(([t, n], i) => `<button data-o="${x.k}" data-t="${chu(t)}" aria-pressed="${luu[x.k] ? luu[x.k] === t : !i}"><span class="th">${chu(t)}</span><small>${chu(n)}</small></button>`).join("")}</div></div>`).join("")}
    <section class="khu-choi" id="noi"></section>${noi()}`;
  const o = $("#noi");
  const xem = () => { o.innerHTML = `<h3>Lời của bạn</h3><div class="bai-viet th" id="bv">${cau().map((x) => `<p>${chu(x)}</p>`).join("")}</div><div class="hang"><button class="nut" data-ng>Nghe</button><button class="nut nhat" data-an>Che đi, tự nói</button><button class="nut nhat" data-xe>Xếp lại từ trí nhớ</button></div>`;
    $("[data-ng]", o).onclick = (e) => docMay(cau(), e.currentTarget); $("[data-an]", o).onclick = (e) => (e.currentTarget.textContent = $("#bv").classList.toggle("che") ? "Hiện lại" : "Che đi, tự nói");
    $("[data-xe]", o).onclick = () => choiCauHoi(o, v.appKhung.map(([c, n]) => { const m = theoVai(c.replace(/\{(\w+)\}/g, "|{$1}|").replace(/\[(\w+)\]/g, (_, q) => "|" + (luu[q] || v.appO.find((x) => x.k === q).chon[0][0]) + "|")).split("|").map((x) => x.trim()).filter(Boolean); return { de: chu(n), manh: [...m, ...(m.length < 4 ? ["ชื่อ"] : [])], dap: [m.join("|")], sauTra: () => docMay(m.join("")) }; }), (d, n) => { o.innerHTML = `<h3>${d === n ? "Nói trôi chảy!" : "Xong"}</h3><p>Đúng ${d}/${n} câu.</p><button class="nut" data-q>Xem lại</button>`; $("[data-q]", o).onclick = xem; }); };
  xem();
  $$("[data-o]", k).forEach((n) => (n.onclick = () => { luu[n.dataset.o] = n.dataset.t; const x = doc("viet", {}); x[b.ma] = luu; ghi("viet", x); $$(`[data-o="${n.dataset.o}"]`, k).forEach((m) => m.setAttribute("aria-pressed", m === n)); xem(); }));
}

function veBuoc6(b, k) {
  const diem = TD()[b.ma]?.d;
  k.innerHTML = `<section class="khu-choi" id="kt"><h3>Kiểm tra cuối bài</h3><p>15 câu: từ vựng, nghe, ngữ pháp, hội thoại. Đạt từ 80%.</p>${diem != null ? `<p>Điểm cao nhất: <b>${diem}%</b></p>` : ""}<button class="nut to" data-bd>Bắt đầu</button></section>`;
  $("[data-bd]", k).onclick = () => { const o = $("#kt"); choiCauHoi(o, deKiemTra(b), (d, n, sai) => { const p = Math.round(d / n * 100), dat = p >= 80; ghiDiem(b.ma, p); chepSo(); dat ? danhDau(b.ma, 6, p) : 0; sai.forEach((q) => q.tu && xongTu(q.tu, true));
    o.innerHTML = `<h3>${dat ? "Đạt rồi!" : "Gần được rồi"}</h3><p class="diem">${p}%</p><p>Đúng ${d}/${n}. ${dat ? "Từ vựng trả lời sai sẽ được ôn lại ngày mai." : "Cần 80% để qua bài. Xem lại câu sai rồi thử lần nữa."}</p>${sai.length ? `<details open><summary>${sai.length} câu sai</summary>${sai.map((q) => `<div class="sai"><div>${q.de}</div><p>→ ${q.chon ? q.chon[q.dung] : chu(q.dap[0].replaceAll("|", " "))}</p></div>`).join("")}</details>` : ""}<div class="hang"><button class="nut" data-lai>Làm đề khác</button><a class="nut nhat" href="#/">Về trang chủ</a></div>`; $("[data-lai]", o).onclick = () => veBuoc6(b, k); }); };
}
function deKiemTra(b) {
  const kho = boTrung(tuBai(b)), tu = xao(kho).slice(0, 6), h = b.hoiThoai;
  const ds = tu.map((t, i) => hoiTu(t, kho, ["nghia", "thai"][i % 2]));
  const cau = xao(h.cau);
  cau.slice(0, 4).forEach((c) => ds.push({ de: "Nghe và chọn nghĩa đúng", nghe: (n) => phatCau(b, c, n), chon: [c.app, ...xao(h.cau.filter((x) => x !== c)).slice(0, 2).map((x) => x.app)].map(chu), dung: 0, giai: `<span class="th">${chu(cauTron(c.c))}</span>` }));
  xao(b.appCauHoi).slice(0, 3).forEach((q) => ds.push(cauNguPhap(q)));
  xao(b.luyenTap.find((l) => l.loai === "dich").cau).slice(0, 2).forEach((c) => { const dap = c.dap.map(theoVai); ds.push({ de: "Xếp câu: " + chu(c.v), dap, manh: [...dap[0].split("|"), ...c.thua] }); });
  return ds;
}
