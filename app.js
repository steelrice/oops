// Điểm vào: nạp component, khởi động phiên, gắn route.
import './components/index.js';
import { runRecurring } from './core/actions.js';
import { todayISO } from './core/format.js';
import { CONFIG } from './config/app.config.js';
import { Shell } from './layouts/app-shell.js';
import { route, resolve, go } from './core/router.js';
import { session, loadKeys, resume, adoptRenewed } from './core/session.js';
import { store } from './core/store.js';

import { HomePage } from './pages/home/home.js';
import { MonthsPage } from './pages/months/months.js';
import { MonthDetailPage } from './pages/month-detail/month-detail.js';
import { SettingsPage } from './pages/settings/settings.js';
import { CategoriesPage } from './pages/settings/categories.js';
import { RecurringPage } from './pages/settings/recurring.js';
import { TokenPage } from './pages/settings/token.js';
import { PinPage } from './pages/pin/pin.js';
import { ChangePinPage } from './pages/pin/change-pin.js';
import { ResetPinPage } from './pages/pin/reset-pin.js';
import { SetupPage } from './pages/setup/setup.js';
import { InstallPage } from './pages/install/install.js';
import { NotesPage } from './pages/notes/notes.js';
import { NoteDetailPage } from './pages/notes/note-detail.js';
import { FridgePage } from './pages/fridge/fridge.js';
import { AddFoodSheet } from './pages/fridge/add-food-sheet.js';
import { createNote } from './core/note-actions.js';
import { ExpenseSheet } from './pages/add-expense/expense-sheet.js';
import { FundSheet } from './pages/home/fund-sheet.js';
import { ReceiveSheet } from './pages/receive/receive-sheet.js';
import { OtherAmountSheet } from './pages/receive/other-amount-sheet.js';

// ---- Route: thêm màn mới = thêm 1 dòng ----
route('/home', [HomePage, 'home']);
route('/months', [MonthsPage, 'months']);
route('/month/:key', [MonthDetailPage, 'months']);
route('/fridge', [FridgePage, 'fridge']);
route('/notes', [NotesPage, 'notes']);
route('/note/:id', [NoteDetailPage]);
route('/settings', [SettingsPage]);
route('/settings/categories', [CategoriesPage]);
route('/settings/recurring', [RecurringPage]);
route('/settings/token', [TokenPage]);
route('/settings/pin', [ChangePinPage]);
route('/pin', [PinPage]);
route('/reset-pin', [ResetPinPage]);
route('/setup', [SetupPage]);
route('/install', [InstallPage]);

const GATES = ['/install', '/setup', '/pin', '/reset-pin'];
const isIOS = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

const shell = new Shell(document.getElementById('app'));

// Mở sheet từ bất kỳ màn nào
shell.openExpense = expense => shell.openSheet(ExpenseSheet, { expense }, { full: true });
shell.openReceive = (params = {}) => shell.openSheet(ReceiveSheet, params);
shell.openFund = month => shell.openSheet(FundSheet, { month }, { full: true });
shell.openOther = (params = {}) => shell.openSheet(OtherAmountSheet, params, { full: true });
shell.openFood = (params = {}) => shell.openSheet(AddFoodSheet, params);
// Nút + theo tab: Tủ lạnh → thêm đồ, Ghi chú → tạo ghi chú, chỗ khác → thêm khoản chi
shell.newNote = () => { const n = createNote(); shell.freshNote = n.id; go(`/note/${n.id}`); };
shell.onAdd = () => (location.hash.startsWith('#/fridge') ? shell.openFood() : location.hash.startsWith('#/notes') ? shell.newNote() : shell.openExpense());

function gate() {
  if (isIOS && !standalone && !CONFIG.demo) return '/install';
  if (!session.keys) return '/setup';
  if (!session.role) return '/pin';
  return null;
}

function onRoute() {
  const path = location.hash.replace(/^#/, '') || '/home';
  const need = gate();
  if (need && !(need === '/pin' && path === '/reset-pin') && path !== need) return go(need);
  if (!need && GATES.includes(path) && !(path === '/reset-pin')) {
    if (!(path === '/pin' && shell.page instanceof PinPage)) return go('/home');
  }
  const r = resolve(`#${path}`) || resolve('#/home');
  const [Page, nav] = r.handler;
  shell.closeAllSheets();
  if (nav && path === `/${nav}`) shell.lastTab = path;
  shell.show(Page, r.params, { nav: nav || null });
}

let syncing = false;
function startSync() {
  if (syncing) return;
  syncing = true;
  let day = todayISO();
  const tick = async () => {
    if (day !== todayISO()) { day = todayISO(); store.changed(); } // qua ngày/tháng mới khi app vẫn mở: vẽ lại để hiện câu hỏi đầu tháng
    await adoptRenewed(); // máy kia đã gia hạn token thì lấy về
    await store.refresh(); runRecurring();
  };
  tick();
  setInterval(() => { if (document.visibilityState === 'visible') tick(); }, CONFIG.pollMs);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tick(); });
  addEventListener('online', () => { store.flush(); tick(); });
}

// Gọi sau khi nhập PIN / cài đặt xong
shell.enter = () => { startSync(); go('/home'); onRoute(); };

async function boot() {
  try {
    const sprite = await fetch('assets/sprite.svg').then(r => r.text());
    document.body.insertAdjacentHTML('afterbegin', sprite);
  } catch { /* offline lần đầu */ }
  loadKeys();
  if (await resume()) startSync();
  addEventListener('hashchange', onRoute);
  onRoute();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
}
boot();
