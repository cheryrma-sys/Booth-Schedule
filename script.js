/*
  script.js
  ---------
  ตรรกะหลักของหน้าเว็บ: แสดงปฏิทิน เปิด/ปิดโมดัล จัดการฟอร์ม อัปโหลดรูป
  และเรียก Api (api.js) เพื่อโหลด/บันทึกข้อมูลจาก Google Sheets + Google Drive
*/

const YEAR = CONFIG.YEAR;

let events = [];
let currentMonth = new Date().getFullYear() === YEAR ? new Date().getMonth() : 0;
let selectedDate = null;
let selectedCategory = CONFIG.CATEGORIES[0].key;
let selectedBrand = CONFIG.BRANDS[0].key;
let editingId = null;
let pendingImage = null; // { base64, mimeType, filename }
let existingImageUrl = "";

function setStatus(text) {
  document.getElementById("status").textContent = text;
}

async function loadData() {
  setStatus("กำลังโหลดข้อมูลจาก Google Sheets...");
  try {
    events = await Api.listEvents();
    setStatus("ข้อมูลนี้ใช้ร่วมกันทั้งทีม เก็บอยู่ใน Google Sheets การแก้ไขจะเห็นตรงกันทุกคน");
  } catch (err) {
    events = [];
    setStatus("โหลดข้อมูลไม่สำเร็จ: " + err.message);
  }
  renderMonthBar();
  renderLegend();
  renderCatLegend();
  renderCalendar();
}

function renderLegend() {
  const el = document.getElementById("legend");
  el.innerHTML = CONFIG.BRANDS.map(b =>
    `<div class="legend-item"><span class="legend-dot" style="background:${b.bg};"></span>${b.label}</div>`
  ).join("");
}

function renderCatLegend() {
  const el = document.getElementById("catLegend");
  el.innerHTML = CONFIG.CATEGORIES.map(c =>
    `<div class="legend-item"><span class="legend-dot" style="background:${c.bg};"></span>${c.label}</div>`
  ).join("");
}

function renderMonthBar() {
  const bar = document.getElementById("monthBar");
  bar.innerHTML = "";
  THAI_MONTHS.forEach((name, idx) => {
    const btn = document.createElement("button");
    btn.className = "month-pill" + (idx === currentMonth ? " active" : "");
    btn.textContent = name;
    btn.onclick = () => { currentMonth = idx; renderMonthBar(); renderCalendar(); };
    bar.appendChild(btn);
  });
}

function renderCalendar() {
  document.getElementById("calTitle").textContent = THAI_MONTHS[currentMonth] + " " + YEAR;

  const dowRow = document.getElementById("dowRow");
  dowRow.innerHTML = THAI_DOW.map(d => `<div class="dow">${d}</div>`).join("");

  const grid = document.getElementById("calGrid");
  grid.innerHTML = "";

  const firstDay = new Date(YEAR, currentMonth, 1).getDay();
  const daysInMonth = new Date(YEAR, currentMonth + 1, 0).getDate();
  const todayStr = new Date().toISOString().slice(0, 10);

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    empty.className = "day empty";
    grid.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const key = dateKey(YEAR, currentMonth, d);
    const cell = document.createElement("div");
    cell.className = "day" + (key === todayStr ? " today" : "");
    cell.onclick = () => openModal(key);

    const num = document.createElement("div");
    num.className = "num";
    num.textContent = d;
    cell.appendChild(num);

    const dayEvents = eventsForDate(events, key);
    dayEvents.slice(0, 2).forEach(ev => {
      const info = catInfo(ev.category);
      const bInfo = brandInfo(ev.brand);
      const chip = document.createElement("div");
      chip.className = "chip";
      chip.style.background = info.bg;
      chip.style.color = info.fg;
      chip.style.borderLeft = "3px solid " + bInfo.fg;
      chip.textContent = (ev.brand ? bInfo.label + " · " : "") + (ev.title || "บูธ");
      cell.appendChild(chip);
    });
    if (dayEvents.length > 2) {
      const more = document.createElement("div");
      more.className = "more";
      more.textContent = "+" + (dayEvents.length - 2) + " เพิ่มเติม";
      cell.appendChild(more);
    }

    const hint = document.createElement("div");
    hint.className = "add-hint";
    hint.textContent = "＋";
    cell.appendChild(hint);

    grid.appendChild(cell);
  }
}

function renderCatOptions() {
  const el = document.getElementById("catOptions");
  el.innerHTML = "";
  CONFIG.CATEGORIES.forEach(c => {
    const opt = document.createElement("div");
    opt.className = "cat-opt" + (c.key === selectedCategory ? " selected" : "");
    opt.style.background = c.bg;
    opt.style.color = c.fg;
    opt.textContent = c.label;
    opt.onclick = () => { selectedCategory = c.key; renderCatOptions(); };
    el.appendChild(opt);
  });
}

function renderBrandOptions() {
  const el = document.getElementById("brandOptions");
  el.innerHTML = "";
  CONFIG.BRANDS.forEach(b => {
    const opt = document.createElement("div");
    opt.className = "cat-opt" + (b.key === selectedBrand ? " selected" : "");
    opt.style.background = b.bg;
    opt.style.color = b.fg;
    opt.textContent = b.label;
    opt.onclick = () => { selectedBrand = b.key; renderBrandOptions(); };
    el.appendChild(opt);
  });
}

function renderExistingList(key) {
  const list = document.getElementById("existingList");
  const emptyNote = document.getElementById("emptyNote");
  const dayEvents = eventsForDate(events, key);
  list.innerHTML = "";
  emptyNote.style.display = dayEvents.length ? "none" : "block";

  dayEvents.forEach(ev => {
    const info = catInfo(ev.category);
    const bInfo = brandInfo(ev.brand);
    const row = document.createElement("div");
    row.className = "ev-row";

    if (ev.imageUrl) {
      const thumb = document.createElement("img");
      thumb.className = "ev-thumb";
      thumb.src = ev.imageUrl;
      thumb.alt = ev.title || "รูปบูธ";
      row.appendChild(thumb);
    } else {
      const dotWrap = document.createElement("div");
      dotWrap.className = "dot-wrap";
      const dot = document.createElement("div");
      dot.className = "dot";
      dot.style.background = info.bg;
      const bDot = document.createElement("div");
      bDot.className = "dot";
      bDot.style.background = bInfo.bg;
      dotWrap.appendChild(dot);
      dotWrap.appendChild(bDot);
      row.appendChild(dotWrap);
    }

    const infoDiv = document.createElement("div");
    infoDiv.className = "info";
    const t = document.createElement("div");
    t.className = "t";
    t.textContent = (ev.brand ? bInfo.label + " · " : "") + (ev.title || "บูธ");
    const s = document.createElement("div");
    s.className = "s";
    const parts = [info.label, fmtRange(ev.startDate, ev.endDate, YEAR), ev.location, ev.time, ev.owner].filter(Boolean);
    s.textContent = parts.join(" · ") || "ไม่มีรายละเอียดเพิ่มเติม";
    infoDiv.appendChild(t);
    infoDiv.appendChild(s);
    if (ev.cost) {
      const c = document.createElement("div");
      c.className = "c";
      c.textContent = fmtCost(ev.cost);
      infoDiv.appendChild(c);
    }

    const editBtn = document.createElement("button");
    editBtn.textContent = "✏️";
    editBtn.title = "แก้ไข";
    editBtn.onclick = (e) => { e.stopPropagation(); fillFormForEdit(ev); };

    const delBtn = document.createElement("button");
    delBtn.textContent = "🗑️";
    delBtn.title = "ลบ";
    delBtn.onclick = async (e) => {
      e.stopPropagation();
      delBtn.disabled = true;
      try {
        await Api.deleteEvent(ev.id);
        events = events.filter(x => x.id !== ev.id);
        renderExistingList(key);
        renderCalendar();
      } catch (err) {
        setStatus("ลบไม่สำเร็จ: " + err.message);
      }
    };

    row.appendChild(infoDiv);
    row.appendChild(editBtn);
    row.appendChild(delBtn);
    list.appendChild(row);
  });
}

function resetImagePicker() {
  pendingImage = null;
  existingImageUrl = "";
  document.getElementById("fImage").value = "";
  document.getElementById("imgPreview").style.display = "none";
  document.getElementById("imgPreview").src = "";
}

async function handleImageSelect(e) {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const base64 = await fileToBase64(file);
    pendingImage = { base64, mimeType: file.type || "image/jpeg", filename: file.name };
    const preview = document.getElementById("imgPreview");
    preview.src = "data:" + pendingImage.mimeType + ";base64," + base64;
    preview.style.display = "block";
  } catch (err) {
    setStatus("อ่านไฟล์รูปไม่สำเร็จ: " + err.message);
  }
}

function fillFormForEdit(ev) {
  editingId = ev.id;
  document.getElementById("fTitle").value = ev.title || "";
  document.getElementById("fLocation").value = ev.location || "";
  document.getElementById("fStartDate").value = ev.startDate || selectedDate;
  document.getElementById("fEndDate").value = ev.endDate || selectedDate;
  document.getElementById("fTime").value = ev.time || "";
  document.getElementById("fOwner").value = ev.owner || "";
  document.getElementById("fCost").value = ev.cost || "";
  document.getElementById("fNote").value = ev.note || "";
  selectedCategory = ev.category || CONFIG.CATEGORIES[0].key;
  selectedBrand = ev.brand || CONFIG.BRANDS[0].key;
  renderCatOptions();
  renderBrandOptions();

  resetImagePicker();
  existingImageUrl = ev.imageUrl || "";
  if (existingImageUrl) {
    const preview = document.getElementById("imgPreview");
    preview.src = existingImageUrl;
    preview.style.display = "block";
  }

  document.getElementById("saveBtn").textContent = "บันทึกการแก้ไข";
}

function clearForm() {
  editingId = null;
  document.getElementById("fTitle").value = "";
  document.getElementById("fLocation").value = "";
  document.getElementById("fStartDate").value = selectedDate || "";
  document.getElementById("fEndDate").value = selectedDate || "";
  document.getElementById("fTime").value = "";
  document.getElementById("fOwner").value = "";
  document.getElementById("fCost").value = "";
  document.getElementById("fNote").value = "";
  selectedCategory = CONFIG.CATEGORIES[0].key;
  selectedBrand = CONFIG.BRANDS[0].key;
  renderCatOptions();
  renderBrandOptions();
  resetImagePicker();
  document.getElementById("saveBtn").textContent = "＋ เพิ่มรายการ";
}

function openModal(key) {
  selectedDate = key;
  const d = parseInt(key.slice(8, 10), 10);
  document.getElementById("modalDate").textContent = "📅 " + d + " " + THAI_MONTHS[currentMonth] + " " + YEAR;
  clearForm();
  renderExistingList(key);
  document.getElementById("overlay").classList.add("open");
}

function closeModal() {
  document.getElementById("overlay").classList.remove("open");
  selectedDate = null;
}

function initEvents() {
  document.getElementById("cancelBtn").onclick = clearForm;
  document.getElementById("doneBtn").onclick = closeModal;
  document.getElementById("overlay").onclick = (e) => { if (e.target.id === "overlay") closeModal(); };
  document.getElementById("fImage").onchange = handleImageSelect;
  document.getElementById("removeImageBtn").onclick = resetImagePicker;

  document.getElementById("saveBtn").onclick = async () => {
    const title = document.getElementById("fTitle").value.trim();
    if (!title) { document.getElementById("fTitle").focus(); return; }

    let startDate = document.getElementById("fStartDate").value || selectedDate;
    let endDate = document.getElementById("fEndDate").value || startDate;
    if (endDate < startDate) { const tmp = startDate; startDate = endDate; endDate = tmp; }

    const saveBtn = document.getElementById("saveBtn");
    saveBtn.disabled = true;
    const originalLabel = saveBtn.textContent;
    saveBtn.textContent = "กำลังบันทึก...";

    try {
      let imageUrl = existingImageUrl;
      if (pendingImage) {
        setStatus("กำลังอัปโหลดรูปขึ้น Google Drive...");
        const uploadResult = await Api.uploadImage(pendingImage.filename, pendingImage.mimeType, pendingImage.base64);
        imageUrl = uploadResult.url;
      }

      const ev = {
        id: editingId || undefined,
        title,
        location: document.getElementById("fLocation").value.trim(),
        startDate,
        endDate,
        time: document.getElementById("fTime").value,
        owner: document.getElementById("fOwner").value.trim(),
        note: document.getElementById("fNote").value.trim(),
        category: selectedCategory,
        brand: selectedBrand,
        cost: Number(document.getElementById("fCost").value) || 0,
        imageUrl
      };

      let saved;
      if (editingId) {
        saved = await Api.updateEvent(ev);
        events = events.map(x => x.id === editingId ? saved : x);
      } else {
        saved = await Api.createEvent(ev);
        events.push(saved);
      }

      setStatus("ข้อมูลนี้ใช้ร่วมกันทั้งทีม เก็บอยู่ใน Google Sheets การแก้ไขจะเห็นตรงกันทุกคน");
      clearForm();
      renderExistingList(selectedDate);
      renderCalendar();
    } catch (err) {
      setStatus("บันทึกไม่สำเร็จ: " + err.message);
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = originalLabel;
    }
  };
}

initEvents();
loadData();
