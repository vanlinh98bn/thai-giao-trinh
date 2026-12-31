// KHO CÂU HỎI + SỔ CÂU SAI. Mỗi câu của sách có một mã để dựng lại được ở chỗ khác (ôn câu sai, đề giữa cuốn, đề cuối cuốn):
//   <bài>/np/<số> ngữ pháp · <bài>/ht/<số> nghe câu thoại · <bài>/dt/<số> điền từ hội thoại · <bài>/bs/<số> bảng số, giờ · <bài>/bt/<bài luyện>/<số> bài luyện tập · <bài>/tv/<kiểu>/<từ> từ vựng
// Số là thứ tự trong tệp bài: thêm câu thì thêm vào cuối, đừng đổi chỗ câu cũ, kẻo sổ câu sai của người học trỏ nhầm câu.
const cauNguPhap = (q) => ({ kn: "np", de: `<span class="th">${chu(theoVai(q.de))}</span>`, chon: q.chon.map((x) => `<span class="th">${chu(x)}</span>`), dung: 0, giai: chu(q.giai) });
const LOAI_CHON = ["nghe-chon", "nhin-chon"], LOAI_XEP = ["dich", "dat-hoi", "xep"];
const canVideo = (l) => l.link && !l.appNghe && !l.doan;   // phải mở video của sách mới trả lời được: không đem ra ngoài bài
const DUNG_CAU = {
  np: (b, i) => b.appCauHoi[i] && cauNguPhap(b.appCauHoi[i]),
  ht: (b, i) => { const cau = b.hoiThoai.cau, c = cau[i]; return c && { de: "Nghe và chọn nghĩa đúng", nghe: (n) => phatCau(b, c, n), chon: [c.app, ...xao(cau.filter((x) => x.app !== c.app)).slice(0, 2).map((x) => x.app)].map(chu), dung: 0, giai: `<span class="th">${chu(cauTron(c.c))}</span>` }; },
  dt: (b, i) => { const h = b.hoiThoai, c = h.cau[i]; if (!c) return; const [d, ...n] = c.dien, m = c.c.split("|"); m[m.indexOf(d)] = "＿＿＿"; return { de: `<small>${chu(h.vai[c.ai].ten)}</small><span class="th">${chu(m.join(""))}</span><small>${chu(c.app)}</small>`, chon: [d, ...n].map((x) => `<span class="th">${chu(x)}</span>`), dung: 0, giai: `<span class="th">${chu(cauTron(c.c))}</span>`, sauTra: () => phatCau(b, c) }; },
  bs: (b, i) => { const g = b.bang?.dong, d = g?.[i]; return d && { de: `<span class="lon">${chu(d[0].replace(" ...", ""))}</span>`, chon: [d, ...xao(g.filter((x) => x[0] !== d[0] && x[1] !== d[1])).slice(0, 3)].map((x) => `<span class="th">${chu(x[1])}</span>`), dung: 0, giai: `<i>${chu(d[2])}</i>`, sauTra: () => docMay(docBang(d[1])) }; },
  bt: (b, i, so) => { const l = b.luyenTap.find((x) => String(x.so) === so), c = l?.cau[i], url = l && b.am[l.am]; if (!c) return;
    if (LOAI_CHON.includes(l.loai)) return { kn: l.doan ? "dh" : undefined, de: `<span class="th ${url || c.hoi.length > 20 ? "" : "lon"}">${chu(c.hoi)}</span>`, nghe: (url || l.appNghe) && ((n) => c.o ? phat(url, c.o, n) : l.appNghe ? docMay(l.appNghe, n) : phat(url, l.o, n)), imLang: !c.o, giuThuTu: true, chon: l.hop ? l.hop.map((t) => `<span class="th">${chu(t)}</span>`) : c.chon.map(([t], k) => `<span class="th">${"กขคงจฉชซ"[k]}. ${chu(t)}</span>`), dung: c.dung, giai: [...(c.loi || []).map((x) => `<span class="th">– ${chu(x)}</span>`), ...[c.app, c.appGhi].filter(Boolean).map((x) => `<small>${chu(x)}</small>`)].join("<br>") };
    if (!LOAI_XEP.includes(l.loai)) return; const dap = c.dap.map(theoVai);
    return { de: c.v ? chu(c.v) : `<span class="th">${l.loai === "dat-hoi" ? "ตอบ: " : ""}${chu(c.hoi)}</span>${c.app ? `<small>${chu(c.app)}</small>` : ""}`, dap, manh: [...dap[0].split("|"), ...c.thua], giai: c.app && c.v ? chu(theoVai(c.app)) : `<button class="loa" data-doc="${chu(dap[0].replaceAll("|", " "))}">Nghe</button>` }; },
};
/** Câu thứ i của một loại, kèm mã. so: số bài luyện tập, chỉ dùng với "bt". */
function hoiCau(b, loai, i, so) { const q = DUNG_CAU[loai](b, i, so); return q && { ...q, id: [b.ma, loai, ...(so == null ? [] : [so]), i].join("/") }; }
function cauTheoMa(b, id) {
  const [, loai, ...con] = id.split("/");
  if (loai === "tv") { const kho = boTrung(tuBai(b)), t = con.slice(1).join("/"), w = kho.find((x) => x[0] === t); return w && { ...hoiTu(w, kho, con[0]), id }; }
  return DUNG_CAU[loai] ? hoiCau(b, loai, +con.at(-1), loai === "bt" ? con.slice(0, -1).join("/") : undefined) : undefined;
}
/** Dựng danh sách câu từ mã, kèm đề bài hoặc đoạn văn mà lúc ở trong bài học thì nằm sẵn phía trên. Mã không còn trong sách thì bỏ. */
async function dungCau(cacMa) {
  const maBai = [...new Set(cacMa.map((x) => x.split("/")[0]))].filter((m) => BAI.some((b) => b.ma === m)), cac = new Map((await Promise.all(maBai.map(layBai))).map((b) => [b.ma, b])); let truoc = "";
  return cacMa.map((id) => { const [ma, loai, so] = id.split("/"), b = cac.get(ma), q = b && cauTheoMa(b, id); if (!q) return null;
    const x = BAI.find((k) => k.ma === ma), l = loai === "bt" && b.luyenTap.find((k) => String(k.so) === so), chung = l && (l.doan || l.appNghe || l.o) ? ma + "/" + so : "", moi = !chung || chung !== truoc; truoc = chung;
    const loi = loai === "tv" ? { nghia: "Chọn nghĩa đúng", thai: "Chọn chữ Thái đúng" }[so] : loai === "np" ? "Chọn đáp án đúng" : loai === "dt" ? "Điền từ vào chỗ trống" : loai === "bs" ? "Chọn cách đọc đúng" : !l ? "" : l.loai === "dich" ? "Dịch sang tiếng Thái" : l.loai === "dat-hoi" ? "Đặt câu hỏi cho câu trả lời này" : l.loai === "xep" ? "Xếp thành câu" : l.doan ? "Đọc đoạn văn rồi trả lời" : q.nghe ? (l.o || l.appNghe ? "Bấm Nghe để nghe cả đoạn, rồi trả lời" : "Nghe và chọn đáp án đúng") : l.viet;
    return { ...q, ma, deGon: q.de, de: `<small>${x.cuon.ten}, bài ${x.so}${loi ? ". " + chu(loi) : ""}</small>${l?.doan ? `<details class="mau-sach doan-kem" ${moi ? "open" : ""}><summary>Đoạn văn</summary><p class="th">${chu(l.doan)}</p></details>` : ""}${q.de}` }; }).filter(Boolean);
}

// ---- Sổ câu sai ---- "tgt-sai": { mã câu: { c: mốc 1–5, n: ngày ôn, s: số lần sai } }. Lịch 1-3-7-14-30 ngày như từ vựng; đúng cả năm mốc thì câu rời sổ.
// Từ vựng không vào đây: từ sai đi theo lịch của flashcard.
const soSai = () => doc("sai", {}), MOI_LAN_ON = 20;
function ghiCauSai(id, ok) {
  if (id.split("/")[1] === "tv") return; const s = soSai(), x = s[id];
  if (!ok) s[id] = { c: 1, n: themNgay(MOC[0]), s: (x?.s || 0) + 1 };
  else if (!x || x.n > ngay()) return;   // chưa đến hạn mà đúng: giữ nguyên lịch
  else if (x.c >= MOC.length) delete s[id];
  else s[id] = { ...x, c: x.c + 1, n: themNgay(MOC[x.c]) };
  ghi("sai", s);
}
const cauDenHan = () => { const h = ngay(); return Object.entries(soSai()).filter(([, x]) => x.n <= h).sort((a, b) => a[1].n.localeCompare(b[1].n) || b[1].s - a[1].s).map(([id]) => id); };
const ghiNgayHoc = () => { const n = doc("ngay", []); if (!n.includes(ngay())) ghi("ngay", [...n, ngay()].slice(-400)); };
const dongCauSai = (sai) => sai.map((q) => `<div class="sai"><div>${q.deGon || q.de}</div><p>→ ${q.chon ? q.chon[q.dung] : `<span class="th">${chu(q.dap[0].replaceAll("|", " "))}</span>`}</p>${q.nghe && q.giai ? `<p>${q.giai}</p>` : ""}</div>`).join("");

async function trangOnCau() {
  const p = phienVe, han = cauDenHan(), tong = Object.keys(soSai()).length, k = chinh();
  if (!han.length) {
    const gan = Object.values(soSai()).map((x) => x.n).sort()[0];
    k.innerHTML = `<section class="khu-choi" id="on-cau"><h2>Ôn câu đã sai</h2><p>${tong ? `Hôm nay không có câu nào cần ôn. Sổ đang giữ ${tong} câu, lần ôn gần nhất là ${thuCua(gan)} ${ngayNgan(gan)}.` : "Sổ chưa có câu nào. Câu ngữ pháp, nghe, đọc hay ghép câu mà bạn trả lời sai sẽ tự vào đây."}</p><a class="nut" href="#/">Về trang chủ</a></section>`; return;
  }
  k.innerHTML = `<p class="mach">Đang lấy câu…</p>`; const lay = han.slice(0, MOI_LAN_ON), ds = await dungCau(lay); if (p !== phienVe) return;
  // Câu không còn trong sách (bài đã sửa) thì bỏ khỏi sổ
  const con = new Set(ds.map((q) => q.id)), mat = lay.filter((id) => !con.has(id)); if (mat.length) { const s = soSai(); mat.forEach((id) => delete s[id]); ghi("sai", s); return trangOnCau(); }
  k.innerHTML = `<div class="ben-choi"><a class="lui" href="#/on">← Flashcard</a><section class="khu-choi" id="on-cau"></section></div>`; const o = $("#on-cau");
  const lam = (cac, lai) => choiCauHoi(o, cac, (d, n, sai) => {
    chepSo(); ghiNgayHoc(); const them = cauDenHan().length;
    o.innerHTML = `<h2>${d === n ? "Đúng hết!" : "Xong lượt ôn"}</h2><p>Đúng ${d}/${n} câu. ${lai ? "Lượt làm lại không đổi lịch ôn." : sai.length ? "Câu đúng sẽ lùi ngày ôn, câu sai mai ôn lại." : "Các câu này sẽ lùi ngày ôn."}</p>${sai.length ? `<details open><summary>${sai.length} câu sai</summary>${dongCauSai(sai)}</details>` : ""}<div class="hang">${sai.length ? `<button class="nut" data-lai>Làm lại câu sai</button>` : ""}${them ? `<button class="nut ${sai.length ? "nhat" : ""}" data-them>Ôn tiếp ${them} câu</button>` : ""}<a class="nut nhat" href="#/">Về trang chủ</a></div>`;
    $("[data-lai]", o)?.addEventListener("click", () => lam(sai, true)); $("[data-them]", o)?.addEventListener("click", hienTrang); scrollTo(0, 0);
  }, { cuon: true });
  lam(ds);
}
