// Tủ lạnh của nhà: các ngăn và món hay mua. Thêm món = thêm 1 dòng ở FOODS + hình f-<icon> trong assets/sprite.svg.
// x, floor (sàn ngăn), w, h: vị trí trên hình tủ. lip: khay cánh, thành khay cao bao nhiêu. cold: ngăn đá, không nhắc ăn sớm.
export const ZONES = [
  { id: 'dt', name: 'Ngăn đá, tầng trên', x: 188, floor: 120, w: 159, h: 48, cold: true },
  { id: 'dd', name: 'Ngăn đá, tầng dưới', x: 188, floor: 194, w: 159, h: 64, cold: true },
  { id: 'c1', name: 'Cánh đá, khay trên', x: 403, floor: 106, w: 137, h: 64, lip: 24, cold: true },
  { id: 'c2', name: 'Cánh đá, khay dưới', x: 403, floor: 185, w: 137, h: 60, lip: 24, cold: true },
  { id: 'kt', name: 'Kệ trên', x: 188, floor: 297, w: 159, h: 62 },
  { id: 'kg', name: 'Kệ giữa', x: 188, floor: 377, w: 159, h: 70 },
  { id: 'kd', name: 'Kệ dưới', x: 188, floor: 457, w: 159, h: 68 },
  { id: 'hr', name: 'Hộc rau', x: 188, floor: 578, w: 159, h: 78 },
  { id: 'k1', name: 'Cánh mát, khay trên', x: 403, floor: 302, w: 137, h: 66, lip: 25 },
  { id: 'k2', name: 'Cánh mát, khay chai', x: 403, floor: 464, w: 137, h: 80, lip: 40 },
];

// keep: để ở ngăn mát quá số ngày này thì nhắc ăn sớm. Bỏ trống = không nhắc.
export const FOODS = [
  { id: 'meat', name: 'Thịt', unit: 'miếng', keep: 3 },
  { id: 'chicken', name: 'Gà', unit: 'con', keep: 3 },
  { id: 'mince', name: 'Thịt bằm', unit: 'hộp', keep: 2 },
  { id: 'shrimp', name: 'Tôm', unit: 'hộp', keep: 2 },
  { id: 'ribs', name: 'Sườn', unit: 'miếng', keep: 3 },
  { id: 'wing', name: 'Cánh gà', unit: 'cái', keep: 3 },
  { id: 'fish', name: 'Cá', unit: 'con', keep: 2 },
  { id: 'greens', name: 'Rau cải', unit: 'bó', keep: 5 },
  { id: 'carrot', name: 'Cà rốt', unit: 'củ', keep: 14 },
  { id: 'tomato', name: 'Cà chua', unit: 'quả', keep: 7 },
  { id: 'fruit', name: 'Trái cây', unit: 'quả', keep: 7 },
  { id: 'tofu', name: 'Đậu hũ', unit: 'miếng', keep: 3 },
  { id: 'egg', name: 'Trứng', unit: 'quả', keep: 21 },
  { id: 'milk', name: 'Sữa', unit: 'hộp', keep: 7 },
  { id: 'can', name: 'Nước ngọt', unit: 'lon' },
  { id: 'bottle', name: 'Nước suối', unit: 'chai' },
  { id: 'tub', name: 'Kem', unit: 'hộp' },
];
