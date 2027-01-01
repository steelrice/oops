// localStorage có bọc JSON. Mọi khóa của Oops bắt đầu bằng "oops:".
export const LS = {
  get(k) { try { return JSON.parse(localStorage.getItem(`oops:${k}`)); } catch { return null; } },
  set(k, v) { localStorage.setItem(`oops:${k}`, JSON.stringify(v)); },
  del(k) { localStorage.removeItem(`oops:${k}`); },
};
