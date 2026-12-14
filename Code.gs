/**
 * 資訊部問題與解法知識庫
 * 資料庫：Google 試算表「資訊部問題與解法知識庫」
 * 部署：Apps Script → 部署 → 網頁應用程式（執行身分：我；存取權：公司網域或任何人）
 */
const SPREADSHEET_ID = '1e0nhX_W9SAh7jKxWG97QOTot6AYau_dr8VPpkvRoZ5c';
const SHEET_NAME = '知識庫';
// 欄位：編號,分類,問題標題,問題描述／症狀,解決方法（步驟）,關鍵字,記錄人,原處理人,建立日期,更新日期,備註

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('資訊部問題與解法知識庫')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getSheet_() {
  return SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
}

function searchKnowledge(keyword) {
  const values = getSheet_().getDataRange().getValues();
  const kw = String(keyword || '').trim().toLowerCase();
  const rows = values.slice(1).filter(r => r[2]);
  const matched = kw
    ? rows.filter(r => r.join(' ').toLowerCase().includes(kw))
    : rows;
  return matched.slice(-100).reverse().map(r => ({
    id: r[0], category: r[1], title: r[2], description: r[3],
    steps: r[4], keywords: r[5], recorder: r[6], handler: r[7],
    created: String(r[8]), updated: String(r[9]), note: r[10]
  }));
}

function addKnowledge(data) {
  const sheet = getSheet_();
  const now = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
  const id = 'KB-' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyyMMddHHmmss');
  sheet.appendRow([
    id, data.category || '', data.title || '', data.description || '',
    data.steps || '', data.keywords || '', data.recorder || '',
    data.handler || '', now, now, data.note || ''
  ]);
  return { ok: true, id: id };
}
