/**
 * 資訊部問題與解法知識庫（免 Muse 登入版）
 * 部署：Apps Script → 部署 → 網頁應用程式
 * 執行身分：我；存取權：建議選公司網域內（同事用公司 Google 帳號，不需 Muse）
 * 注意：若選「任何人」，拿到連結的人都能查看、編輯與匯出，請勿用於內部資料。
 */
const SPREADSHEET_ID = '1e0nhX_W9SAh7jKxWG97QOTot6AYau_dr8VPpkvRoZ5c';
const SHEET_NAME = '知識庫';
const APP_URL = 'https://script.google.com/macros/s/AKfycbxYXyqBevtDtPuYxZUu1i7g4jGwrV9P9swqcGdA9M_9pO_cx8R_Av9jushVDM2x20aw/exec';
// A編號 B分類 C問題標題 D描述 E步驟 F關鍵字 G記錄人 H原處理人 I建立 J更新 K備註
// L狀態 M嚴重性 N回報人 O是否扣點 P維護編號 Q指派給 R完成期限

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('資訊部問題與解法知識庫')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
function getSheet_() {
  return SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
}
function listKnowledge() {
  const values = getSheet_().getDataRange().getValues();
  return values.slice(1)
    .map((r, i) => ({
      row: i + 2, id: r[0], category: r[1], title: r[2], description: r[3],
      steps: r[4], keywords: r[5], recorder: r[6], handler: r[7],
      created: fmt_(r[8]), updated: fmt_(r[9]), note: r[10], status: r[11],
      severity: r[12], reporter: r[13], charge: r[14], maintId: r[15],
      assignee: r[16], due: fmt_(r[17])
    }))
    .filter(r => r.title)
    .reverse();
}
function fmt_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Taipei', 'yyyy-MM-dd');
  return String(v || '');
}
function saveKnowledge(data) {
  if (!data || !String(data.title || '').trim()) throw new Error('請填問題標題');
  const sheet = getSheet_();
  const now = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
  const row = [
    data.id || ('KB-' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss')),
    data.category || '', data.title || '', data.description || '', data.steps || '',
    data.keywords || '', data.recorder || '', data.handler || '',
    data.created || now, now, data.note || '', data.status || '待填寫',
    data.severity || '', data.reporter || '', '',
    data.maintId || ('M-' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss')), data.assignee || '', data.due || ''
  ];
  if (data.row) {
    row[15] = sheet.getRange(data.row, 16).getValue() || row[15];
    const existingId = sheet.getRange(data.row, 1).getValue();
    if (data.id && existingId && String(existingId) !== String(data.id)) {
      throw new Error('紀錄位置已變更，請重新整理後再編輯');
    }
    sheet.getRange(data.row, 1, 1, 18).setValues([row]);
  } else {
    sheet.appendRow(row);
  }
  notifyAssignee_(data, row);
  return { ok: true, id: row[0] };
}
function notifyAssignee_(data, row) {
  try {
    if (!data.assignee) return;
    if (data.row && data.prevAssignee === data.assignee) return;
    const email = getPeopleEmails_()[data.assignee];
    if (!email) return;
    MailApp.sendEmail(email,
      '【知識庫派送】' + row[2],
      data.assignee + ' 您好，\n\n您被指派填寫一筆問題紀錄：\n' +
      '維護編號：' + row[15] + '\n標題：' + row[2] + '\n分類：' + row[1] +
      '\n完成期限：' + (row[17] || '未設定') + '\n\n請開連結填寫解決步驟：\n' + APP_URL);
  } catch (e) {}
}
function getPeopleEmails_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName('人員清單');
  if (!sh) { sh = ss.insertSheet('人員清單'); sh.appendRow(['人員清單', 'Email']); }
  const map = {};
  sh.getDataRange().getValues().slice(1).forEach(r => {
    if (r[0]) map[String(r[0]).trim()] = String(r[1] || '').trim();
  });
  return map;
}
function savePerson(name, email) {
  name = String(name || '').trim(); email = String(email || '').trim();
  if (!name) return getOptions();
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  getPeopleEmails_();
  const sh = ss.getSheetByName('人員清單');
  const vals = sh.getDataRange().getValues();
  for (let i = 1; i < vals.length; i++) {
    if (String(vals[i][0]).trim() === name) { sh.getRange(i + 1, 2).setValue(email); return getOptions(); }
  }
  sh.appendRow([name, email]);
  return getOptions();
}

function getOptions() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  return {
    categories: readOptions_(ss, '分類清單', ['NBLink','網路','硬體','印表機','帳號權限','Excel','其他']),
    people: readOptions_(ss, '人員清單', []),
    peopleEmails: getPeopleEmails_()
  };
}
function readOptions_(ss, name, defaults) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow([name]);
    defaults.forEach(v => sh.appendRow([v]));
  }
  const vals = sh.getDataRange().getValues().slice(1).map(r => String(r[0] || '').trim()).filter(Boolean);
  return [...new Set(vals)];
}
function addOption(type, value) {
  value = String(value || '').trim();
  if (!value) return getOptions();
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const name = type === 'category' ? '分類清單' : '人員清單';
  getOptions(); // ensure sheets exist
  const sh = ss.getSheetByName(name);
  const existing = readOptions_(ss, name, []);
  if (!existing.includes(value)) sh.appendRow([value]);
  return getOptions();
}
