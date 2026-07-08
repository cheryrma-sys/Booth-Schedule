/*
  utils.js
  --------
  ฟังก์ชันช่วยเหลือทั่วไปที่ใช้ร่วมกันในหน้าเว็บ (วันที่, ราคา, หมวดหมู่, แบรนด์, แปลงไฟล์รูป)
*/

const THAI_MONTHS = ["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
const THAI_MONTHS_SHORT = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
const THAI_DOW = ["อา","จ","อ","พ","พฤ","ศ","ส"];

function pad(n) {
  return n < 10 ? "0" + n : "" + n;
}

function dateKey(year, monthIndex, day) {
  return year + "-" + pad(monthIndex + 1) + "-" + pad(day);
}

function fmtCost(n) {
  const v = Number(n) || 0;
  return v.toLocaleString("th-TH") + " บาท";
}

function fmtRange(startDate, endDate, year) {
  const s = new Date(startDate + "T00:00:00");
  const e = new Date(endDate + "T00:00:00");
  if (startDate === endDate) {
    return s.getDate() + " " + THAI_MONTHS_SHORT[s.getMonth()] + " " + year;
  }
  if (s.getMonth() === e.getMonth()) {
    return s.getDate() + "-" + e.getDate() + " " + THAI_MONTHS_SHORT[s.getMonth()] + " " + year;
  }
  return s.getDate() + " " + THAI_MONTHS_SHORT[s.getMonth()] + " - " + e.getDate() + " " + THAI_MONTHS_SHORT[e.getMonth()] + " " + year;
}

function eventsForDate(events, dateStr) {
  return events.filter(ev => ev.startDate <= dateStr && ev.endDate >= dateStr);
}

function catInfo(key) {
  return CONFIG.CATEGORIES.find(c => c.key === key) || CONFIG.CATEGORIES[CONFIG.CATEGORIES.length - 1];
}

function brandInfo(key) {
  return CONFIG.BRANDS.find(b => b.key === key) || CONFIG.BRANDS[CONFIG.BRANDS.length - 1];
}

/*
  fileToBase64
  แปลงไฟล์รูปที่ผู้ใช้เลือกให้เป็นข้อความ base64 (ตัดส่วน "data:image/...;base64," ออกให้แล้ว)
  เพื่อส่งไปเก็บที่ Google Drive ผ่าน Apps Script
*/
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result || "";
      const base64 = String(result).split(",")[1] || "";
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("อ่านไฟล์รูปไม่สำเร็จ"));
    reader.readAsDataURL(file);
  });
}
