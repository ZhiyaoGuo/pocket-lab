const giftStore = (() => {
  'use strict';

  // 用完整密文标识一张卡，允许同名收件人，导入相同的卡时跳过。
  function transact(mode, run) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('pocket-lab-winter-wishes-gifts', 1);
      let blocked = false;
      request.onupgradeneeded = () => request.result.createObjectStore('cards', {keyPath:'token'});
      request.onblocked = () => {
        blocked = true;
        reject(new Error('数据库被占用'));
      };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        if (blocked) return db.close();
        let tx;
        try {
          tx = db.transaction('cards', mode);
          let result;
          tx.oncomplete = () => resolve(result);
          tx.onabort = () => reject(tx.error || new Error('记录已变更'));
          run(tx.objectStore('cards'), value => { result = value; });
        } catch (error) {
          tx?.abort();
          reject(error);
        } finally {
          db.close();
        }
      };
    });
  }

  function list() {
    return transact('readonly', (store, done) => {
      const request = store.getAll();
      request.onsuccess = () => done(request.result.sort((a,b) => b.updatedAt - a.updatedAt));
    });
  }

  function save(token, previous) {
    return transact('readwrite', store => {
      const add = () => store.add({token, updatedAt:Date.now()});
      if (!previous) return add();
      // 同一事务内替换，不覆盖其他窗口已经编辑过的记录。
      const request = store.getKey(previous);
      request.onsuccess = () => {
        if (!request.result) return store.transaction.abort();
        store.delete(previous);
        add();
      };
    });
  }

  function remove(token) {
    return transact('readwrite', store => store.delete(token));
  }

  function merge(records) {
    return transact('readwrite', (store, done) => {
      const request = store.getAllKeys();
      request.onsuccess = () => {
        const seen = new Set(request.result);
        let added = 0;
        for (const entry of records) {
          if (seen.has(entry.token)) continue;
          store.add(entry);
          seen.add(entry.token);
          ++added;
        }
        done(added);
      };
    });
  }

  return {list, save, remove, merge};
})();
