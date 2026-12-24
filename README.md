# 輔大經濟 特色擂台賽

## [▶ 按這裡開始遊戲（大螢幕）](https://slchen334.github.io/debate-game/host.html)

在接投影機的電腦打開上面的連結，學生用手機掃畫面上的 QR code 加入。

- 開始第 1 題 → 兩位同學介紹 → 學生投票 → 揭曉結果 → 下一題
- 10 題結束後看總結，請主任總結
- 快速鍵：→ 或空白鍵＝下一步，← ＝上一步

## 原始碼

- `src/`：原始檔（`topics.js` 是 10 題的文字）
- `build.js`：把 `src` 打包成 `host.html`、`index.html`
- `說明.md`：完整使用說明

改完 `src` 後在這個資料夾執行：

```
STUDENT_URL=https://slchen334.github.io/debate-game/ node build.js .
```
