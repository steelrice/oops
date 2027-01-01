// Tầng 3: khung trang. Mọi màn đều gồm header · content · footer.
// pageLayout: màn thường (có thanh menu). sheetLayout: màn trượt lên, footer ghim đáy.
export const pageLayout = ({ header = '', content = '', footer = '', cls = '' }) =>
  `<div class="page ${cls}">${header ? `<header class="page-header">${header}</header>` : ''}<main class="page-content">${content}</main>${footer ? `<footer class="page-footer">${footer}</footer>` : ''}</div>`;

export const sheetLayout = ({ header = '', content = '', footer = '', cls = '' }) =>
  `<div class="sheet-page ${cls}">${header ? `<header class="page-header">${header}</header>` : ''}<main class="sheet-content">${content}</main>${footer ? `<footer class="page-footer">${footer}</footer>` : ''}</div>`;
