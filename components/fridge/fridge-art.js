// Hình vỏ tủ LG LTB21BLMI mở cánh. Vị trí kệ, khay đo theo ảnh thật, nhưng vẽ nhìn thẳng: mọi cạnh ngang dọc vuông góc.
import { ZONES } from '../../config/fridge.js';
export const VIEW = '156 18 412 600';
const P = (p, f, s = '') => `<polygon points="${p}" fill="${f}" ${s}/>`;
export const R = (x, y, w, h, r, f, s = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s}/>`;
const BLACK = '#26292A', LINE = '#C3CBCD', GREY = '#A9B2B5', L = 168, W = 199, C = L + W / 2; // lòng tủ: mép trái, rộng, trục giữa
const pair = (dx, y, w, h, r, f, s) => R(C - dx - w, y, w, h, r, f, s) + R(C + dx, y, w, h, r, f, s); // hai chi tiết đối xứng qua trục giữa
const knob = y => `<circle cx="${C}" cy="${y}" r="7" fill="#fff" stroke="${LINE}" stroke-width="1.2"/><path d="M${C} ${y - 5}v5" stroke="${GREY}" stroke-width="1.5"/>`;
const text = (y, bold, rest) => `<text x="${C}" y="${y}" text-anchor="middle" font-size="9" fill="#5F6B6E"><tspan font-weight="700">${bold}</tspan> ${rest}</text>`;
const shelf = y => P(`${L + 2},${y} ${L + W - 2},${y} ${L + W - 18},${y - 8} ${L + 18},${y - 8}`, '#DCEAEE', 'fill-opacity=".7"') + R(L + 1, y, W - 2, 4, 1, '#C5D3D7');
const cavity = (y1, y2, back, side) => { const a = L + 18, b = L + W - 18, r = L + W;
  return R(L, y1, W, y2 - y1, 3, side) + R(a, y1 + 11, b - a, y2 - y1 - 20, 0, back)
    + `<path d="M${L} ${y1}L${a} ${y1 + 11}M${r} ${y1}L${b} ${y1 + 11}M${L} ${y2}L${a} ${y2 - 9}M${r} ${y2}L${b} ${y2 - 9}" stroke="${LINE}" stroke-width=".8"/>`; };

const body = () => pair(84, 603, 14, 11, 2, BLACK) + R(160, 22, 215, 585, 5, BLACK)
  // Ngăn đá: khe gió, núm chỉnh
  + cavity(30, 197, '#F4F9FC', '#E3EDF3') + pair(10, 46, 42, 8, 1.5, GREY) + text(67, 'Multi', 'Air Flow')
  + shelf(121) + pair(26, 131, 24, 3.5, 1, LINE) + knob(139)
  // Vách giữa hai ngăn
  + R(L, 197, W, 28, 0, '#FAFBFB') + `<path d="M${L} 197.500h${W}M${L} 224.500h${W}" stroke="${LINE}"/>`
  // Ngăn mát: đèn, khe gió, 2 kệ kính, núm chỉnh
  + cavity(225, 599, '#FCFDFD', '#EDF1F2') + R(C - 26, 229, 52, 4, 2, '#FFE9B8') + pair(5, 244, 10, 3, 1, BLACK) + pair(44, 240, 20, 11, 1, 'none', `stroke="${LINE}"`)
  + shelf(298) + knob(318) + shelf(378)
  // Hộc Fresh Zone có nắp kính
  + P(`${L + 6},474 ${L + W - 6},474 ${L + W - 18},460 ${L + 18},460`, '#DCEAEE', 'stroke="#B9C8CC" stroke-width=".8"') + R(L + 5, 474, W - 10, 108, 4, '#F2F8F5', 'stroke="#B4C6C1" stroke-width="1.2"') + R(L + 5, 474, W - 10, 9, 3, '#E0EBE8') + text(495, 'Fresh', 'Zone');

// Cánh mở: vỏ đen, ron xám, lòng cánh trắng
const door = (y, h) => R(379, y, 185, h, 5, BLACK) + R(384, y + 5, 175, h - 10, 3, '#D0D5D7') + R(392, y + 13, 159, h - 26, 4, '#F9FAFA');
export const frame = () => body() + door(22, 187) + door(213, 394);

// Khay cánh trong suốt, vẽ đè lên đồ để đồ như đứng trong khay
export const trays = () => ZONES.filter(z => z.lip).map(({ floor, lip }) =>
  R(395, floor + 3 - lip, 153, lip, 3, '#DCE9ED', 'fill-opacity=".2" stroke="#93A5AA" stroke-width="1.2"') + R(397, floor + 4.5 - lip, 149, 2, 1, '#fff', 'fill-opacity=".8"')).join('');
