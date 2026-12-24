// 可愛的主持人：小經（女生）、小濟（男生）。mood：idle 平常、talk 說話、win 贏了、lose 輸了
const INK = '#4A3126', PINK = '#F07178', BLUE = '#4A90D9', SKIN = '#FFE2CA', BLUSH = '#F8A3A4', GOLD = '#F7C143', HAIR = '#5D3F33';
const star = (x, y, r, c) => `<path class="twinkle" d="M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z" fill="${c}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
const heart = (x, y, s, c) => `<path d="M${x} ${y + 9 * s}C${x - 16 * s} ${y - 2 * s} ${x - 10 * s} ${y - 16 * s} ${x} ${y - 7 * s}C${x + 10 * s} ${y - 16 * s} ${x + 16 * s} ${y - 2 * s} ${x} ${y + 9 * s}Z" fill="${c}" stroke="${INK}" stroke-width="${2.4 * s}" stroke-linejoin="round"/>`;

// 低五官麻糬臉表情：豆豆眼＋超大粉紅圓腮紅
function face(mood, boy = false) {
  const y = 132;
  const eye = x => mood === 'win'
    ? `<path d="M${x - 8} ${y + 2}Q${x} ${y - 9} ${x + 8} ${y + 2}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`
    : mood === 'lose'
      ? `<ellipse cx="${x}" cy="${y + 2}" rx="5" ry="6" fill="#3B231A"/><circle cx="${x + 1.5}" cy="${y}" r="1.6" fill="#fff"/><path d="M${x - 8} ${y - 10}L${x + 6} ${y - 13}" stroke="${INK}" stroke-width="3" stroke-linecap="round" transform="rotate(${x < 120 ? -15 : 15} ${x} ${y - 11})"/>`
      : boy && mood === 'idle' && x > 120
        ? `<path d="M${x - 7} ${y + 1}Q${x} ${y - 6} ${x + 7} ${y + 1}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`
        : `<path d="M${x - 5} ${y - 11}Q${x} ${y - 14} ${x + 5} ${y - 11}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="${x}" cy="${y}" rx="5.2" ry="6.8" fill="#3B231A"/><circle cx="${x + 1.6}" cy="${y - 2.2}" r="1.7" fill="#fff" opacity=".88"/>`;
  const mouth = {
    idle: `<path d="M113 140Q120 147 127 140" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    talk: `<path d="M111 138Q120 158 129 138Z" fill="#D95E65" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><ellipse cx="120" cy="146" rx="4.5" ry="2.6" fill="#FF9FA3"/>`,
    win: `<path d="M108 137Q120 162 132 137Z" fill="#D95E65" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><ellipse cx="120" cy="147" rx="5.5" ry="3" fill="#FF9FA3"/>`,
    lose: `<path d="M113 146Q120 139 127 146" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M148 136q-4 9 0 13q4-4 0-13z" fill="#7CC8FF" stroke="${INK}" stroke-width="1.8" class="drip"/>`
  }[mood];
  return `<ellipse cx="81" cy="143" rx="13" ry="9" fill="${BLUSH}" opacity=".82"/><ellipse cx="159" cy="143" rx="13" ry="9" fill="${BLUSH}" opacity=".82"/><g class="${mood === 'idle' || mood === 'talk' ? 'blink' : ''}">${eye(98)}${eye(142)}</g>${mouth}`;
}

// 雙側邊線小手臂（肩膀在 y=180..186，緊接領口與上衣）
const armDown = (left, sleeve) => left
  ? `<path d="M90 184Q72 198 66 226L78 230Q84 206 96 194Z" fill="${SKIN}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M92 180Q78 184 72 198L84 204Q90 194 96 190Z" fill="${sleeve}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><circle cx="71" cy="230" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>`
  : `<path d="M150 184Q168 198 174 226L162 230Q156 206 144 194Z" fill="${SKIN}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M148 180Q162 184 168 198L156 204Q150 194 144 190Z" fill="${sleeve}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><circle cx="169" cy="230" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>`;

// 舉手比 YA
const armPeace = (left, sleeve, cls = '') => left
  ? `<g class="${cls}"><path d="M90 186Q64 178 54 152L66 148Q76 168 94 176Z" fill="${SKIN}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M94 178Q78 172 72 184L80 194Q88 190 96 186Z" fill="${sleeve}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M51 150L44 131Q44 126 49 127L55 143L59 126Q64 125 65 130L63 148C68 150 68 158 60 159C53 160 49 155 51 150Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/></g>`
  : `<g class="${cls}"><path d="M150 186Q176 178 186 152L174 148Q164 168 146 176Z" fill="${SKIN}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M146 178Q162 172 168 184L160 194Q152 190 144 186Z" fill="${sleeve}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M189 150L196 131Q196 126 191 127L185 143L181 126Q176 125 175 130L177 148C172 150 172 158 180 159C187 160 191 155 189 150Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/></g>`;

// 舉手拿麥克風（往右外側伸出，避免被耳朵擋住）
const armMic = sleeve => `<g class="wave"><path d="M150 186Q182 182 196 162L185 156Q172 172 146 176Z" fill="${SKIN}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M146 178Q162 172 168 184L160 194Q152 190 144 186Z" fill="${sleeve}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M202 142 186 170" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/><circle cx="206" cy="134" r="10.5" fill="#D5DCE0" stroke="${INK}" stroke-width="3"/><path d="M198 134H214" stroke="#8C97A0" stroke-width="2"/><circle cx="190" cy="161" r="8.5" fill="${SKIN}" stroke="${INK}" stroke-width="2.8"/></g>`;

function chara(side, mood = 'idle') {
  const girl = side === 'g', C = girl ? PINK : BLUE, sleeve = girl ? '#FFF5F6' : '#F4F9FF';
  const arms = {
    idle: girl ? armPeace(true, sleeve) + armDown(false, sleeve) : armDown(true, sleeve) + armPeace(false, sleeve),
    talk: armDown(true, sleeve) + armMic(sleeve),
    win: armPeace(true, sleeve, 'wave') + armPeace(false, sleeve, 'wave'),
    lose: armDown(true, sleeve) + armDown(false, sleeve)
  }[mood];

  // 微八字小腿＋白短襪＋圓頭鞋（從裙/褲擺 y=254 向下延伸）
  const legs = `
    <path d="M100 252Q96 272 94 286L106 286Q109 270 112 252Z" fill="${SKIN}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M140 252Q144 272 146 286L134 286Q131 270 128 252Z" fill="${SKIN}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M93 283H107V292H92Z" fill="#FFFDF8" stroke="${INK}" stroke-width="2.5"/><path d="M133 283H147V292H134Z" fill="#FFFDF8" stroke="${INK}" stroke-width="2.5"/>
    <path d="M87 295C87 288 97 288 107 291C110 294 109 300 103 300H91C87 300 87 297 87 295Z" fill="${C}" stroke="${INK}" stroke-width="3"/>
    <path d="M153 295C153 288 143 288 133 291C130 294 131 300 137 300H149C153 300 153 297 153 295Z" fill="${C}" stroke="${INK}" stroke-width="3"/>`;

  // 脖子(160..180)與肩膀上衣(174..226)無縫連接
  const body = girl
    ? `<rect x="112" y="160" width="16" height="20" rx="6" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
       <path d="M88 220H152L165 258Q120 266 75 258Z" fill="${PINK}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
       <path d="M103 222 96 258M120 222V260M137 222 144 258" stroke="#D1565E" stroke-width="2.2" stroke-linecap="round" opacity=".65"/>
       <path d="M90 174Q120 168 150 174L156 222Q120 228 84 222Z" fill="#FFF9F4" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
       <path d="M88 190H152M86 203H154M85 216H155" stroke="${GOLD}" stroke-width="4.5" stroke-linecap="round"/>
       <path d="M108 172Q120 184 132 172" fill="none" stroke="${PINK}" stroke-width="3" stroke-linecap="round"/>`
    : `<rect x="112" y="160" width="16" height="20" rx="6" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>
       <path d="M86 220H154L159 258Q140 262 124 254L120 246L116 254Q100 262 81 258Z" fill="#5278A8" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
       <path d="M90 174Q120 168 150 174L156 224Q120 230 84 224Z" fill="#FFFDF8" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
       <path d="M88 190H152M86 203H154M85 216H155" stroke="${BLUE}" stroke-width="4.5" stroke-linecap="round"/>
       <path d="M108 172Q120 184 132 172" fill="none" stroke="${BLUE}" stroke-width="3" stroke-linecap="round"/>`;

  // 女生：雙丸子頭；男生：蓬鬆微捲層次短髮
  const hairBack = girl
    ? `<circle cx="64" cy="64" r="22" fill="${HAIR}" stroke="${INK}" stroke-width="3.6"/><circle cx="176" cy="64" r="22" fill="${HAIR}" stroke="${INK}" stroke-width="3.6"/>
       <path d="M74 82Q80 72 88 78" fill="none" stroke="${PINK}" stroke-width="4" stroke-linecap="round"/><path d="M166 82Q160 72 152 78" fill="none" stroke="${PINK}" stroke-width="4" stroke-linecap="round"/>
       <ellipse cx="120" cy="108" rx="64" ry="58" fill="${HAIR}" stroke="${INK}" stroke-width="3.6"/>`
    : `<path d="M52 120C44 88 60 58 84 52Q98 38 122 44Q144 36 160 52C184 58 196 88 188 120Z" fill="${HAIR}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`;

  const ears = `<circle cx="58" cy="134" r="11.5" fill="${SKIN}" stroke="${INK}" stroke-width="3.3"/><circle cx="182" cy="134" r="11.5" fill="${SKIN}" stroke="${INK}" stroke-width="3.3"/>`;
  const head = `<path d="M62 114C60 84 86 70 120 70C154 70 180 84 178 114C185 140 176 166 120 168C64 166 55 140 62 114Z" fill="${SKIN}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;

  const hairFront = girl
    ? `<path d="M59 120C59 74 90 56 120 56C150 56 181 74 181 120C168 96 154 106 144 94C134 106 124 92 116 102C104 90 90 106 80 96C70 104 64 110 59 120Z" fill="${HAIR}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
       <path d="M84 74Q108 62 136 68" fill="none" stroke="#855E4E" stroke-width="3.4" stroke-linecap="round" opacity=".65"/>`
    : `<path d="M58 118C56 76 80 54 120 54C160 54 184 76 182 118C172 98 160 104 150 92Q140 106 130 92Q120 108 110 92Q98 106 88 92C78 104 66 98 58 118Z" fill="${HAIR}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
       <path d="M84 72Q108 60 142 66" fill="none" stroke="#855E4E" stroke-width="3.4" stroke-linecap="round" opacity=".65"/>`;

  const extra = mood === 'win' ? star(24, 68, 13, GOLD) + star(216, 136, 10, '#FFFDF5') + star(204, 30, 9, GOLD)
    : mood === 'talk' ? `<g class="float"><path d="M214 96q12-8 18 6M220 84q20-12 28 10" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/></g>` : '';

  return `<svg viewBox="0 0 240 310" xmlns="http://www.w3.org/2000/svg" class="chara ${mood}"><g class="${{ idle: 'sway', talk: 'bounce', win: 'jump', lose: 'slump' }[mood]}">${hairBack}${legs}${body}${arms}${ears}${head}${hairFront}${face(mood, !girl)}</g>${extra}</svg>`;
}
