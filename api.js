/*
  api.js
  ------
  ฟังก์ชันเรียก Google Apps Script Web App (Code.gs) เพื่ออ่าน/เขียนข้อมูลใน Google Sheets
  และอัปโหลดรูปเก็บใน Google Drive

  หมายเหตุ: ใช้ Content-Type: text/plain ตอนส่ง POST โดยตั้งใจ เพื่อหลีกเลี่ยงปัญหา
  CORS preflight (OPTIONS) ที่ Google Apps Script จัดการได้ไม่ดีนัก
*/

const Api = {
  async listEvents() {
    if (!CONFIG.WEB_APP_URL || CONFIG.WEB_APP_URL.startsWith("วางลิงก์")) {
      throw new Error("ยังไม่ได้ตั้งค่า WEB_APP_URL ในไฟล์ config.js");
    }
    const res = await fetch(CONFIG.WEB_APP_URL + "?action=list");
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "โหลดข้อมูลไม่สำเร็จ");
    return data.events || [];
  },

  async postAction(action, payload) {
    const body = Object.assign({ action, token: CONFIG.SHARED_TOKEN }, payload);
    const res = await fetch(CONFIG.WEB_APP_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "บันทึกข้อมูลไม่สำเร็จ");
    return data.result;
  },

  createEvent(event) {
    return this.postAction("create", { event });
  },

  updateEvent(event) {
    return this.postAction("update", { event });
  },

  deleteEvent(id) {
    return this.postAction("delete", { id });
  },

  uploadImage(filename, mimeType, base64Data) {
    return this.postAction("uploadImage", { filename, mimeType, data: base64Data });
  }
};
