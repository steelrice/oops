// Lời văn theo người đang dùng máy.
export const ROLE_NAME = { chong: 'Chồng', vo: 'Vợ', credit: 'Tiền dư', auto: 'Tự thêm' };
export const ROLE_INITIAL = { chong: 'C', vo: 'V' };

export function words(role) {
  const wife = role === 'vo';
  return {
    owe: wife ? 'Cần đưa chồng' : 'Vợ cần đưa',
    received: wife ? 'Đã đưa' : 'Đã nhận',
    receivedAmount: a => (wife ? `Đã đưa ${a}` : `Đã nhận ${a}`),
    pickTitle: wife ? 'Bạn đã đưa khoản nào?' : 'Vợ đã đưa khoản nào?',
    pickHint: wife ? 'Mặc định chọn tất cả. Bỏ dấu khoản bạn chưa đưa.' : 'Mặc định chọn tất cả. Bỏ dấu khoản vợ chưa đưa.',
    otherTitle: wife ? 'Bạn chuyển bao nhiêu?' : 'Vợ chuyển bao nhiêu?',
    credit: wife ? 'Bạn đang dư' : 'Vợ đang dư',
    unpaid: 'Chưa đưa',
    paid: 'Đã đưa',
    advance: wife ? 'Đưa trước' : 'Vợ đưa trước',
    advanceTitle: wife ? 'Bạn đưa trước bao nhiêu?' : 'Vợ đưa trước bao nhiêu?',
    allClear: wife ? 'Bạn đã đưa đủ' : 'Vợ đã đưa đủ',
  };
}

// Lời văn chiều ngược lại: chồng đưa vợ các khoản vợ đã chi trong tháng chồng giữ tiền.
export function claimWords(role) {
  const wife = role === 'vo';
  return {
    owe: wife ? 'Chồng cần đưa' : 'Cần đưa vợ',
    received: wife ? 'Đã nhận' : 'Đã đưa',
    receivedAmount: a => (wife ? `Đã nhận ${a}` : `Đã đưa ${a}`),
    pickTitle: wife ? 'Chồng đã đưa khoản nào?' : 'Bạn đã đưa khoản nào?',
    pickHint: wife ? 'Mặc định chọn tất cả. Bỏ dấu khoản chồng chưa đưa.' : 'Mặc định chọn tất cả. Bỏ dấu khoản bạn chưa đưa.',
  };
}
