// 把 src 裡的檔案打包成兩個獨立網頁：host.html（大螢幕）、index.html（學生手機）
// 用法：node build.js [輸出資料夾]　　環境變數 STUDENT_URL：學生網頁的網址（發布後才有）
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, 'src'), OUT = path.resolve(process.argv[2] || path.join(__dirname, '發布'));
const BROKERS = process.env.BROKER ? [process.env.BROKER] : [ // 公用轉送服務。QR code 記的是順序編號，發布後不要調換順序
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://test.mosquitto.org:8081/mqtt'
];
const config = `const STUDENT_URL = ${JSON.stringify(process.env.STUDENT_URL || '')};\nconst VERSION = ${JSON.stringify(Date.now().toString(36))};\nconst BROKERS = ${JSON.stringify(BROKERS)};\n`;
const inline = file => fs.readFileSync(path.join(SRC, file), 'utf8').replace(/<script src="([\w.]+)"><\/script>/g, (_, f) =>
  '<script>\n' + (f === 'config.js' ? config : fs.readFileSync(path.join(SRC, f), 'utf8')).replace(/<\/script/gi, '<\\/script') + '\n</script>');
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'host.html'), inline('host.html'));
fs.writeFileSync(path.join(OUT, 'index.html'), inline('play.html'));
console.log('已產生 ' + OUT + (process.env.STUDENT_URL ? '' : '（還沒設定 STUDENT_URL，大螢幕不會出現 QR code）'));
