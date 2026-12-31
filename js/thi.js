// ĐỀ GIỮA CUỐN VÀ CUỐI CUỐN. Đề là một danh sách mã câu (xem cau.js) nên thoát giữa chừng vẫn làm tiếp được trên máy đó.
// "tgtx-thi": { mã đề: { cau: [mã câu], kq: [1|0] } } (bài đang làm dở, không đồng bộ)     "tgt-thi": { mã đề: { d: ngày, p: điểm %, bai: { mã bài: [đúng, số câu] }, kn: { kỹ năng: [đúng, số câu] } } } (kết quả gần nhất)
const DE = { giua: { ten: "Kiểm tra giữa cuốn", chia: { tv: 8, np: 6, ng: 6, dc: 5, dh: 5 } }, cuoi: { ten: "Kiểm tra cuối cuốn", chia: { tv: 10, np: 8, ng: 8, dc: 7, dh: 7 } } };
const soCauDe = (loai) => Object.values(DE[loai].chia).reduce((a, b) => a + b);
const baiCuaDe = (cuon, loai) => { const ds = BAI.filter((b) => b.cuon === cuon && b.san); return loai === "giua" ? ds.slice(0, Math.ceil(ds.length / 2)) : ds; };
const cacDe = (cuon) => Object.keys(DE).map((loai) => { const bai = baiCuaDe(cuon, loai), ma = cuon.ma + "-" + loai; return { ma, loai, cuon, bai, ten: DE[loai].ten, pham: `bài ${bai[0].so} đến ${bai.at(-1).so}`, cao: diemBai(ma).cao }; });
const timDe = (ma) => CUON.flatMap(cacDe).find((x) => x.ma === ma);
const dangLam = () => { try { return JSON.parse(localStorage.getItem("tgtx-thi")) || {}; } catch { return {}; } };
function luuDangLam(ma, x) { const t = dangLam(); if (x) t[ma] = x; else delete t[ma]; try { localStorage.setItem("tgtx-thi", JSON.stringify(t)); } catch {} }

/** Lấy n mã từ các nhóm (mỗi bài một nhóm): lần lượt mỗi bài một câu, ưu tiên bài đang có ít câu nhất trong đề. dem = { mã bài: số câu đã có }. */
function layVong(cac, n, dem) {
  const kho = xao(cac.map((x) => xao(x)).filter((x) => x.length)).map((x) => ({ x, ma: x[0].split("/")[0], lay: 0 })), ra = [];
  while (ra.length < n) { const k = kho.filter((v) => v.x.length).sort((a, b) => a.lay - b.lay || (dem[a.ma] || 0) - (dem[b.ma] || 0))[0]; if (!k) break; ra.push(k.x.pop()); k.lay++; dem[k.ma] = (dem[k.ma] || 0) + 1; }
  return ra;
}
function soanDe(cac, loai) {
  const chia = DE[loai].chia, dem = {}, bt = (b, loc) => b.luyenTap.filter((l) => !canVideo(l) && loc(l)).flatMap((l) => l.cau.map((_, i) => `${b.ma}/bt/${l.so}/${i}`));
  // Câu chung một đoạn văn hoặc đoạn nghe thì đi liền nhau, tối đa 5 câu
  const khoi = (loc, n) => { const ra = []; for (const [b, l] of xao(cac.flatMap((b) => b.luyenTap.filter((l) => !canVideo(l) && loc(l)).map((l) => [b, l])))) { if (ra.length >= n) break; const m = l.cau.slice(0, Math.min(5, n - ra.length)).map((_, i) => `${b.ma}/bt/${l.so}/${i}`); dem[b.ma] = (dem[b.ma] || 0) + m.length; ra.push(...m); } return ra; };
  // Chọn các khối đi liền nhau trước, rồi lấy câu lẻ bù cho những bài còn ít câu
  const nua = Math.floor(chia.ng / 2), nghe1 = (l) => l.loai === "nghe-chon" && l.cau.every((c) => c.o), leCo = cac.reduce((t, b) => t + bt(b, nghe1).length, 0);
  const doc1 = khoi((l) => l.loai === "nhin-chon" && l.doan, chia.dh), doan = khoi((l) => l.loai === "nghe-chon" && !nghe1(l), Math.max(0, nua - leCo)), le = layVong(cac.map((b) => bt(b, nghe1)), nua - doan.length, dem);
  // Cuốn ít bài đọc thì bù bằng bài chọn từ (mỗi bài học tối đa 2 câu), còn thiếu nữa thì thêm câu ghép
  const bu = layVong(cac.map((b) => xao(bt(b, (l) => l.loai === "nhin-chon" && !l.doan)).slice(0, 2)), chia.dh - doc1.length, dem);
  const ht = layVong(cac.map((b) => b.hoiThoai.cau.map((_, i) => `${b.ma}/ht/${i}`)), chia.ng - le.length - doan.length, dem);
  const dc = layVong(cac.map((b) => bt(b, (l) => LOAI_XEP.includes(l.loai))), chia.dc + chia.dh - doc1.length - bu.length, dem);
  const np = layVong(cac.map((b) => b.appCauHoi.map((_, i) => `${b.ma}/np/${i}`)), chia.np, dem);
  const daCo = new Set(), tv = layVong(cac.map((b) => boTrung(tuBai(b)).map((t) => t[0]).filter((t) => !daCo.has(t) && daCo.add(t)).map((t) => `${b.ma}/tv/${Math.random() < .5 ? "nghia" : "thai"}/${t}`)), chia.tv, dem);
  return [...tv, ...bu, ...np, ...ht, ...le, ...doan, ...dc, ...doc1];
}
const canHocLai = (kq) => Object.entries(kq.bai).filter(([, [d, n]]) => n - d >= 2 && d / n < .7).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
const veKetQua = (kq) => { const yeu = canHocLai(kq), ten = (ma) => { const b = BAI.find((x) => x.ma === ma); return `Bài ${b.so}: ${chu(b.viet)}`; };
  return `<h3>Nên học lại</h3>${yeu.length ? `<ul class="goi-y">${yeu.map(([ma, [d, n]]) => `<li><a href="#/bai/${ma}/1"><b>${ten(ma)}</b><small>sai ${n - d}/${n} câu</small></a></li>`).join("")}</ul>` : `<p>Không có bài nào sai nhiều.</p>`}
    <h3>Theo kỹ năng</h3><div class="cac-ngang">${Object.keys(KY_NANG).filter((k) => kq.kn[k]).map((k) => thanhNgang(KY_NANG[k], phanTram(...kq.kn[k]), `${kq.kn[k][0]}/${kq.kn[k][1]} câu`)).join("")}</div>
    <details><summary>Kết quả từng bài</summary><table class="bang so-lieu"><tbody>${Object.entries(kq.bai).sort().map(([ma, [d, n]]) => `<tr><td><a href="#/bai/${ma}/1">${ten(ma)}</a></td><td>${d}/${n}</td></tr>`).join("")}</tbody></table></details>`; };

async function trangThi(ma) {
  const de = timDe(ma); if (!de) return void (location.hash = "#/");
  const k = chinh(), n = soCauDe(de.loai), do1 = dangLam()[ma], kq = doc("thi", {})[ma], chua = de.bai.filter((b) => !xongBuoc(b.ma, 6)).length;
  k.innerHTML = `<div class="ben-choi"><a class="lui" href="#/">← Trang chủ</a><section class="khu-choi" id="thi"><h2>${de.ten} ${de.cuon.ten}</h2><p>${n} câu trộn từ ${de.pham}: từ vựng, ngữ pháp, nghe, ghép câu${de.cuon.so > 1 ? ", đọc hiểu" : ""}. Chấm ngay từng câu, đạt từ 80%. Thoát giữa chừng vẫn làm tiếp được trên máy này.</p>${chua ? `<p class="mach">Bạn còn ${chua}/${de.bai.length} bài chưa học xong trong phần này. Vẫn làm được, để biết mình đang ở đâu.</p>` : ""}
    <div class="hang">${do1 ? `<button class="nut" data-tiep-thi>Làm tiếp từ câu ${do1.kq.length + 1}</button><button class="nut nhat" data-moi>Làm đề mới</button>` : `<button class="nut to" data-moi>${kq ? "Làm đề mới" : "Bắt đầu"}</button>`}</div>${kq ? `<h3>Lần gần nhất, ngày ${ngayNgan(kq.d)}: ${kq.p}%</h3>${de.cao > kq.p ? `<p>Điểm cao nhất: ${de.cao}%</p>` : ""}${veKetQua(kq)}` : ""}</section></div>`;
  $("[data-moi]", k).onclick = () => lamDe(de); $("[data-tiep-thi]", k)?.addEventListener("click", () => lamDe(de, dangLam()[ma]));
}
async function lamDe(de, cu) {
  const p = phienVe, o = $("#thi"); o.innerHTML = `<p class="mach">Đang soạn đề…</p>`;
  let ds, kq = cu?.kq || [];
  try { const cac = await Promise.all(de.bai.map((b) => layBai(b.ma))), cau = cu?.cau || soanDe(cac, de.loai); ds = await dungCau(cau); if (p !== phienVe) return;
    if (ds.length !== cau.length && cu) { luuDangLam(de.ma); baoTin("Nội dung bài đã đổi nên đề cũ không dùng được. App soạn đề mới."); return lamDe(de); }   // sách vừa sửa
  } catch (e) { if (p !== phienVe) return; if (e.khoa) return veKhoa(); console.warn(e); o.innerHTML = `<h2>Chưa mở được đề</h2><p>Kiểm tra mạng rồi thử lại.</p><button class="nut" onclick="hienTrang()">Thử lại</button>`; return; }
  const luu = () => luuDangLam(de.ma, { cau: ds.map((q) => q.id), kq }); luu();
  choiCauHoi(o, ds, (d, n, sai) => {
    const r = { d: ngay(), p: Math.round(d / n * 100), bai: {}, kn: {} }; ds.forEach((q, i) => { for (const x of [(r.bai[q.ma] ??= [0, 0]), (r.kn[kyNang(q)] ??= [0, 0])]) { x[0] += kq[i]; x[1]++; } });
    luuDangLam(de.ma); ghiDiem(de.ma, r.p); ghi("thi", { ...doc("thi", {}), [de.ma]: r }); chepSo(); ghiNgayHoc();
    o.innerHTML = `<h2>${r.p >= 80 ? "Đạt rồi!" : "Chưa đạt"}</h2><p class="diem">${r.p}%</p><p>Đúng ${d}/${n} câu.${sai.length ? " Câu sai và từ sai đã vào lịch ôn, bắt đầu từ ngày mai." : ""}</p>${veKetQua(r)}${sai.length ? `<details><summary>${sai.length} câu sai</summary>${dongCauSai(sai)}</details>` : ""}<div class="hang"><button class="nut" data-moi>Làm đề mới</button><a class="nut nhat" href="#/">Về trang chủ</a></div>`;
    $("[data-moi]", o).onclick = () => lamDe(de); scrollTo(0, 0);
  }, { cuon: true, truoc: kq, sau: (q, ok) => { kq = [...kq, ok ? 1 : 0]; luu(); if (!ok && q.tu) xongTu(q.tu, true); } });
}
