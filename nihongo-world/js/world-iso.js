/* Nhugnihon World: cách ly dữ liệu khỏi bản cũ (cùng tên miền GitHub Pages).
   - localStorage: mọi khóa được thêm tiền tố "w:"; lần đầu mở, sao chép các khóa "jp-" từ bản cũ (bản cũ không bị đổi).
   - IndexedDB: kho riêng "nihongo-world", nhập một lần từ "nihongo-app" ở js/store.js (chỉ đọc bản cũ).
   - Đồng bộ Firebase tắt trong bản này (js/sync-config.js) để không ghi chồng lên tài khoản của bản cũ. */
(() => {
  const PRE = "w:";
  let ls = null;
  try { ls = window.localStorage; } catch (e) { return; }
  if (!ls) return;
  const proto = Storage.prototype, rawGet = proto.getItem, rawSet = proto.setItem, rawDel = proto.removeItem;
  try {
    if (rawGet.call(ls, PRE + "__imported") === null) {
      for (let i = 0; i < ls.length; i++) {
        const k = ls.key(i);
        if (k && k.startsWith("jp-") && !k.startsWith("jp-sync-") && rawGet.call(ls, PRE + k) === null) rawSet.call(ls, PRE + k, rawGet.call(ls, k));
      }
      rawSet.call(ls, PRE + "__imported", String(Date.now()));
    }
  } catch (e) {}
  const mine = o => { try { return o === window.localStorage; } catch (e) { return false; } };
  proto.getItem = function (k) { return rawGet.call(this, mine(this) ? PRE + k : k); };
  proto.setItem = function (k, v) { return rawSet.call(this, mine(this) ? PRE + k : k, v); };
  proto.removeItem = function (k) { return rawDel.call(this, mine(this) ? PRE + k : k); };
})();
