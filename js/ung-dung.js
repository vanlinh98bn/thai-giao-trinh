// CHUYỂN TRANG VÀ CÁC NÚT DÙNG CHUNG
async function hienTrang() {
  const p = ++phienVe, [, trang = "", ma, so] = location.hash.split("/"); dungTieng(); document.body.classList.remove("dang-hoc"); $("#o-tu")?.remove(); scrollTo(0, 0);
  $$("[data-trang]").forEach((a) => a.dataset.trang === (({ bai: "", thi: "", "on-cau": "on" })[trang] ?? trang) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  try {
    if (trang === "bai") { const x = BAI.find((b) => b.ma === ma && b.san); if (!x) return void (location.hash = "#/"); chinh().innerHTML = `<p class="mach">Đang mở bài…</p>`; const b = await layBai(ma); if (p === phienVe) trangBai(b, Math.min(6, Math.max(1, +so || 1))); }
    else if (trang === "on") await (ma ? hocBai(ma) : veFlashcard()); else if (trang === "on-cau") await trangOnCau(); else if (trang === "thi") await trangThi(ma); else if (trang === "tra") await trangTra(); else if (trang === "tien-do") trangTienDo(); else trangChu();
  } catch (e) { if (p !== phienVe) return; if (e.khoa) return veKhoa(); console.warn(e); chinh().innerHTML = `<section class="khu-choi"><h2>Chưa mở được</h2><p>Kiểm tra mạng rồi thử lại.</p><button class="nut" onclick="hienTrang()">Thử lại</button></section>`; }
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-tu]"); if (t) return moTu(t.dataset.tu, t);
  const d = e.target.closest("[data-doc]"); if (d) return void docMay(d.dataset.doc, d);
  if (!e.target.closest("#o-tu")) $("#o-tu")?.remove();
  const v = e.target.closest("[data-vai]"); if (v) { doiCD("vai", v.dataset.vai); $$("[data-vai]").forEach((n) => n.setAttribute("aria-pressed", n.dataset.vai === CD.vai)); if ($("#bv")) hienTrang(); return; }
  const g = e.target.closest("[data-gat]"); if (g) { doiCD(g.dataset.gat, !CD[g.dataset.gat]); g.setAttribute("aria-pressed", CD[g.dataset.gat]); }
});
addEventListener("scroll", () => $("#o-tu")?.remove(), { passive: true });
addEventListener("keydown", (e) => { if (e.key === "Escape") $("#o-tu")?.remove(); });
addEventListener("hashchange", hienTrang); apDungCD(); khoiDongDongBo(); hienTrang();
