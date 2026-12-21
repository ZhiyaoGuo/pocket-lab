(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const card = $('giftCard'), editor = $('giftEditor'), extra = $('giftExtra');
  const share = $('giftShare'), unlock = $('giftUnlock'), read = $('giftRead');
  const link = $('giftUrl'), password = $('giftPassword'), key = $('giftKey');
  const library = $('giftLibrary'), list = $('bookList'), deletion = $('giftDelete');
  const backup = $('giftBackup'), backupKey = $('backupKey'), file = $('backupFile');
  const shareUrl = token => location.href.split(/[?#]/)[0] + '#gift=' + token;
  const error = $('giftError');
  const fields = {
    to:[$('giftTo'),'收件人'], from:[$('giftFrom'),'署名'], message:[$('giftMessage'),'祝福正文'],
    hint:[$('giftHint'),'口令提示'], name:[$('giftName'),'礼物名称'], content:[$('giftContent'),'礼物内容']
  };
  const {limits, length} = giftCodec;
  const unsupported = '当前环境无法使用本地加密，请在新版浏览器中通过 HTTPS 或 localhost 打开。';
  let revision = 0, packet, purpose, savedToken, fromLibrary;
  const receiving = document.documentElement.classList.contains('receiving');
  const receiver = receiving ? winterRecipient(() => receive(location.hash.slice(6), 'read')) : null;

  function clearError() {
    const invalid = card.querySelector('[aria-invalid]');
    invalid?.removeAttribute('aria-invalid');
    invalid?.removeAttribute('aria-describedby');
    error.textContent = '';
    if (error.parentElement !== card) card.append(error);
  }

  function warn(text, input) {
    clearError();
    error.textContent = text;
    if (input) {
      if (extra.contains(input)) extra.open = true;
      input.setAttribute('aria-invalid','true');
      input.setAttribute('aria-describedby','giftError');
      const container = input.closest('.gift-pair') || input.closest('label, .gift-secret');
      container.after(error);
      input.focus();
    }
    error.scrollIntoView({block:'nearest'});
  }

  function mask(input, hidden = true) {
    input.type = hidden ? 'password' : 'text';
    input.nextElementSibling.setAttribute('aria-label', hidden ? '显示口令' : '隐藏口令');
  }
  for (const input of [password,key,backupKey]) {
    input.nextElementSibling.onclick = () => mask(input, input.type !== 'password');
  }

  function busy(form, active) {
    for (const control of form.elements) control.disabled = active;
    if (form === editor) {
      $('giftGenerate').querySelector('span').textContent = active ? '正在加密…' :
        savedToken ? '生成新链接' : '生成分享链接';
    } else if (form === unlock) {
      const caption = receiving ? '打开祝福信' : '解密祝福卡';
      $('giftDecrypt').querySelector('span').textContent = active ? '正在解密…' : caption;
    }
  }

  function clearRead() {
    for (const id of ['readTo','readMessage','readFrom','readName','readContent']) $(id).textContent = '';
  }

  function show(panel, title) {
    ++revision;
    clearError();
    for (const form of [editor,unlock,backup]) busy(form, false);
    for (const view of [editor, share, unlock, read, library, deletion, backup]) view.hidden = view !== panel;
    list.replaceChildren();
    backup.reset();
    mask(backupKey);
    clearRead();
    $('copyStatus').textContent = '';
    key.value = '';
    mask(key);
    mask(password);
    $('giftTitle').textContent = title;
    if (receiver) receiver.show(panel === read ? 'letter' : 'unlock');
    if (!card.open) card.showModal();
    if (receiver && panel === unlock) key.focus({preventScroll:true});
    else $('giftTitle').focus({preventScroll:true});
    card.scrollTop = 0;
  }

  function updateEditor() {
    const count = length(fields.message[0].value);
    $('wishLength').textContent = count + ' / ' + limits.message;
    $('wishLength').classList.toggle('over', count > limits.message);
    extra.querySelector('small').textContent =
      fields.name[0].value.trim() || fields.content[0].value.trim() ? '已添加' : '选填';
  }
  editor.oninput = () => { clearError(); updateEditor(); };
  unlock.oninput = clearError;

  function reset() {
    ++revision;
    receiver?.clear();
    clearRead();
    clearError();
    editor.reset();
    unlock.reset();
    backup.reset();
    list.replaceChildren();
    savedToken = null;
    fromLibrary = false;
    extra.open = false;
    packet = null;
    link.value = '';
    $('giftRecipient').textContent = $('giftClue').textContent = '';
    updateEditor();
  }

  function edit() {
    link.value = '';
    packet = null;
    $('editNotice').hidden = !savedToken;
    password.placeholder = savedToken ? '原口令或新口令' : '至少 6 个字符';
    show(editor, savedToken ? '编辑祝福卡' : '制作祝福卡');
    if (!window.crypto?.subtle) warn(unsupported);
  }
  $('greet').onclick = $('newGift').onclick = () => { reset(); edit(); };
  $('giftClose').onclick = () => card.close();
  card.onclose = () => {
    if (card.open) return;
    reset();
    receiver?.rest();
  };

  function draft(encrypt) {
    const data = {};
    for (const [name,[input,label]] of Object.entries(fields)) {
      const value = input.value;
      if (input.required && !value.trim()) return warn('请填写' + label, input);
      if (length(value) > limits[name]) return warn(label + '最多 ' + limits[name] + ' 个字符', input);
      data[name] = ['message','content'].includes(name) && value.trim() ? value : value.trim();
    }
    if (data.name && !data.content) return warn('请补充礼物内容', fields.content[0]);
    if (data.content && !data.name) return warn('请补充礼物名称', fields.name[0]);
    if (encrypt) {
      const secret = password.value.trim();
      if (length(secret) < 6 || length(password.value) > 128) {
        return warn('请设置 6–128 个字符的专属口令', password);
      }
      if (data.hint.includes(secret) || data.to.includes(secret)) {
        return warn('收件人和提示会公开，请勿在其中写入口令', password);
      }
    }
    return data;
  }

  function display(data, title, backText, back) {
    show(read, title);
    $('readTo').textContent = receiver ? '亲爱的' + data.to + '：' : '致 ' + data.to;
    $('readMessage').textContent = data.message;
    $('readFrom').textContent = '—— ' + data.from;
    $('readExtra').hidden = receiving || !data.name;
    if (receiver) {
      $('giftBack').hidden = true;
      receiver.read(data);
      return;
    }
    $('readName').textContent = data.name;
    $('readContent').textContent = data.content;
    $('giftBack').textContent = backText;
    $('giftBack').onclick = back;
  }
  $('giftPreview').onclick = () => {
    const data = draft(false);
    if (data) display(data, '祝福卡预览', '返回编辑', edit);
  };

  function showLink() {
    show(share, '祝福卡已加密');
    const local = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
    $('giftScope').textContent = local
      ? '当前是本机地址，仅供本地验证。分享给他人请在公开的 HTTPS 页面生成链接。'
      : '请将链接和口令分开发送。链接不含本地相册，口令遗失无法找回。';
  }

  editor.onsubmit = async event => {
    event.preventDefault();
    if (!window.crypto?.subtle) return warn(unsupported);
    const data = draft(true);
    if (!data) return;
    clearError();
    busy(editor, true);
    const task = revision;
    try {
      const token = await giftCodec.seal(data, password.value);
      if (!card.open || task !== revision) return;
      editor.reset();
      extra.open = false;
      const previous = savedToken;
      const saved = await giftStore.save(token, previous).then(() => true, () => false);
      if (!card.open || task !== revision) return;
      savedToken = saved ? token : null;
      fromLibrary = false;
      $('saveStatus').textContent = !saved
        ? '未能保存到本机，请先复制链接，再检查浏览器存储或重新打开记录。'
        : previous ? '已更新本地记录。请重新分享，旧链接无法撤回。' : '已加密保存到本机「我的祝福」。';
      $('saveStatus').classList.toggle('failed', !saved);
      link.value = shareUrl(token);
      showLink();
    } catch {
      if (!card.open || task !== revision) return;
      busy(editor, false);
      warn('加密失败，请重新生成链接。');
    }
  };

  link.onclick = () => link.select();
  async function copyLink(token) {
    const task = revision;
    try {
      await navigator.clipboard.writeText(token ? shareUrl(token) : link.value);
      if (task !== revision) return;
      if (token) {
        $('bookStatus').textContent = '已复制送给「' + giftCodec.parse(token).to + '」的链接';
        $('bookStatus').scrollIntoView({block:'nearest'});
      } else $('copyStatus').textContent = '链接已复制';
    } catch {
      if (task !== revision) return;
      if (token) {
        savedToken = token;
        link.value = shareUrl(token);
        $('saveStatus').textContent = '';
        showLink();
      }
      link.focus();
      link.select();
      $('copyStatus').textContent = '自动复制失败，已选中链接，请手动复制。';
    }
  }
  $('giftCopy').onclick = () => copyLink();

  function receive(token, action) {
    purpose = action;
    show(unlock, {test:fromLibrary ? '解锁预览' : '验证口令', edit:'解密后编辑', read:'输入专属口令'}[action]);
    $('giftCancelTest').hidden = action === 'read';
    $('giftCancelTest').textContent = fromLibrary ? '返回我的祝福' : '返回分享链接';
    $('giftCancelTest').onclick = fromLibrary ? () => openBook() : showLink;
    try {
      packet = giftCodec.parse(token);
    } catch {
      show(null, '无法读取祝福卡');
      warn('链接无效、内容不完整或版本不支持，请重新获取完整链接。');
      return;
    }
    $('giftRecipient').textContent = packet.to;
    $('giftClue').textContent = packet.hint ? '口令提示 · ' + packet.hint : '';
    if (!window.crypto?.subtle) {
      $('giftDecrypt').disabled = true;
      warn(unsupported);
    }
  }
  $('giftTest').onclick = () => receive(new URL(link.value).hash.slice(6), 'test');
  $('giftEdit').onclick = () => receive(new URL(link.value).hash.slice(6), 'edit');

  unlock.onsubmit = async event => {
    event.preventDefault();
    if (!window.crypto?.subtle) return warn(unsupported);
    if (!key.value.trim() || length(key.value) > 128) return warn('请输入有效的专属口令', key);
    clearError();
    busy(unlock, true);
    const task = revision;
    try {
      const data = await giftCodec.unseal(packet, key.value);
      if (!card.open || task !== revision) return;
      if (purpose === 'edit') {
        for (const [name,[input]] of Object.entries(fields)) input.value = data[name];
        extra.open = !!data.name;
        updateEditor();
        edit();
      } else if (purpose === 'test') {
        if (fromLibrary) display(data, '祝福卡预览', '返回我的祝福', () => openBook());
        else display(data, '解密验证成功', '返回分享链接', showLink);
      } else {
        display(data, '冬日来信');
      }
    } catch {
      if (!card.open || task !== revision) return;
      busy(unlock, false);
      key.value = '';
      mask(key);
      receiver?.shake();
      warn('口令不正确或链接已损坏，请核对后重试。', key);
    }
  };

  function addEntry({token, updatedAt}) {
    const row = $('bookRow').content.firstElementChild.cloneNode(true);
    let to;
    try {
      to = giftCodec.parse(token).to;
    } catch {
      to = '已损坏的记录';
      for (const button of row.querySelectorAll('button:not([data-do="delete"])')) button.disabled = true;
    }
    row.querySelector('bdi').textContent = to;
    row.setAttribute('aria-label', '送给' + to + '的祝福');
    const date = new Date(updatedAt);
    row.querySelector('time').textContent = date.toLocaleString('zh-CN', {dateStyle:'medium',timeStyle:'short'});
    row.onclick = event => {
      const action = event.target.closest('button')?.dataset.do;
      if (!action) return;
      if (action === 'copy') return copyLink(token);
      savedToken = token;
      if (action === 'delete') {
        $('deleteTo').textContent = to;
        $('deleteConfirm').disabled = false;
        show(deletion, '删除本地记录');
      } else {
        fromLibrary = true;
        receive(token, action);
      }
    };
    list.append(row);
  }

  async function openBook(status = '') {
    reset();
    show(library, '我的祝福');
    const task = revision;
    $('bookStatus').textContent = '正在读取本地记录…';
    $('bookImport').disabled = $('bookExport').disabled = true;
    try {
      const records = await giftStore.list();
      if (!card.open || task !== revision) return;
      $('bookImport').disabled = false;
      $('bookExport').disabled = !records.length;
      $('bookStatus').textContent = status || (records.length ? '' : '还没有祝福。写一张卡，生成链接后会自动保存在这里。');
      for (const entry of records) addEntry(entry);
    } catch {
      if (task !== revision) return;
      $('bookStatus').textContent = '无法读取本机记录。请允许浏览器存储，仍可写祝福并复制链接。';
    }
  }
  for (const id of ['myGifts','giftManage','deleteCancel','backupCancel']) {
    $(id).onclick = () => openBook();
  }
  $('deleteConfirm').onclick = async () => {
    const task = revision;
    $('deleteConfirm').disabled = true;
    try {
      await giftStore.remove(savedToken);
      if (card.open && task === revision) openBook('已删除本地记录，已发出的链接仍然有效。');
    } catch {
      if (task !== revision) return;
      $('deleteConfirm').disabled = false;
      warn('删除失败，请重新打开「我的祝福」后再试。');
    }
  };

  const maxBackup = 16 * 1024 * 1024;
  function openBackup(importing) {
    show(backup, importing ? '导入加密备份' : '导出加密备份');
    $('backupFileLabel').hidden = !importing;
    $('backupAgainLabel').hidden = importing;
    $('backupHelp').textContent = importing
      ? '用导出时的备份口令打开 .wwb 文件。仅添加新记录，跳过相同链接。预览和编辑仍需每张卡的专属口令。'
      : '为全部记录设置独立的备份口令，遗失无法找回。备份不含照片、卡片口令或明文正文。';
    backupKey.placeholder = importing ? '输入备份口令' : '设置 6–128 个字符';
    $('backupSubmit').textContent = importing ? '导入备份' : '加密并下载';
  }
  $('bookImport').onclick = () => openBackup(true);
  $('bookExport').onclick = () => openBackup(false);
  backup.oninput = clearError;
  backup.onsubmit = async event => {
    event.preventDefault();
    if (!window.crypto?.subtle) return warn(unsupported);
    const importing = !$('backupFileLabel').hidden;
    const source = file.files[0];
    if (importing && !source) return warn('请先选择 .wwb 备份文件', file);
    if (importing && source.size > maxBackup) return warn('备份文件不能超过 16 MB', file);
    if (length(backupKey.value.trim()) < 6 || length(backupKey.value) > 128) {
      return warn('备份口令需为 6–128 个字符', backupKey);
    }
    if (!importing && backupKey.value !== $('backupAgain').value) {
      return warn('两次输入的备份口令不一致', $('backupAgain'));
    }
    clearError();
    busy(backup, true);
    const task = revision;
    let failure = '无法访问本机记录，请检查浏览器存储权限和剩余空间。';
    try {
      if (importing) {
        const entries = await giftCodec.restore(source, backupKey.value).catch(() => null);
        if (!card.open || task !== revision) return;
        if (!entries) {
          busy(backup, false);
          backupKey.value = '';
          mask(backupKey);
          return warn('备份口令错误或文件已损坏，未导入任何记录。', backupKey);
        }
        const added = await giftStore.merge(entries);
        if (card.open && task === revision) openBook('已导入 ' + added + ' 条，跳过 ' + (entries.length - added) + ' 条重复记录。');
      } else {
        const entries = await giftStore.list();
        if (!card.open || task !== revision) return;
        if (!entries.length) return openBook();
        failure = '备份生成失败，请重新导出。';
        const data = await giftCodec.backup(entries, backupKey.value);
        if (!card.open || task !== revision) return;
        if (data.size > maxBackup) return openBook('记录总量超过 16 MB，无法导出。');
        const a = document.createElement('a');
        a.download = '冬日心愿-' + new Date().toISOString().slice(0,10) + '.wwb';
        a.href = URL.createObjectURL(data);
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        openBook('已生成 ' + entries.length + ' 条记录的加密备份，请检查下载。');
      }
    } catch {
      if (task !== revision) return;
      busy(backup, false);
      warn(failure);
    }
  };

  function followLink() {
    // 跨模式导航时重新初始化场景，避免沿用相册、摄像头或未完成的解密。
    if (location.hash.startsWith('#gift=') !== receiving) return location.reload();
    if (!receiver) return;
    if (card.open) card.close();
    reset();
    let address;
    try {
      address = giftCodec.parse(location.hash.slice(6)).to;
    } catch {
      address = null;
    }
    receiver.address(address);
  }
  window.addEventListener('hashchange', followLink);
  window.addEventListener('pagehide', () => {
    if (card.open) card.close();
    reset();
  });
  window.addEventListener('pageshow', e => { if (e.persisted) followLink(); });
  followLink();
})();
