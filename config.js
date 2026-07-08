/*
  config.js
  ---------
  ตั้งค่าหลักของเว็บ ต้องแก้ 2 ค่านี้หลังติดตั้ง Google Apps Script เสร็จแล้ว:
  1) WEB_APP_URL   -> ลิงก์ Web App ที่ได้จากขั้นตอน Deploy ใน Google Apps Script (ลงท้ายด้วย /exec)
  2) SHARED_TOKEN  -> ต้องเป็นค่าเดียวกับ SHARED_SECRET ใน Config.gs (ตั้งเป็นรหัสลับอะไรก็ได้)

  ดูขั้นตอนละเอียดใน README.md
*/

const CONFIG = {
  WEB_APP_URL: "https://script.google.com/macros/s/AKfycbzV1lODH7Jks76KCksM8WoiawYdyCX4sTgTGe0G2OvJ3ZwYbwJqPGBUoQAgrp2Wi98TkQ/exec",
  SHARED_TOKEN: "noona-booth-2026-secret",

  YEAR: 2026,

  CATEGORIES: [
    { key: "showroom", label: "Event Showroom",         bg: "#B7EBD3", fg: "#2E8A62" },
    { key: "mall",     label: "Event ห้างสรรพสินค้า",     bg: "#DCCCFF", fg: "#6A4FC2" },
    { key: "new",      label: "สินค้าใหม่",               bg: "#FFC9DA", fg: "#D45C82" },
    { key: "promo",    label: "โปรโมชั่น",                bg: "#FFE7A3", fg: "#B87F0E" },
    { key: "other",    label: "อื่นๆ",                    bg: "#FFB6A0", fg: "#C65A3B" }
  ],

  BRANDS: [
    { key: "ford",   label: "Ford",       bg: "#BFE0FF", fg: "#1D5C94" },
    { key: "mitsu",  label: "Mitsubishi", bg: "#FFD1D1", fg: "#B23A3A" },
    { key: "chery",  label: "Chery",      bg: "#FFDDB3", fg: "#A85F14" },
    { key: "omoda",  label: "Omoda",      bg: "#C7F3E4", fg: "#1B7A5C" },
    { key: "jaecoo", label: "Jaecoo",     bg: "#E6D6FF", fg: "#6B3FA0" }
  ]
};
