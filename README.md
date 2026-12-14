# 資訊部問題與解法知識庫

部門同事記錄處理過的問題與解決步驟，遇到相同狀況可快速搜尋、代理接手。

## 架構
- 資料庫：Google 試算表「資訊部問題與解法知識庫」
  https://docs.google.com/spreadsheets/d/1e0nhX_W9SAh7jKxWG97QOTot6AYau_dr8VPpkvRoZ5c/edit
- 程式：Google Apps Script（`Code.gs` + `Index.html`），搜尋與新增介面

## 欄位
編號｜分類｜問題標題｜問題描述／症狀｜解決方法（步驟）｜關鍵字｜記錄人｜原處理人｜建立日期｜更新日期｜備註

## 使用方式
1. 同事可直接在試算表新增一列，或用 Apps Script 網頁介面新增。
2. 搜尋：在網頁介面輸入關鍵字，或請安安（Muse）查試算表。
3. 試算表請分享給部門同事（編輯權限）。

## Apps Script 部署
1. 開啟試算表 → 擴充功能 → Apps Script
2. 貼上 `Code.gs` 與 `Index.html`（HTML 檔名需為 Index）
3. 部署 → 新增部署 → 網頁應用程式
   - 執行身分：我
   - 存取權：依公司政策（網域內或任何人）
4. 把部署網址分享給部門
