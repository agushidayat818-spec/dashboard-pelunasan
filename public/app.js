/* ==========================================================================
   DASHBOARD AUTHENTICATION GATE
   --------------------------------------------------------------------------
   Nama login awal : studioledger
   Password awal   : Vendor@2026

   Nama login dan password tidak disimpan sebagai teks biasa.
   Untuk membuat hash baru, buka Console browser lalu jalankan:
      DashboardAuth.hashCredential('nama-login-baru')
      DashboardAuth.hashCredential('PasswordBaruAnda')

   Ganti usernameHash dan passwordHash pada AUTH_CONFIG dengan hasilnya.
   Catatan: autentikasi sisi klien merupakan access gate untuk dashboard statis.
   Untuk keamanan tingkat server, gunakan autentikasi Laravel / reverse proxy.
   ========================================================================== */
(function bootstrapDashboardAuth(global){
  'use strict';

  var AUTH_CONFIG = Object.freeze({
    usernameHash:'306b9807d5c06d0b4b837f28d09898240547b5abb8bbc511d16ce9bbbbd93462',
    passwordHash:'2f20fb0bff5434dcc17d590b2bc46259aa06f6ba05a62e2acb4d52d3c421eac0',
    displayName:'Studio Ledger',
    sessionKey:'vendorDashboardAuthSessionV2',
    attemptsKey:'vendorDashboardAuthAttemptsV2',
    maxAttempts:5,
    lockDurationMs:30000
  });

  var startCallback = null;
  var hasStarted = false;
  var lockTimer = null;

  function safeSessionGet(key){ try { return global.sessionStorage.getItem(key); } catch (error) { return null; } }
  function safeSessionSet(key, value){ try { global.sessionStorage.setItem(key, value); return true; } catch (error) { return false; } }
  function safeSessionRemove(key){ try { global.sessionStorage.removeItem(key); } catch (error) {} }
  function safeLocalGet(key){ try { return global.localStorage.getItem(key); } catch (error) { return null; } }
  function safeLocalSet(key, value){ try { global.localStorage.setItem(key, value); return true; } catch (error) { return false; } }
  function safeLocalRemove(key){ try { global.localStorage.removeItem(key); } catch (error) {} }

  function rightRotate(value, amount){ return (value >>> amount) | (value << (32 - amount)); }

  function sha256(value){
    var ascii = unescape(encodeURIComponent(String(value)));
    var maxWord = Math.pow(2, 32), words = [], asciiBitLength = ascii.length * 8;
    var hash = sha256.h = sha256.h || [], k = sha256.k = sha256.k || [];
    var primeCounter = k.length, isComposite = {}, candidate = 2;
    while (primeCounter < 64) {
      if (!isComposite[candidate]) {
        for (var i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (Math.pow(candidate, .5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
      candidate++;
    }
    ascii += '\x80';
    while (ascii.length % 64 !== 56) ascii += '\x00';
    for (var j = 0; j < ascii.length; j++) {
      var code = ascii.charCodeAt(j);
      if (code >> 8) throw new Error('Karakter kredensial tidak valid.');
      words[j >> 2] |= code << ((3 - j) % 4) * 8;
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    var workingHash = hash.slice(0);
    for (var block = 0; block < words.length;) {
      var w = words.slice(block, block += 16), oldHash = workingHash.slice(0);
      for (var round = 0; round < 64; round++) {
        var w15 = w[round - 15], w2 = w[round - 2], a = workingHash[0], e = workingHash[4];
        var temp1 = workingHash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) + ((e & workingHash[5]) ^ ((~e) & workingHash[6])) + k[round] + (w[round] = round < 16 ? w[round] : (w[round - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[round - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        var temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & workingHash[1]) ^ (a & workingHash[2]) ^ (workingHash[1] & workingHash[2]));
        workingHash = [(temp1 + temp2) | 0].concat(workingHash);
        workingHash[4] = (workingHash[4] + temp1) | 0;
        workingHash.pop();
      }
      for (var h = 0; h < 8; h++) workingHash[h] = (workingHash[h] + oldHash[h]) | 0;
    }
    var result = '';
    for (var x = 0; x < 8; x++) for (var y = 3; y + 1; y--) {
      var byte = (workingHash[x] >> (y * 8)) & 255;
      result += (byte < 16 ? '0' : '') + byte.toString(16);
    }
    return result;
  }

  function normalizeUsername(value){ return String(value || '').trim().toLowerCase(); }
  function constantTimeEqual(left, right){
    left = String(left || ''); right = String(right || '');
    var mismatch = left.length ^ right.length, length = Math.max(left.length, right.length);
    for (var i = 0; i < length; i++) mismatch |= (left.charCodeAt(i % Math.max(left.length, 1)) || 0) ^ (right.charCodeAt(i % Math.max(right.length, 1)) || 0);
    return mismatch === 0;
  }

  function readAttemptState(){
    var raw = safeLocalGet(AUTH_CONFIG.attemptsKey);
    if (!raw) return { count:0, lockedUntil:0 };
    try {
      var parsed = JSON.parse(raw);
      return { count:Math.max(Number(parsed.count) || 0, 0), lockedUntil:Math.max(Number(parsed.lockedUntil) || 0, 0) };
    } catch (error) { return { count:0, lockedUntil:0 }; }
  }
  function writeAttemptState(state){ safeLocalSet(AUTH_CONFIG.attemptsKey, JSON.stringify({ count:Math.max(Number(state.count) || 0, 0), lockedUntil:Math.max(Number(state.lockedUntil) || 0, 0) })); }
  function clearAttemptState(){ safeLocalRemove(AUTH_CONFIG.attemptsKey); }

  function getElements(){
    return {
      gate:document.getElementById('authGate'), app:document.getElementById('dashboardApp'), form:document.getElementById('authForm'),
      username:document.getElementById('loginUsername'), password:document.getElementById('loginPassword'), submit:document.getElementById('loginSubmit'),
      error:document.getElementById('loginError'), toggle:document.getElementById('loginToggle'), usernameControl:document.querySelector('.auth-username-control'),
      passwordControl:document.querySelector('.auth-password-control'), logout:document.getElementById('btnLogout'), currentUserLabel:document.getElementById('currentUserLabel')
    };
  }
  function setError(message){
    var elements = getElements(), hasError = !!message;
    if (elements.error) elements.error.textContent = message || '';
    if (elements.usernameControl) elements.usernameControl.classList.toggle('is-error', hasError);
    if (elements.passwordControl) elements.passwordControl.classList.toggle('is-error', hasError);
  }
  function setBusy(isBusy){
    var elements = getElements(); if (!elements.submit) return;
    elements.submit.disabled = !!isBusy;
    elements.submit.classList.toggle('is-loading', !!isBusy);
    elements.submit.textContent = isBusy ? 'Memverifikasi…' : 'Masuk ke Dashboard';
  }
  function setLockedState(remainingMs){
    var elements = getElements(), seconds = Math.max(Math.ceil(remainingMs / 1000), 0);
    if (elements.username) elements.username.disabled = seconds > 0;
    if (elements.password) elements.password.disabled = seconds > 0;
    if (elements.submit) elements.submit.disabled = seconds > 0;
    setError(seconds > 0 ? ('Terlalu banyak percobaan. Coba lagi dalam ' + seconds + ' detik.') : '');
  }
  function monitorLock(){
    if (lockTimer) global.clearInterval(lockTimer);
    var tick = function(){
      var state = readAttemptState(), remaining = state.lockedUntil - Date.now();
      if (remaining > 0) { setLockedState(remaining); return; }
      if (state.lockedUntil) clearAttemptState();
      setLockedState(0); global.clearInterval(lockTimer); lockTimer = null;
      var elements = getElements(); if (elements.username) elements.username.focus();
    };
    tick(); if (readAttemptState().lockedUntil > Date.now()) lockTimer = global.setInterval(tick, 500);
  }

  function readSession(){
    var raw = safeSessionGet(AUTH_CONFIG.sessionKey); if (!raw) return null;
    try { var parsed = JSON.parse(raw); return parsed && parsed.authorized === true ? parsed : null; }
    catch (error) { return raw === 'authorized' ? { authorized:true, displayName:AUTH_CONFIG.displayName } : null; }
  }
  function isAuthorized(){ return !!readSession(); }
  function showLogin(){
    var elements = getElements(); document.body.classList.add('auth-locked');
    if (elements.app) { elements.app.hidden = true; elements.app.setAttribute('aria-hidden', 'true'); }
    if (elements.gate) elements.gate.hidden = false;
    monitorLock(); global.setTimeout(function(){ if (elements.username && !elements.username.disabled) elements.username.focus(); }, 50);
  }
  function showDashboard(){
    var elements = getElements(), session = readSession(); document.body.classList.remove('auth-locked');
    if (elements.gate) elements.gate.hidden = true;
    if (elements.app) { elements.app.hidden = false; elements.app.setAttribute('aria-hidden', 'false'); }
    if (elements.currentUserLabel) elements.currentUserLabel.textContent = session && session.displayName ? session.displayName : AUTH_CONFIG.displayName;
  }
  function startApplication(){ if (hasStarted || typeof startCallback !== 'function') return; hasStarted = true; startCallback(); }
  function authorize(){
    safeSessionSet(AUTH_CONFIG.sessionKey, JSON.stringify({ authorized:true, displayName:AUTH_CONFIG.displayName, signedInAt:new Date().toISOString() }));
    clearAttemptState(); setError(''); showDashboard(); startApplication();
  }
  function registerFailedAttempt(){
    var state = readAttemptState(); state.count += 1;
    if (state.count >= AUTH_CONFIG.maxAttempts) { state.count = 0; state.lockedUntil = Date.now() + AUTH_CONFIG.lockDurationMs; }
    writeAttemptState(state); return state;
  }
  function handleSubmit(event){
    event.preventDefault();
    var elements = getElements(), attemptState = readAttemptState(), remaining = attemptState.lockedUntil - Date.now();
    if (remaining > 0) { monitorLock(); return; }
    var username = elements.username ? normalizeUsername(elements.username.value) : '';
    var password = elements.password ? elements.password.value : '';
    if (!username || !password) {
      setError(!username && !password ? 'Nama login dan password wajib diisi.' : (!username ? 'Nama login wajib diisi.' : 'Password wajib diisi.'));
      if (!username && elements.username) elements.username.focus(); else if (!password && elements.password) elements.password.focus();
      return;
    }
    setBusy(true);
    global.setTimeout(function(){
      var accepted = constantTimeEqual(sha256(username), AUTH_CONFIG.usernameHash) && constantTimeEqual(sha256(password), AUTH_CONFIG.passwordHash);
      setBusy(false);
      if (accepted) { if (elements.password) elements.password.value = ''; authorize(); return; }
      var state = registerFailedAttempt(); if (elements.password) elements.password.value = '';
      if (elements.username) { elements.username.select(); elements.username.focus(); }
      if (state.lockedUntil > Date.now()) monitorLock();
      else setError('Nama login atau password salah. Sisa percobaan: ' + (AUTH_CONFIG.maxAttempts - state.count) + '.');
    }, 260);
  }
  function togglePasswordVisibility(){
    var elements = getElements(); if (!elements.password || !elements.toggle) return;
    var show = elements.password.type === 'password'; elements.password.type = show ? 'text' : 'password';
    elements.toggle.setAttribute('aria-pressed', show ? 'true' : 'false');
    elements.toggle.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password'); elements.password.focus();
  }
  function logout(){ safeSessionRemove(AUTH_CONFIG.sessionKey); global.location.reload(); }
  function initializeUi(){
    var elements = getElements();
    if (elements.form) elements.form.addEventListener('submit', handleSubmit);
    if (elements.toggle) elements.toggle.addEventListener('click', togglePasswordVisibility);
    [elements.username, elements.password].forEach(function(input){ if (input) input.addEventListener('input', function(){ if (!input.disabled) setError(''); }); });
    if (elements.logout) elements.logout.addEventListener('click', logout);
  }

  global.DashboardAuth = Object.freeze({
    startWhenAuthorized:function(callback){ startCallback = callback; if (isAuthorized()) { showDashboard(); startApplication(); } else showLogin(); },
    logout:logout, hashCredential:sha256, hashPassword:sha256, isAuthorized:isAuthorized
  });
  initializeUi();
})(window);


/* ==========================================================================
   LOCAL GOOGLE APPS SCRIPT COMPATIBILITY BRIDGE
   --------------------------------------------------------------------------
   Menjalankan antarmuka IndexDP&Pelunasan di hosting statis/Laravel tanpa
   mengubah kontrak google.script.run yang dipakai oleh dashboard asli.
   ========================================================================== */
(function bootstrapLocalDashboardBridge(global){
  'use strict';

  var STORAGE_KEY = 'vendorSettlementDataV5';
  var META_KEY = STORAGE_KEY + ':meta';
  var BACKUP_PREFIX = STORAGE_KEY + ':backup:';
  var SCHEMA_VERSION = 6;
  var memoryItems = [];
  var memoryMeta = {};

  function cleanText(value){
    return String(value === null || value === undefined ? '' : value)
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cleanNumber(value){
    if (value === '' || value === null || value === undefined) return 0;
    if (typeof value === 'number') return isFinite(value) ? value : 0;

    var text = String(value)
      .replace(/Rp\.?/gi, '')
      .replace(/IDR/gi, '')
      .replace(/\s/g, '')
      .replace(/[^0-9,.\-]/g, '');

    if (!text) return 0;

    var negative = text.charAt(0) === '-';
    text = text.replace(/-/g, '');

    var commaCount = (text.match(/,/g) || []).length;
    var dotCount = (text.match(/\./g) || []).length;

    if (commaCount && dotCount) {
      if (text.lastIndexOf(',') > text.lastIndexOf('.')) {
        text = text.replace(/\./g, '').replace(',', '.');
      } else {
        text = text.replace(/,/g, '');
      }
    } else if (commaCount) {
      var commaParts = text.split(',');
      text = commaCount > 1 || commaParts[commaParts.length - 1].length === 3
        ? commaParts.join('')
        : text.replace(',', '.');
    } else if (dotCount) {
      var dotParts = text.split('.');
      if (dotCount > 1 || dotParts[dotParts.length - 1].length === 3) {
        text = dotParts.join('');
      }
    }

    var number = Number(text);
    if (!isFinite(number)) return 0;
    return negative ? -number : number;
  }

  function clone(value){
    return JSON.parse(JSON.stringify(value));
  }

  function safeParse(raw, fallback){
    try {
      return JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  }

  function readStorage(key){
    try {
      return global.localStorage ? global.localStorage.getItem(key) : null;
    } catch (error) {
      return null;
    }
  }

  function writeStorage(key, value){
    try {
      if (!global.localStorage) return false;
      global.localStorage.setItem(key, value);
      return true;
    } catch (error) {
      return false;
    }
  }

  function removeStorage(key){
    try {
      if (global.localStorage) global.localStorage.removeItem(key);
    } catch (error) {}
  }

  function generateId(){
    var random = Math.random().toString(36).slice(2, 8).toUpperCase();
    return 'VDR-' + Date.now() + '-' + random;
  }

  function stripAutoNote(note){
    var text = cleanText(note);
    var upper = text.toUpperCase();
    if (
      upper === 'SUDAH LUNAS. TIDAK ADA SISA PELUNASAN.' ||
      upper === 'KETERANGAN: SUDAH LUNAS. TIDAK ADA SISA PELUNASAN.'
    ) return '';
    return text;
  }

  function canonicalizeItem(source, existing){
    source = source || {};
    existing = existing || {};

    function pick(){
      for (var i = 0; i < arguments.length; i++) {
        var value = arguments[i];
        if (value !== undefined && value !== null) return value;
      }
      return '';
    }

    var id = cleanText(pick(source.id, existing.id)) || generateId();
    var dp = Math.max(cleanNumber(pick(source.dpDibayar, source.dp, existing.dpDibayar, existing.dp)), 0);
    var pelunasan = Math.max(cleanNumber(pick(source.totalUangPelunasan, existing.totalUangPelunasan)), 0);
    var totalRate = Math.max(cleanNumber(pick(source.totalRate, source.rate, existing.totalRate, existing.rate)), 0);
    var suppliedStatus = cleanText(pick(source.status, existing.status)).toUpperCase();
    var tanggalPelunasan = cleanText(pick(source.tanggalPelunasan, existing.tanggalPelunasan));

    if (dp > 0 && pelunasan > 0 && totalRate < dp + pelunasan) {
      totalRate = dp + pelunasan;
    }

    var sisaSetelahDp = Math.max(totalRate - dp, 0);
    if (
      totalRate > 0 &&
      pelunasan <= 0 &&
      sisaSetelahDp > 0 &&
      (suppliedStatus === 'LUNAS' || !!tanggalPelunasan)
    ) {
      pelunasan = sisaSetelahDp;
    }

    var sisa = Math.max(totalRate - dp - pelunasan, 0);
    var status = totalRate <= 0
      ? 'PERLU DIISI'
      : sisa <= 0
        ? 'LUNAS'
        : 'BELUM LUNAS';

    var nowIso = new Date().toISOString();

    return {
      id: id,
      bulan: cleanText(pick(source.bulan, existing.bulan)).toUpperCase(),
      tahun: cleanText(pick(source.tahun, existing.tahun)),
      tanggalTransaksi: cleanText(pick(source.tanggalTransaksi, existing.tanggalTransaksi)),
      tanggalDp: cleanText(pick(source.tanggalDp, existing.tanggalDp)),
      tanggalEvent: cleanText(pick(source.tanggalEvent, existing.tanggalEvent)),
      kategori: cleanText(pick(source.kategori, existing.kategori)),
      grup: cleanText(pick(source.grup, existing.grup)),
      deskripsi: cleanText(pick(source.deskripsi, existing.deskripsi)),
      judulKartuVendor: cleanText(pick(
        source.judulKartuVendor,
        source.judulKartu,
        source.cardTitle,
        existing.judulKartuVendor,
        existing.judulKartu
      )),
      namaVendor: cleanText(pick(source.namaVendor, source.vendor, existing.namaVendor, existing.vendor)),
      dpDibayar: dp,
      totalRate: totalRate,
      sisa: status === 'LUNAS' ? 0 : sisa,
      tanggalPelunasan: tanggalPelunasan,
      totalUangPelunasan: pelunasan,
      status: status,
      catatan: stripAutoNote(pick(source.catatan, existing.catatan)),
      lastUpdate: cleanText(pick(source.lastUpdate, source.terakhirUpdate)) || nowIso,
      linkTransaksi: cleanText(pick(
        source.linkTransaksi,
        existing.linkTransaksi,
        source.linkDp,
        source.linkPelunasan
      )),
      linkDp: cleanText(pick(source.linkDp, existing.linkDp)),
      linkPelunasan: cleanText(pick(source.linkPelunasan, existing.linkPelunasan)),
      paymentMethod: cleanText(pick(source.paymentMethod, source.metodePembayaran, existing.paymentMethod)) || 'Transfer Bank BCA'
    };
  }

  function sortItems(items){
    return items.slice().sort(function(a, b){
      var ay = Number(a.tahun) || 9999;
      var by = Number(b.tahun) || 9999;
      if (ay !== by) return ay - by;

      var months = ['JANUARI','FEBRUARI','MARET','APRIL','MEI','JUNI','JULI','AGUSTUS','SEPTEMBER','OKTOBER','NOVEMBER','DESEMBER'];
      var am = months.indexOf(cleanText(a.bulan).toUpperCase());
      var bm = months.indexOf(cleanText(b.bulan).toUpperCase());
      if (am < 0) am = 99;
      if (bm < 0) bm = 99;
      if (am !== bm) return am - bm;

      return cleanText(a.namaVendor).localeCompare(cleanText(b.namaVendor), 'id-ID');
    });
  }

  function loadItems(){
    var raw = readStorage(STORAGE_KEY);
    var parsed = safeParse(raw, null);
    var sourceItems = [];

    if (Array.isArray(parsed)) {
      sourceItems = parsed;
    } else if (parsed && Array.isArray(parsed.items)) {
      sourceItems = parsed.items;
    } else {
      sourceItems = memoryItems;
    }

    var items = [];
    var seen = {};
    sourceItems.forEach(function(item){
      var canonical = canonicalizeItem(item);
      if (seen[canonical.id]) canonical.id = canonical.id + '-' + (items.length + 1);
      seen[canonical.id] = true;
      items.push(canonical);
    });

    memoryItems = items;
    return sortItems(items);
  }

  function loadMeta(){
    var parsed = safeParse(readStorage(META_KEY), null);
    if (parsed && typeof parsed === 'object') {
      memoryMeta = parsed;
    }
    return Object.assign({}, memoryMeta);
  }

  function saveItems(items, reason){
    var normalized = [];
    var seen = {};

    (items || []).forEach(function(item){
      var canonical = canonicalizeItem(item);
      if (seen[canonical.id]) canonical.id = canonical.id + '-' + (normalized.length + 1);
      seen[canonical.id] = true;
      normalized.push(canonical);
    });

    memoryItems = normalized;

    var stored = writeStorage(STORAGE_KEY, JSON.stringify(normalized));
    var meta = Object.assign({}, loadMeta(), {
      schemaVersion: SCHEMA_VERSION,
      source: 'Browser LocalStorage',
      manualMode: true,
      transaksiAutoImport: false,
      generatedAt: new Date().toISOString(),
      lastSavedAt: new Date().toISOString(),
      lastAction: reason || 'save',
      storageAvailable: stored
    });
    memoryMeta = meta;
    writeStorage(META_KEY, JSON.stringify(meta));
    return sortItems(normalized);
  }

  function makePayload(forceRefresh){
    var items = loadItems();
    var meta = Object.assign({}, loadMeta(), {
      schemaVersion: SCHEMA_VERSION,
      source: 'Browser LocalStorage',
      manualMode: true,
      transaksiAutoImport: false,
      addedDuringLoad: 0,
      syncError: '',
      generatedAt: new Date().toISOString(),
      fastMode: true,
      fromCache: !forceRefresh,
      note: 'Mode browser-storage aktif. Data dikelola langsung dari dashboard.'
    });

    return { items: clone(items), meta: meta };
  }

  function backupCurrentData(label){
    var current = readStorage(STORAGE_KEY);
    if (!current) return '';
    var key = BACKUP_PREFIX + Date.now() + ':' + cleanText(label || 'manual');
    writeStorage(key, current);
    return key;
  }

  var api = {
    getDashboardData: function(){
      return makePayload(false);
    },

    getDashboardDataFast: function(forceRefresh){
      return makePayload(forceRefresh === true);
    },

    refreshDashboardFromSheet: function(){
      var payload = makePayload(true);
      payload.success = true;
      return payload;
    },

    createItem: function(item){
      item = item || {};
      if (cleanText(item.id)) {
        return { success:false, error:'Buat Baru tidak menerima ID lama. Gunakan tombol Simpan pada baris vendor.' };
      }
      if (
        !cleanText(item.namaVendor) &&
        !cleanText(item.vendor) &&
        !cleanText(item.deskripsi) &&
        !cleanText(item.judulKartuVendor) &&
        !cleanText(item.judulKartu)
      ) {
        return { success:false, error:'Isi minimal Nama Vendor / Model, Deskripsi, atau Judul Kartu Vendor.' };
      }

      var items = loadItems();
      var finalItem = canonicalizeItem(Object.assign({}, item, {
        id: generateId(),
        lastUpdate: new Date().toISOString()
      }));
      items.push(finalItem);
      saveItems(items, 'create');

      return {
        success:true,
        action:'create',
        createdNew:true,
        item:clone(finalItem),
        id:finalItem.id,
        sisa:finalItem.sisa,
        tanggalPelunasan:finalItem.tanggalPelunasan,
        totalUangPelunasan:finalItem.totalUangPelunasan,
        status:finalItem.status,
        catatan:finalItem.catatan,
        lastUpdate:finalItem.lastUpdate
      };
    },

    saveItem: function(item){
      item = item || {};
      var id = cleanText(item.id);
      if (!id) {
        return { success:false, error:'ID item tidak valid. Simpan kartu tidak boleh membuat item baru.' };
      }

      var items = loadItems();
      var index = -1;
      for (var i = 0; i < items.length; i++) {
        if (String(items[i].id) === String(id)) {
          index = i;
          break;
        }
      }
      if (index < 0) {
        return { success:false, error:'Item dengan ID tersebut tidak ditemukan. Tidak ada item baru yang dibuat.' };
      }

      var finalItem = canonicalizeItem(
        Object.assign({}, item, { id:id, lastUpdate:new Date().toISOString() }),
        items[index]
      );
      items[index] = finalItem;
      saveItems(items, 'update');

      return {
        success:true,
        action:'update',
        createdNew:false,
        item:clone(finalItem),
        sisa:finalItem.sisa,
        tanggalPelunasan:finalItem.tanggalPelunasan,
        totalUangPelunasan:finalItem.totalUangPelunasan,
        status:finalItem.status,
        catatan:finalItem.catatan,
        lastUpdate:finalItem.lastUpdate
      };
    },

    deleteItem: function(id){
      id = cleanText(id);
      if (!id) return { success:false, error:'ID item tidak valid.' };

      var items = loadItems();
      var remaining = items.filter(function(item){ return String(item.id) !== String(id); });
      if (remaining.length === items.length) {
        return { success:false, error:'Item tidak ditemukan pada dashboard.' };
      }

      backupCurrentData('before-delete');
      saveItems(remaining, 'delete');
      return { success:true, deletedId:id };
    },

    saveDashboardToPelunasan: function(payload){
      payload = payload || {};
      var items = Array.isArray(payload.items) ? payload.items : [];
      var previous = loadItems();
      var previousById = {};
      previous.forEach(function(item){ previousById[item.id] = item; });

      var merged = items.map(function(item){
        return canonicalizeItem(
          Object.assign({}, item, { lastUpdate:item.lastUpdate || new Date().toISOString() }),
          previousById[item.id] || {}
        );
      });

      saveItems(merged, 'dashboard-save');
      return {
        success:true,
        rowCount:merged.length,
        message:'Dashboard disimpan ke penyimpanan browser.'
      };
    },

    generateInvoicePdf: function(){
      return {
        success:false,
        error:'Fallback server tidak tersedia pada Browser Storage Mode.'
      };
    }
  };

  function createRunner(){
    var successHandler = function(){};
    var failureHandler = function(error){ console.error(error); };
    var runner = {
      withSuccessHandler: function(handler){
        successHandler = typeof handler === 'function' ? handler : successHandler;
        return runner;
      },
      withFailureHandler: function(handler){
        failureHandler = typeof handler === 'function' ? handler : failureHandler;
        return runner;
      }
    };

    Object.keys(api).forEach(function(methodName){
      runner[methodName] = function(){
        var args = Array.prototype.slice.call(arguments);
        global.setTimeout(function(){
          try {
            successHandler(api[methodName].apply(api, args));
          } catch (error) {
            failureHandler(error);
          }
        }, 0);
        return runner;
      };
    });

    return runner;
  }

  global.LocalDashboardStore = {
    storageKey: STORAGE_KEY,
    schemaVersion: SCHEMA_VERSION,
    loadItems: function(){ return clone(loadItems()); },
    saveItems: function(items, reason){ return clone(saveItems(items, reason)); },
    backup: backupCurrentData,
    clear: function(){
      backupCurrentData('before-reset');
      memoryItems = [];
      saveItems([], 'reset');
    },
    importItems: function(items){
      backupCurrentData('before-import');
      return clone(saveItems(items, 'import'));
    },
    exportPayload: function(){
      return {
        schema:'vendor-settlement-dashboard',
        schemaVersion:SCHEMA_VERSION,
        exportedAt:new Date().toISOString(),
        meta:loadMeta(),
        items:clone(loadItems())
      };
    }
  };

  var existingGoogle = global.google;
  var hasNativeRunner = false;
  try {
    hasNativeRunner = !!(existingGoogle && existingGoogle.script && existingGoogle.script.run);
  } catch (error) {
    hasNativeRunner = false;
  }

  if (!hasNativeRunner) {
    global.google = existingGoogle || {};
    global.google.script = global.google.script || {};
    Object.defineProperty(global.google.script, 'run', {
      configurable:true,
      enumerable:true,
      get:createRunner
    });
  }
})(window);

var STATE = {
      items: [],
      monthFilter: 'SEMUA',
      categoryFilter: 'SEMUA',
      search: '',
      meta: {},
      hasSelectedActiveMonthOnLoad: false
    };

    var MONTH_ORDER = ['JANUARI','FEBRUARI','MARET','APRIL','MEI','JUNI','JULI','AGUSTUS','SEPTEMBER','OKTOBER','NOVEMBER','DESEMBER'];
    var AUTO_LUNAS_NOTE = 'Sudah lunas. Tidak ada sisa pelunasan.';

    var CATEGORY_META = {
      'MODEL':            { label:'Model',            bg:'rgba(143,180,217,0.16)', fg:'#8FB4D9' },
      'HAIRDO':           { label:'Hairdo',            bg:'rgba(217,169,107,0.16)', fg:'#D9A96B' },
      'HIJAB DO':         { label:'Hijab Do',          bg:'rgba(231,183,168,0.16)', fg:'#E7B7A8' },
      'CONTENT CREATOR':  { label:'Content Creator',  bg:'rgba(127,201,192,0.16)', fg:'#7FC9C0' },
      'MUA':              { label:'Asisten Make Up',  bg:'rgba(199,159,217,0.16)', fg:'#C79FD9' },
      'ASISTEN MAKE UP':  { label:'Asisten Make Up',  bg:'rgba(199,159,217,0.16)', fg:'#C79FD9' }
    };

    function num(v){
      if (v === null || v === undefined || v === '') return 0;
      if (typeof v === 'number') return isNaN(v) ? 0 : v;
      var s = String(v).replace(/Rp/gi, '').replace(/[^0-9,.-]/g, '').trim();
      if (!s) return 0;
      var comma = (s.match(/,/g) || []).length;
      var dot = (s.match(/\./g) || []).length;
      if (comma > 0 && dot > 0) {
        if (s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
        else s = s.replace(/,/g, '');
      } else if (dot > 0) {
        var parts = s.split('.');
        if (dot > 1 || parts[parts.length - 1].length === 3) s = parts.join('');
      } else if (comma > 0) {
        var cparts = s.split(',');
        if (comma > 1 || cparts[cparts.length - 1].length === 3) s = cparts.join('');
        else s = s.replace(',', '.');
      }
      var n = Number(s);
      return isNaN(n) ? 0 : n;
    }

    function inferTotalRateFromPayments(totalRate, dpDibayar, totalUangPelunasan){
      var rate = Math.max(num(totalRate), 0);
      var dp = Math.max(num(dpDibayar), 0);
      var pelunasan = Math.max(num(totalUangPelunasan), 0);
      var totalTercatat = dp + pelunasan;

      if (dp > 0 && pelunasan > 0 && totalTercatat > 0 && (rate <= 0 || rate < totalTercatat)) {
        return totalTercatat;
      }

      return rate;
    }

    function normalizeText(v){
      return String(v === null || v === undefined ? '' : v).replace(/\s+/g, ' ').trim();
    }

    // ---------------- PROFESSIONAL SEARCH / DATE ENGINE ----------------
    // Pencarian tetap mempertahankan perilaku lama, tetapi sekarang memahami
    // tanggal event seperti: 4 Jan., 04 Januari, 4/1, 04-01-2026, dan Jan 4.
    var SEARCH_MONTHS = {
      'JAN':0, 'JANUARI':0, 'JANUARY':0,
      'FEB':1, 'FEBRUARI':1, 'FEBRUARY':1,
      'MAR':2, 'MARET':2, 'MARCH':2,
      'APR':3, 'APRIL':3,
      'MEI':4, 'MAY':4,
      'JUN':5, 'JUNI':5, 'JUNE':5,
      'JUL':6, 'JULI':6, 'JULY':6,
      'AGU':7, 'AGT':7, 'AUG':7, 'AGUSTUS':7, 'AUGUST':7,
      'SEP':8, 'SEPT':8, 'SEPTEMBER':8,
      'OKT':9, 'OCT':9, 'OKTOBER':9, 'OCTOBER':9,
      'NOV':10, 'NOVEMBER':10,
      'DES':11, 'DEC':11, 'DESEMBER':11, 'DECEMBER':11
    };
    var SEARCH_MONTH_SHORT = ['JAN','FEB','MAR','APR','MEI','JUN','JUL','AGU','SEP','OKT','NOV','DES'];
    var SEARCH_MONTH_LONG = ['JANUARI','FEBRUARI','MARET','APRIL','MEI','JUNI','JULI','AGUSTUS','SEPTEMBER','OKTOBER','NOVEMBER','DESEMBER'];

    function stripDiacritics(value){
      var text = String(value === null || value === undefined ? '' : value);
      if (text.normalize) text = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return text;
    }

    function normalizeSearchText(value){
      return stripDiacritics(value)
        .toLowerCase()
        .replace(/[’'`]/g, '')
        .replace(/&/g, ' dan ')
        .replace(/[^a-z0-9]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function normalizeSearchYear(value, fallbackYear, preserveMissing){
      var raw = String(value === null || value === undefined ? '' : value).replace(/[^0-9]/g, '');
      if (!raw) {
        if (preserveMissing) return null;
        raw = String(fallbackYear === null || fallbackYear === undefined ? '' : fallbackYear).replace(/[^0-9]/g, '');
      }
      var year = parseInt(raw, 10);
      if (isNaN(year)) return preserveMissing ? null : new Date().getFullYear();
      return year < 100 ? 2000 + year : year;
    }

    function searchMonthIndex(token){
      var key = stripDiacritics(token).toUpperCase().replace(/[^A-Z]/g, '');
      return SEARCH_MONTHS[key] !== undefined ? SEARCH_MONTHS[key] : null;
    }

    function validDateParts(day, month, year){
      day = parseInt(day, 10);
      month = parseInt(month, 10);
      if (isNaN(day) || isNaN(month) || day < 1 || month < 0 || month > 11) return false;
      // Tahun 2000 dipakai untuk kueri tanpa tahun agar 29 Februari tetap valid.
      var checkYear = year === null || year === undefined ? 2000 : year;
      var date = new Date(checkYear, month, day, 12, 0, 0, 0);
      return date.getFullYear() === checkYear && date.getMonth() === month && date.getDate() === day;
    }

    function parseSearchDateParts(value, fallbackYear, preserveMissingYear){
      var raw = normalizeText(stripDiacritics(value));
      if (!raw) return null;
      raw = raw.replace(/\s*,\s*/g, ' ').replace(/\s+/g, ' ').trim();

      var day, month, year, m;

      // 4 Jan. / 04 Januari 2026 / 4-Jan-26
      m = raw.match(/^(\d{1,2})\s*(?:[-\/\s])\s*([A-Za-z]+)\.?\s*(\d{2,4})?$/i);
      if (m) {
        day = parseInt(m[1], 10);
        month = searchMonthIndex(m[2]);
        year = normalizeSearchYear(m[3], fallbackYear, preserveMissingYear && !m[3]);
        if (month !== null && validDateParts(day, month, year)) return { day:day, month:month, year:year };
      }

      // Jan 4 / Januari 4 2026
      m = raw.match(/^([A-Za-z]+)\.?\s+(\d{1,2})(?:\s+(\d{2,4}))?$/i);
      if (m) {
        day = parseInt(m[2], 10);
        month = searchMonthIndex(m[1]);
        year = normalizeSearchYear(m[3], fallbackYear, preserveMissingYear && !m[3]);
        if (month !== null && validDateParts(day, month, year)) return { day:day, month:month, year:year };
      }

      // 4/1 / 04-01-2026 / 4.1.26
      m = raw.match(/^(\d{1,2})\s*[-\/.]\s*(\d{1,2})(?:\s*[-\/.]\s*(\d{2,4}))?$/);
      if (m) {
        day = parseInt(m[1], 10);
        month = parseInt(m[2], 10) - 1;
        year = normalizeSearchYear(m[3], fallbackYear, preserveMissingYear && !m[3]);
        if (validDateParts(day, month, year)) return { day:day, month:month, year:year };
      }

      // ISO: 2026-01-04
      m = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      if (m) {
        day = parseInt(m[3], 10);
        month = parseInt(m[2], 10) - 1;
        year = normalizeSearchYear(m[1], fallbackYear, false);
        if (validDateParts(day, month, year)) return { day:day, month:month, year:year };
      }

      return null;
    }

    function extractDateConstraint(rawQuery){
      var query = normalizeText(stripDiacritics(rawQuery));
      if (!query) return { date:null, text:'' };

      // Pertama coba seluruh kueri sebagai tanggal agar "4 jan." diproses paling presisi.
      var fullDate = parseSearchDateParts(query, '', true);
      if (fullDate) return { date:fullDate, text:'' };

      // Mendukung kombinasi tanggal + kata lain, misalnya "4 jan rina".
      var patterns = [
        /\b\d{1,2}\s*(?:[-\/\s])\s*[A-Za-z]+\.?(?:\s+\d{2,4})?/i,
        /\b[A-Za-z]+\.?\s+\d{1,2}(?:\s+\d{2,4})?/i,
        /\b\d{1,2}\s*[-\/.]\s*\d{1,2}(?:\s*[-\/.]\s*\d{2,4})?\b/,
        /\b\d{4}-\d{1,2}-\d{1,2}\b/
      ];

      for (var i = 0; i < patterns.length; i++) {
        var match = query.match(patterns[i]);
        if (!match) continue;
        var parts = parseSearchDateParts(match[0], '', true);
        if (!parts) continue;
        var remainder = query.slice(0, match.index) + ' ' + query.slice(match.index + match[0].length);
        return { date:parts, text:normalizeSearchText(remainder) };
      }

      return { date:null, text:normalizeSearchText(query) };
    }

    function eventDateMatchesConstraint(item, constraint){
      if (!constraint) return true;
      item = item || {};
      var eventParts = parseSearchDateParts(item.tanggalEvent, item.tahun, false);
      if (!eventParts) return false;
      if (eventParts.day !== constraint.day || eventParts.month !== constraint.month) return false;
      return constraint.year === null || constraint.year === eventParts.year;
    }

    function eventDateSearchAliases(item){
      item = item || {};
      var parts = parseSearchDateParts(item.tanggalEvent, item.tahun, false);
      if (!parts) return normalizeText(item.tanggalEvent);
      var day = String(parts.day);
      var paddedDay = day.length < 2 ? '0' + day : day;
      var monthNumber = String(parts.month + 1);
      var paddedMonth = monthNumber.length < 2 ? '0' + monthNumber : monthNumber;
      var shortMonth = SEARCH_MONTH_SHORT[parts.month];
      var longMonth = SEARCH_MONTH_LONG[parts.month];
      var year = String(parts.year);
      return [
        item.tanggalEvent,
        day + ' ' + shortMonth,
        paddedDay + ' ' + shortMonth,
        day + ' ' + longMonth,
        paddedDay + ' ' + longMonth,
        day + '/' + monthNumber,
        paddedDay + '/' + paddedMonth,
        day + '-' + monthNumber,
        paddedDay + '-' + paddedMonth,
        day + ' ' + shortMonth + ' ' + year,
        paddedDay + ' ' + shortMonth + ' ' + year,
        year + '-' + paddedMonth + '-' + paddedDay
      ].join(' ');
    }

    function buildItemSearchIndex(item){
      item = item || {};
      return normalizeSearchText([
        item.judulKartuVendor,
        item.namaVendor,
        item.deskripsi,
        eventDateSearchAliases(item),
        item.kategori,
        item.grup,
        item.status,
        item.bulan,
        item.tahun,
        item.catatan
      ].join(' '));
    }

    function textQueryMatchesItem(item, normalizedQuery){
      if (!normalizedQuery) return true;
      var haystack = buildItemSearchIndex(item);
      if (!haystack) return false;
      if (haystack.indexOf(normalizedQuery) !== -1) return true;

      // Semua token harus ditemukan, tetapi boleh berada di kolom berbeda.
      // Contoh: "rina hairdo" atau "4 jan rina".
      var tokens = normalizedQuery.split(' ').filter(Boolean);
      for (var i = 0; i < tokens.length; i++) {
        if (haystack.indexOf(tokens[i]) === -1) return false;
      }
      return tokens.length > 0;
    }

    function itemMatchesSearch(item, rawQuery){
      var raw = normalizeText(rawQuery);
      if (!raw) return true;
      var parsed = extractDateConstraint(raw);
      if (parsed.date && !eventDateMatchesConstraint(item, parsed.date)) return false;
      if (parsed.text && !textQueryMatchesItem(item, parsed.text)) return false;
      return !!parsed.date || !!parsed.text;
    }

    function normalizeStatus(status){
      status = normalizeText(status).toUpperCase();
      if (status === 'LUNAS') return 'LUNAS';
      if (status === 'PERLU DIISI') return 'PERLU DIISI';
      return 'BELUM LUNAS';
    }


    function isAutoLunasNote(catatan){
      return normalizeText(catatan).toUpperCase() === AUTO_LUNAS_NOTE.toUpperCase() ||
        normalizeText(catatan).toUpperCase() === 'KETERANGAN: SUDAH LUNAS. TIDAK ADA SISA PELUNASAN.';
    }

    function applyLunasNote(status, catatan){
      status = normalizeStatus(status);
      catatan = normalizeText(catatan);
      // Catatan lunas otomatis tidak lagi dibuat atau ditampilkan di kartu vendor.
      // Catatan manual tetap disimpan apa adanya dan hanya dirapikan saat masuk invoice.
      if (isAutoLunasNote(catatan)) return '';
      return catatan;
    }

    function paymentNote(status, tanggalPelunasan, totalUangPelunasan, sisaBerjalan){
      // Area otomatis di bawah Sisa Pelunasan dikosongkan agar kartu vendor tetap bersih.
      // Riwayat pembayaran tetap tampil melalui paymentHistoryHtml().
      return '';
    }

    function buildPaymentHistory(item){
      item = item || {};
      var rows = [];
      var dp = num(item.dpDibayar);
      var pelunasan = num(item.totalUangPelunasan);
      if (dp > 0) {
        rows.push({
          tipe: 'DP',
          label: 'DP Dibayar',
          tanggal: normalizeText(item.tanggalDp),
          nominal: dp
        });
      }
      if (pelunasan > 0 || normalizeText(item.tanggalPelunasan)) {
        rows.push({
          tipe: 'PELUNASAN',
          label: 'Pelunasan',
          tanggal: normalizeText(item.tanggalPelunasan) || '-',
          nominal: pelunasan
        });
      }
      return rows;
    }

    function paymentHistoryHtml(item){
      item = item || {};
      var rows = buildPaymentHistory(item);
      if (rows.length === 0) return '';
      var dp = num(item.dpDibayar);
      var pelunasan = num(item.totalUangPelunasan);
      var rate = inferTotalRateFromPayments(item.totalRate, dp, pelunasan);
      var sisaSetelahDp = Math.max(rate - dp, 0);
      var totalTercatat = dp + pelunasan;
      var sisaBerjalan = Math.max(rate - totalTercatat, 0);

      var html = '<div class="payment-history">' +
        '<div class="payment-history-head"><span>Riwayat Pembayaran</span><span>' + rows.length + ' catatan</span></div>';

      rows.forEach(function(row){
        html += '<div class="payment-history-row">' +
          '<div><div class="payment-history-label">' + escapeHtml(row.label) + '</div>' +
          (row.tanggal ? '<div class="payment-history-date">' + escapeHtml(row.tanggal) + '</div>' : '') + '</div>' +
          '<div class="payment-history-amount ' + (row.tipe === 'PELUNASAN' ? 'is-pelunasan' : '') + '">' + fmtRupiah(row.nominal) + '</div>' +
        '</div>';
      });

      html += '<div class="payment-history-foot">' +
        '<span>Sisa setelah DP: <strong>' + fmtRupiah(sisaSetelahDp) + '</strong></span>' +
        '<span>Total tercatat: <strong>' + fmtRupiah(totalTercatat) + '</strong></span>' +
        '<span>Sisa berjalan: <strong>' + fmtRupiah(sisaBerjalan) + '</strong></span>' +
      '</div></div>';
      return html;
    }

    function normalizeItem(it){
      it = it || {};
      var item = {
        id: normalizeText(it.id),
        bulan: normalizeText(it.bulan).toUpperCase(),
        tahun: normalizeText(it.tahun),
        tanggalTransaksi: normalizeText(it.tanggalTransaksi),
        tanggalDp: normalizeText(it.tanggalDp),
        kategori: normalizeText(it.kategori),
        grup: normalizeText(it.grup),
        deskripsi: normalizeText(it.deskripsi),
        judulKartuVendor: normalizeText(it.judulKartuVendor || it.judulKartu || it.cardTitle || it.cardTitleVendor),
        tanggalEvent: normalizeText(it.tanggalEvent),
        namaVendor: normalizeText(it.namaVendor),
        dpDibayar: num(it.dpDibayar),
        totalRate: num(it.totalRate),
        sisa: num(it.sisa),
        tanggalPelunasan: normalizeText(it.tanggalPelunasan),
        totalUangPelunasan: num(it.totalUangPelunasan),
        status: normalizeStatus(it.status),
        catatan: applyLunasNote(it.status, it.catatan),
        lastUpdate: normalizeText(it.lastUpdate),
        linkTransaksi: normalizeText(it.linkTransaksi),
        linkDp: normalizeText(it.linkDp),
        linkPelunasan: normalizeText(it.linkPelunasan),
        paymentMethod: normalizeText(it.paymentMethod) || 'Transfer Bank BCA'
      };

      item.totalRate = inferTotalRateFromPayments(item.totalRate, item.dpDibayar, item.totalUangPelunasan);
      var sisaSetelahDp = Math.max(item.totalRate - item.dpDibayar, 0);

      {
        if (item.status === 'LUNAS' && item.totalUangPelunasan <= 0 && sisaSetelahDp > 0) {
          item.totalUangPelunasan = sisaSetelahDp;
        } else if (item.tanggalPelunasan && item.totalUangPelunasan <= 0 && sisaSetelahDp > 0) {
          item.totalUangPelunasan = sisaSetelahDp;
        }

        var sisaBerjalan = Math.max(sisaSetelahDp - item.totalUangPelunasan, 0);
        if (item.totalRate <= 0) item.status = 'PERLU DIISI';
        else if (sisaSetelahDp <= 0 || sisaBerjalan <= 0) item.status = 'LUNAS';
        else item.status = 'BELUM LUNAS';

        item.sisa = item.status === 'LUNAS' ? 0 : sisaBerjalan;
        item.catatan = applyLunasNote(item.status, item.catatan);
      }

      item.sisaSetelahDp = sisaSetelahDp;
      item.sisaSebelumPelunasan = sisaSetelahDp;
      item.totalTerbayar = item.dpDibayar + item.totalUangPelunasan;
      item.riwayatPembayaran = buildPaymentHistory(item);
      return item;
    }

    function fmtRupiah(n){
      n = Math.round(num(n));
      return 'Rp' + n.toLocaleString('id-ID');
    }

    function formatDashboardTimestamp(date){
      date = date || new Date();
      var hariTanggal = date.toLocaleDateString('id-ID', {
        weekday:'long', day:'numeric', month:'long', year:'numeric', timeZone:'Asia/Jakarta'
      });
      var jamMenit = date.toLocaleTimeString('id-ID', {
        hour:'2-digit', minute:'2-digit', hour12:false, timeZone:'Asia/Jakarta'
      }).replace(':', '.');
      return hariTanggal + ', pukul ' + jamMenit + ' WIB';
    }

    function updateRefreshMeta(){
      var el = document.getElementById('refreshMeta');
      if (!el) return;
      el.textContent = formatDashboardTimestamp(new Date());
    }

    function currentMonthFilterKey(){
      var now = new Date();
      var monthIdx = now.getMonth();
      return now.getFullYear() + '-' + (monthIdx < 10 ? '0' + monthIdx : String(monthIdx));
    }

    function selectActiveMonthOnFirstLoad(items){
      if (STATE.hasSelectedActiveMonthOnLoad) return;
      STATE.hasSelectedActiveMonthOnLoad = true;

      var activeKey = currentMonthFilterKey();
      var hasActiveMonth = false;
      items = items || [];
      for (var i = 0; i < items.length; i++) {
        if (monthKey(items[i]) === activeKey) {
          hasActiveMonth = true;
          break;
        }
      }

      STATE.monthFilter = hasActiveMonth ? activeKey : 'SEMUA';
    }

    function showToast(msg, type){
      var t = document.getElementById('toast');
      if (!t) return;
      t.textContent = msg;
      t.className = 'show' + (type ? (' ' + type) : '');
      clearTimeout(showToast._timer);
      showToast._timer = setTimeout(function(){ t.className = ''; }, 3600);
    }

    function escapeHtml(s){
      var d = document.createElement('div');
      d.textContent = s === null || s === undefined ? '' : String(s);
      return d.innerHTML;
    }

    function escapeAttr(s){
      return escapeHtml(s).replace(/`/g, '&#96;');
    }

    function cssEscape(value){
      if (window.CSS && typeof window.CSS.escape === 'function') return window.CSS.escape(String(value));
      return String(value).replace(/[^a-zA-Z0-9_-]/g, '\\$&');
    }

    function detectCategoryKey(item){
      var text = ((item.kategori||'') + ' ' + (item.grup||'') + ' ' + (item.judulKartuVendor||'') + ' ' + (item.deskripsi||'')).toUpperCase();
      if (text.indexOf('CONTENT CREATOR') > -1 || text.indexOf('KONTEN KREATOR') > -1) return 'CONTENT CREATOR';
      if (text.indexOf('HIJAB DO') > -1 || text.indexOf('HIJABDO') > -1) return 'HIJAB DO';
      if (text.indexOf('HAIRDO') > -1 || text.indexOf('HAIR DO') > -1) return 'HAIRDO';
      if (text.indexOf('MUA') > -1 || text.indexOf('MAKE UP') > -1 || text.indexOf('MAKEUP') > -1 || text.indexOf('ASSISTANT') > -1 || text.indexOf('ASISTEN') > -1 || text.indexOf('ASISSTANT') > -1) return 'MUA';
      if (text.indexOf('MODEL') > -1) return 'MODEL';
      return 'HAIRDO';
    }

    function monthIndex(monthName){
      var idx = MONTH_ORDER.indexOf(normalizeText(monthName).toUpperCase());
      return idx < 0 ? 99 : idx;
    }

    function monthKey(item){
      var y = normalizeText(item.tahun) || '0000';
      var idx = monthIndex(item.bulan);
      return y + '-' + (idx < 10 ? '0' + idx : String(idx));
    }

    function monthLabel(item){
      return (item.bulan || 'TANPA BULAN') + (item.tahun ? (' ' + item.tahun) : '');
    }

    function parseDateForSort(value, fallbackYear){
      var parts = parseSearchDateParts(value, fallbackYear, false);
      if (!parts) return null;
      return new Date(parts.year, parts.month, parts.day, 12, 0, 0, 0).getTime();
    }

    function eventDateSortValue(item){
      var eventDate = parseDateForSort(item && item.tanggalEvent, item && item.tahun);
      if (eventDate !== null) return eventDate;
      var trxDate = parseDateForSort(item && item.tanggalTransaksi, item && item.tahun);
      if (trxDate !== null) return trxDate + 100000000000;
      var updateDate = item && item.lastUpdate ? new Date(item.lastUpdate).getTime() : NaN;
      if (!isNaN(updateDate)) return updateDate + 200000000000;
      return Number.MAX_SAFE_INTEGER;
    }

    function compareItemsByEventDate(a, b){
      var av = eventDateSortValue(a);
      var bv = eventDateSortValue(b);
      if (av !== bv) return av - bv;
      var vendorCompare = normalizeText(a && a.namaVendor).localeCompare(normalizeText(b && b.namaVendor), 'id-ID');
      if (vendorCompare !== 0) return vendorCompare;
      return normalizeText(a && a.id).localeCompare(normalizeText(b && b.id), 'id-ID');
    }

    function findItemById(id){
      for (var i = 0; i < STATE.items.length; i++) {
        if (STATE.items[i].id === id) return STATE.items[i];
      }
      return null;
    }

    // ---------------- DATA LOADING ----------------

    function loadData(){
      document.getElementById('content').innerHTML =
        '<div class="loading-state"><span class="icon">⏳</span>Memuat data vendor dari penyimpanan browser…</div>';

      if (typeof google === 'undefined' || !google.script || !google.script.run) {
        STATE.items = [];
        STATE.meta = { syncError: 'Dashboard ini hanya berjalan di dalam Google Sheets atau Web App ter-deploy.' };
        renderAll();
        renderError(STATE.meta.syncError);
        return;
      }

      google.script.run
        .withSuccessHandler(function(res){
          res = res || {};
          STATE.items = (res.items || []).map(normalizeItem);
          STATE.meta = res.meta || {};
          selectActiveMonthOnFirstLoad(STATE.items);
          renderAll();

          if (STATE.meta.syncError) {
            showToast('Data lokal tetap dimuat. Catatan sistem: ' + STATE.meta.syncError, 'error');
          } else if (STATE.meta.addedDuringLoad > 0) {
            showToast(STATE.meta.addedDuringLoad + ' item baru otomatis dimuat.', 'success');
          }
        })
        .withFailureHandler(function(err){
          STATE.meta = { syncError: err && err.message ? err.message : String(err) };
          STATE.items = [];
          renderAll();
          renderError(STATE.meta.syncError);
        })
        .getDashboardData();
    }

    function renderError(message){
      document.getElementById('content').innerHTML =
        '<div class="error-state">⚠️ Terjadi kesalahan saat memuat data.<br><code>' +
        escapeHtml(message) + '</code><br><br>' +
        'Dashboard memakai mode manual. Pastikan sheet <code>Pelunasan</code> tersedia, lalu buat kartu dari tombol <code>Buat Baru</code>.</div>';
    }

    // ---------------- RENDER: SUMMARY ----------------

    function getSummaryScopeItems(items){
      items = items || [];
      if (STATE.monthFilter === 'SEMUA') return items.slice();
      return items.filter(function(it){ return monthKey(it) === STATE.monthFilter; });
    }

    function getSummaryScopeLabel(items){
      if (STATE.monthFilter === 'SEMUA') return 'semua bulan';
      items = items || STATE.items || [];
      for (var i = 0; i < items.length; i++) {
        if (monthKey(items[i]) === STATE.monthFilter) return monthLabel(items[i]);
      }
      return 'bulan aktif';
    }

    function settlementDateLabel(item){
      item = item || {};
      return normalizeText(item.tanggalEvent || item.tanggalDp || item.tanggalTransaksi) || '-';
    }

    function settlementNameLabel(item){
      item = item || {};
      var title = getCardTitle(item);
      return title || 'Vendor tanpa nama';
    }

    function unpaidSettlementListHtml(items){
      items = (items || []).filter(function(it){
        var status = normalizeStatus(it.status);
        return status !== 'LUNAS' && (num(it.sisa) > 0 || status === 'PERLU DIISI');
      }).sort(compareItemsByEventDate);

      if (items.length === 0) {
        return '<div class="unpaid-summary"><div class="unpaid-summary-empty">Semua vendor dalam scope ini sudah lunas.</div></div>';
      }

      var rows = items.map(function(it){
        return '<div class="unpaid-summary-row">' +
          '<span class="unpaid-summary-date">' + escapeHtml(settlementDateLabel(it)) + '</span>' +
          '<span class="unpaid-summary-name" title="' + escapeAttr(settlementNameLabel(it)) + '">' + escapeHtml(settlementNameLabel(it)) + '</span>' +
          '<span class="unpaid-summary-dp" title="DP dibayar">DP ' + fmtRupiah(num(it.dpDibayar)) + '</span>' +
          '<span class="unpaid-summary-amount" title="Sisa pelunasan">Sisa ' + fmtRupiah(num(it.sisa)) + '</span>' +
        '</div>';
      }).join('');

      return '<div class="unpaid-summary">' +
        '<div class="unpaid-summary-title">Belum lunas · tanggal / nama / DP / sisa</div>' +
        rows +
      '</div>';
    }

    function renderSummary(items){
      items = getSummaryScopeItems(items || []);
      var scopeLabel = getSummaryScopeLabel(STATE.items);
      var totalDP = 0, totalRate = 0, totalSisa = 0, belumCount = 0, lunasCount = 0, perluCount = 0;
      var activeCount = 0;

      items.forEach(function(it){
        totalDP += num(it.dpDibayar);
        totalRate += num(it.totalRate);
        activeCount++;
        totalSisa += num(it.sisa);
        if (it.status === 'LUNAS') lunasCount++;
        else if (it.status === 'PERLU DIISI') perluCount++;
        else belumCount++;
      });

      var unpaidHtml = unpaidSettlementListHtml(items);
      var html = '';
      html += '<div class="stat-card redcard-hero">' +
        '<div class="stub-divider"></div>' +
        '<div class="redcard-main">' +
          '<p class="stat-label">🔴 Total Sisa Pelunasan</p>' +
          '<p class="stat-value">' + fmtRupiah(totalSisa) + '</p>' +
          '<p class="stat-sub">Belum dibayar ke vendor · ' + escapeHtml(scopeLabel) + '</p>' +
          unpaidHtml +
        '</div>' +
        '<div class="redcard-count">' +
          '<span class="num">' + belumCount + '</span>' +
          '<span class="lbl">Item belum lunas</span>' +
        '</div>' +
      '</div>';

      html += '<div class="stat-card">' +
        '<p class="stat-label">Total DP Terbayar</p>' +
        '<p class="stat-value">' + fmtRupiah(totalDP) + '</p>' +
        '<p class="stat-sub">Akumulasi uang muka · ' + escapeHtml(scopeLabel) + '</p>' +
      '</div>';

      html += '<div class="stat-card">' +
        '<p class="stat-label">Total Nilai Kontrak</p>' +
        '<p class="stat-value">' + fmtRupiah(totalRate) + '</p>' +
        '<p class="stat-sub">' + perluCount + ' item belum diisi rate · ' + escapeHtml(scopeLabel) + '</p>' +
      '</div>';

      html += '<div class="stat-card">' +
        '<p class="stat-label">Sudah Lunas</p>' +
        '<p class="stat-value" style="color:var(--green)">' + lunasCount + '</p>' +
        '<p class="stat-sub">dari ' + activeCount + ' item aktif · ' + escapeHtml(scopeLabel) + '</p>' +
      '</div>';

      document.getElementById('summaryRow').innerHTML = html;
    }

    // ---------------- RENDER: TABS & CHIPS ----------------

    function renderTabs(items){
      items = items || [];
      var months = {};
      items.forEach(function(it){
        var key = monthKey(it);
        if (!months[key]) months[key] = { key:key, label:monthLabel(it) };
      });
      var sortedKeys = Object.keys(months).sort();

      if (STATE.monthFilter !== 'SEMUA' && !months[STATE.monthFilter]) STATE.monthFilter = 'SEMUA';

      var html = '<button class="tab' + (STATE.monthFilter==='SEMUA'?' active':'') + '" data-month="SEMUA">SEMUA BULAN</button>';
      sortedKeys.forEach(function(k){
        html += '<button class="tab' + (STATE.monthFilter===k?' active':'') + '" data-month="' + escapeAttr(k) + '">' + escapeHtml(months[k].label.toUpperCase()) + '</button>';
      });
      var tabRow = document.getElementById('tabRow');
      tabRow.innerHTML = html;
      tabRow.querySelectorAll('.tab').forEach(function(btn){
        btn.addEventListener('click', function(){
          STATE.monthFilter = btn.getAttribute('data-month');
          renderTabs(STATE.items);
          renderSummary(STATE.items);
          renderCards();
        });
      });
    }

    function renderChips(){
      var cats = [
        { key:'SEMUA', label:'Semua Kategori', dot:'var(--ink-faint)' },
        { key:'MODEL', label:'Model', dot:CATEGORY_META.MODEL.fg },
        { key:'HAIRDO', label:'Hairdo', dot:CATEGORY_META.HAIRDO.fg },
        { key:'HIJAB DO', label:'Hijab Do', dot:CATEGORY_META['HIJAB DO'].fg },
        { key:'CONTENT CREATOR', label:'Content Creator', dot:CATEGORY_META['CONTENT CREATOR'].fg },
        { key:'MUA', label:'Asisten Make Up', dot:CATEGORY_META.MUA.fg }
      ];
      var html = cats.map(function(c){
        return '<button class="chip' + (STATE.categoryFilter===c.key?' active':'') + '" data-cat="' + escapeAttr(c.key) + '">' +
          '<span class="dot" style="background:' + c.dot + '"></span>' + escapeHtml(c.label) + '</button>';
      }).join('');
      var chipRow = document.getElementById('chipRow');
      chipRow.innerHTML = html;
      chipRow.querySelectorAll('.chip').forEach(function(btn){
        btn.addEventListener('click', function(){
          STATE.categoryFilter = btn.getAttribute('data-cat');
          renderChips();
          renderCards();
        });
      });
    }

    // ---------------- RENDER: CARDS ----------------

    function getFilteredItems(){
      return STATE.items.filter(function(it){
        if (STATE.monthFilter !== 'SEMUA' && monthKey(it) !== STATE.monthFilter) return false;
        if (STATE.categoryFilter !== 'SEMUA' && detectCategoryKey(it) !== STATE.categoryFilter) return false;
        if (!itemMatchesSearch(it, STATE.search)) return false;
        return true;
      });
    }

    function statusClass(status){
      status = normalizeStatus(status);
      if (status === 'LUNAS') return 'lunas';
      if (status === 'PERLU DIISI') return 'perlu';
      return 'belum';
    }

    function statusLabel(status){
      status = normalizeStatus(status);
      if (status === 'LUNAS') return 'Lunas';
      if (status === 'PERLU DIISI') return 'Perlu Diisi';
      return 'Belum Lunas';
    }

    function renderCards(){
      var items = getFilteredItems().sort(compareItemsByEventDate);
      var content = document.getElementById('content');

      if (items.length === 0) {
        var detail = STATE.meta && STATE.meta.syncError
          ? '<br><br><code>' + escapeHtml(STATE.meta.syncError) + '</code>'
          : '';
        content.innerHTML = '<div class="empty-state"><span class="icon">🗂️</span>' +
          'Belum ada data vendor yang bisa ditampilkan.' + detail + '<br><br>' +
          'Klik <code>Buat Baru</code> untuk membuat data langsung dari dashboard. Setelah disimpan, data masuk ke sheet <code>Pelunasan</code>.</div>';
        return;
      }

      var groups = {};
      items.forEach(function(it){
        var key = monthKey(it);
        if (!groups[key]) groups[key] = { label: monthLabel(it), items: [] };
        groups[key].items.push(it);
      });
      var sortedKeys = Object.keys(groups).sort(function(a, b){
        var aFirst = groups[a].items.slice().sort(compareItemsByEventDate)[0];
        var bFirst = groups[b].items.slice().sort(compareItemsByEventDate)[0];
        var dateDiff = eventDateSortValue(aFirst) - eventDateSortValue(bFirst);
        return dateDiff !== 0 ? dateDiff : a.localeCompare(b);
      });

      var html = '';
      sortedKeys.forEach(function(key){
        var group = groups[key];
        group.items.sort(compareItemsByEventDate);
        var groupSisa = group.items.reduce(function(s,i){ return s + num(i.sisa); }, 0);
        var groupLunas = group.items.filter(function(i){ return normalizeStatus(i.status) === 'LUNAS'; }).length;

        html += '<section class="month-section" aria-label="Data vendor ' + escapeAttr(group.label) + '">' +
          '<div class="month-heading">' +
            '<div class="month-heading-main">' +
              '<span class="month-marker" aria-hidden="true"></span>' +
              '<h2>' + escapeHtml(group.label) + '</h2>' +
              '<span class="month-count">' + group.items.length + ' vendor</span>' +
            '</div>' +
            '<div class="month-meta" aria-label="Ringkasan ' + escapeAttr(group.label) + '">' +
              '<span class="month-stat is-lunas"><strong>' + groupLunas + '</strong> lunas</span>' +
              '<span class="month-stat is-sisa">Sisa <strong>' + fmtRupiah(groupSisa) + '</strong></span>' +
            '</div>' +
          '</div>' +
          '<div class="vendor-table-shell" role="region" aria-label="Tabel vendor ' + escapeAttr(group.label) + '" tabindex="0">' +
            '<table class="vendor-table">' +
              '<caption class="sr-only">Daftar pelunasan vendor ' + escapeHtml(group.label) + '</caption>' +
              '<thead><tr>' +
                '<th class="col-no" scope="col">No.</th>' +
                '<th class="col-vendor" scope="col">Vendor / Judul</th>' +
                '<th class="col-category" scope="col">Kategori</th>' +
                '<th class="col-date" scope="col">Tanggal Event</th>' +
                '<th class="col-money" scope="col">DP Dibayar</th>' +
                '<th class="col-money" scope="col">Total Rate</th>' +
                '<th class="col-money" scope="col">Sisa</th>' +
                '<th class="col-status" scope="col">Status</th>' +
                '<th class="col-money" scope="col">Pelunasan</th>' +
                '<th class="col-action" scope="col">Aksi</th>' +
              '</tr></thead>';

        group.items.forEach(function(it, index){
          html += renderCardHtml(it, index + 1);
        });

        html += '</table></div>' +
          '<div class="table-summary-note"><span>Urutan mengikuti tanggal event terdekat.</span>' +
          '<strong>Total sisa bulan ini: ' + fmtRupiah(groupSisa) + '</strong></div>' +
        '</section>';
      });

      content.innerHTML = html;
      attachCardHandlers();
    }

    function getCardTitle(it){
      it = it || {};
      var title = normalizeText(it.judulKartuVendor || it.judulKartu || it.cardTitle || it.cardTitleVendor);
      if (title) return title;
      var vendor = normalizeText(it.namaVendor);
      if (vendor) return vendor;
      var compact = [normalizeText(it.kategori), normalizeText(it.grup)].filter(Boolean).join(' · ');
      return compact || 'Kartu Vendor';
    }

    function getVendorLinkLabel(it){
      var title = normalizeText(it && (it.judulKartuVendor || it.judulKartu || it.cardTitle));
      if (title) return title;
      var vendor = normalizeText(it && it.namaVendor);
      if (vendor) return vendor;

      var catKey = detectCategoryKey(it || {});
      var catMeta = CATEGORY_META[catKey] || CATEGORY_META.HAIRDO;
      var fallback = normalizeText(catMeta.label || (it && it.kategori) || (it && it.grup));
      return fallback || 'Bukti Transaksi';
    }

    function categorySelectHtml(value, disabled){
      var raw = normalizeText(value);
      var selectedKey = detectCategoryKey({ kategori: raw });
      var options = [
        { value:'MODEL', label:'MODEL' },
        { value:'HAIRDO', label:'HAIRDO' },
        { value:'HIJAB DO', label:'HIJAB DO' },
        { value:'CONTENT CREATOR', label:'CONTENT CREATOR' },
        { value:'ASISTEN MAKE UP', label:'ASISTEN MAKE UP' },
        { value:'MANUAL', label:'MANUAL' }
      ];
      var exists = options.some(function(opt){ return opt.value === raw; });
      if (raw && !exists && raw !== selectedKey) options.push({ value: raw, label: raw });
      return '<select class="f-kategori"' + disabled + '>' + options.map(function(opt){
        var selected = (opt.value === raw || (!raw && opt.value === selectedKey)) ? ' selected' : '';
        return '<option value="' + escapeAttr(opt.value) + '"' + selected + '>' + escapeHtml(opt.label) + '</option>';
      }).join('') + '</select>';
    }

    function renderCardHtml(it, rowNumber){
      var catKey = detectCategoryKey(it);
      var catMeta = CATEGORY_META[catKey] || CATEGORY_META.HAIRDO;
      var sCls = statusClass(it.status);
      var currentStatus = normalizeStatus(it.status);
      var isOwed = currentStatus === 'BELUM LUNAS' || currentStatus === 'PERLU DIISI';
      var note = paymentNote(it.status, it.tanggalPelunasan, it.totalUangPelunasan, it.sisa);
      var showLunasButton = currentStatus !== 'LUNAS';
      var dpLink = normalizeText(it.linkDp);
      var pelunasanLink = normalizeText(it.linkPelunasan);
      var namaLink = getVendorLinkLabel(it);
      var cardTitle = getCardTitle(it);
      var vendorName = normalizeText(it.namaVendor) || '-';
      var eventDate = normalizeText(it.tanggalEvent);
      var dpDate = normalizeText(it.tanggalDp);
      var settlementDate = normalizeText(it.tanggalPelunasan);
      var transactionDate = normalizeText(it.tanggalTransaksi);
      var groupName = normalizeText(it.grup);
      var monthYear = [normalizeText(it.bulan), normalizeText(it.tahun)].filter(Boolean).join(' ');
      var paymentAmount = num(it.totalUangPelunasan);
      var dpButton = dpLink
        ? '<a class="btn-link-transaksi" href="' + escapeAttr(dpLink) + '" target="_blank" rel="noopener" title="Buka bukti DP atas nama ' + escapeAttr(namaLink) + '">DP</a>'
        : '';
      var pelunasanButton = pelunasanLink
        ? '<a class="btn-link-transaksi" href="' + escapeAttr(pelunasanLink) + '" target="_blank" rel="noopener" title="Buka bukti pelunasan atas nama ' + escapeAttr(namaLink) + '">Pelunasan</a>'
        : '';
      var proofLinksHtml = '<div class="vendor-proof-links">' + dpButton + pelunasanButton + '</div>';
      var dpLinkFieldClass = dpLink ? 'optional-link-field' : 'optional-link-field is-empty';
      var pelunasanLinkFieldClass = pelunasanLink ? 'optional-link-field' : 'optional-link-field is-empty';
      var dpDateFieldClass = dpDate ? 'optional-date-field' : 'optional-date-field is-empty';
      var hasDpPayment = num(it.dpDibayar) > 0;
      var fullPaymentCardHtml = hasDpPayment
        ? ''
        : '<div class="field span2"><div class="full-payment-indicator">Pembayaran: <strong>Full Payment</strong></div></div>';
      var disabled = ' disabled';
      var dpSub = dpDate ? 'DP: ' + escapeHtml(dpDate) : 'Tanggal DP belum diisi';
      var settlementSub = settlementDate ? escapeHtml(settlementDate) : 'Belum ada tanggal';
      var eventDisplay = eventDate ? escapeHtml(eventDate) : 'Belum diisi';
      var updateLabel = formatLastUpdate(it.lastUpdate);

      return '' +
      '<tbody class="item-card status-' + sCls + ' is-readonly" data-id="' + escapeAttr(it.id) + '" data-status="' + escapeAttr(currentStatus) + '">' +
        '<tr class="vendor-row">' +
          '<td class="table-cell-center"><span class="row-number">' + escapeHtml(rowNumber) + '</span></td>' +
          '<td class="vendor-main-cell">' +
            '<div class="vendor-title-line"><h3 class="card-title" title="' + escapeAttr(cardTitle) + '">' + escapeHtml(cardTitle) + '</h3></div>' +
            '<div class="vendor-subtitle" title="' + escapeAttr(vendorName) + '">' + escapeHtml(vendorName) + '</div>' +
            '<div class="vendor-meta-line">' +
              (groupName ? '<span>Grup: ' + escapeHtml(groupName) + '</span>' : '') +
              (monthYear ? '<span>Periode: ' + escapeHtml(monthYear) + '</span>' : '') +
              (transactionDate ? '<span>Transaksi: ' + escapeHtml(transactionDate) + '</span>' : '') +
            '</div>' +
            proofLinksHtml +
          '</td>' +
          '<td class="table-cell-center"><span class="badge cat" style="--cat-badge-bg:' + catMeta.bg + ';--cat-badge-fg:' + catMeta.fg + '">' + escapeHtml(catMeta.label) + '</span></td>' +
          '<td><span class="table-date-main' + (eventDate ? '' : ' is-empty') + '">' + eventDisplay + '</span></td>' +
          '<td class="table-cell-money"><span class="table-money-main">' + fmtRupiah(it.dpDibayar) + '</span><small class="table-cell-sub">' + dpSub + '</small></td>' +
          '<td class="table-cell-money"><span class="table-money-main">' + fmtRupiah(it.totalRate) + '</span></td>' +
          '<td class="table-cell-money"><span class="readonly-money f-sisa ' + (isOwed ? 'is-owed' : 'is-paid') + '">' + fmtRupiah(it.sisa) + '</span></td>' +
          '<td class="table-cell-center"><span class="status-pill ' + sCls + '">' + statusLabel(it.status) + '</span></td>' +
          '<td class="table-cell-money"><span class="table-money-main ' + (currentStatus === 'LUNAS' ? 'is-paid' : '') + '">' + fmtRupiah(paymentAmount) + '</span><small class="table-cell-sub">' + settlementSub + '</small></td>' +
          '<td class="table-actions-cell">' +
            '<div class="table-actions">' +
              '<button type="button" class="btn-invoice" title="Unduh invoice PDF atas nama ' + escapeAttr(namaLink) + '">🧾 Invoice</button>' +
              '<button type="button" class="btn-lunas"' + (showLunasButton ? '' : ' hidden') + '>Lunas</button>' +
              '<button type="button" class="btn-edit">Edit</button>' +
              '<button type="button" class="btn-delete">Hapus</button>' +
              '<button type="button" class="btn-save" hidden>Simpan</button>' +
              '<button type="button" class="btn-cancel" hidden>Batal</button>' +
            '</div>' +
            '<span class="last-update">' + (updateLabel ? 'Update: ' + updateLabel : '') + '</span>' +
          '</td>' +
        '</tr>' +
        '<tr class="vendor-detail-row">' +
          '<td colspan="10">' +
            '<div class="vendor-edit-panel">' +
              '<div class="edit-hint" hidden>Mode edit aktif. Klik Simpan untuk memperbarui baris vendor yang sudah ada, bukan membuat item baru.</div>' +
              '<div class="field-grid">' +
                '<div class="field"><label>Nama Vendor / Model</label><input type="text" class="f-vendor" value="' + escapeAttr(it.namaVendor) + '"' + disabled + '></div>' +
                '<div class="field"><label>Tanggal Event</label><input type="text" class="f-tanggal" value="' + escapeAttr(it.tanggalEvent) + '"' + disabled + '></div>' +
                '<div class="field ' + dpDateFieldClass + '"><label>Tanggal DP</label><input type="text" class="f-tanggal-dp" value="' + escapeAttr(it.tanggalDp) + '" placeholder="tanggal uang DP dibayar"' + disabled + '></div>' +
                '<div class="field"><label>Tanggal Pelunasan</label><input type="text" class="f-tanggal-pelunasan" value="' + escapeAttr(it.tanggalPelunasan) + '" placeholder="isi tanggal untuk menjadikan status LUNAS"' + disabled + '></div>' +
                '<div class="field"><label>DP Dibayar (Rp)</label><div class="money-control"><span class="money-prefix">Rp</span><input type="number" class="f-dp money" value="' + num(it.dpDibayar) + '"' + disabled + '></div></div>' +
                '<div class="field"><label>Total Rate (Rp)</label><div class="money-control"><span class="money-prefix">Rp</span><input type="number" class="f-rate money" value="' + num(it.totalRate) + '"' + disabled + '></div></div>' +
                '<div class="field"><label>Total Uang Pelunasan (Rp)</label><div class="money-control"><span class="money-prefix">Rp</span><input type="number" class="f-total-pelunasan money" value="' + num(it.totalUangPelunasan) + '" placeholder="jumlah pelunasan yang dibayarkan"' + disabled + '></div></div>' +
                '<div class="field"><label>Metode Pembayaran</label><input type="text" class="f-payment-method" value="' + escapeAttr(it.paymentMethod || 'Transfer Bank BCA') + '" placeholder="cth: Transfer Bank BCA / Tunai"' + disabled + '></div>' +
                fullPaymentCardHtml +
                '<div class="field"><label>Bulan</label><input type="text" class="f-bulan" value="' + escapeAttr(it.bulan) + '"' + disabled + '></div>' +
                '<div class="field"><label>Tahun</label><input type="number" class="f-tahun" value="' + escapeAttr(it.tahun) + '"' + disabled + '></div>' +
                '<div class="field"><label>Kategori</label>' + categorySelectHtml(it.kategori, disabled) + '</div>' +
                '<div class="field"><label>Grup</label><input type="text" class="f-grup" value="' + escapeAttr(it.grup) + '"' + disabled + '></div>' +
                '<div class="field span2 desc-editor-field"><label>Deskripsi</label><textarea class="f-deskripsi" placeholder="Deskripsi transaksi"' + disabled + '>' + escapeHtml(it.deskripsi) + '</textarea></div>' +
                '<div class="field span2 title-editor-field"><label>Judul Kartu Vendor</label><input type="text" class="f-judul-kartu" value="' + escapeAttr(it.judulKartuVendor) + '" placeholder="judul yang tampil di tabel vendor"' + disabled + '></div>' +
                '<div class="field span2"><label>Catatan</label><textarea class="f-catatan" placeholder="cth: pelunasan H-3 sebelum acara"' + disabled + '>' + escapeHtml(it.catatan) + '</textarea></div>' +
                '<input type="hidden" class="f-link-transaksi" value="' + escapeAttr(it.linkTransaksi) + '">' +
                '<div class="field ' + dpLinkFieldClass + '"><label>Link DP</label><input type="url" class="f-link-dp" value="' + escapeAttr(it.linkDp) + '" placeholder="link bukti DP"' + disabled + '></div>' +
                '<div class="field ' + pelunasanLinkFieldClass + '"><label>Link Pelunasan</label><input type="url" class="f-link-pelunasan" value="' + escapeAttr(it.linkPelunasan) + '" placeholder="link bukti pelunasan"' + disabled + '></div>' +
                '<div class="field span4"><label>Ringkasan Pembayaran</label>' +
                  '<div class="payment-note">' + escapeHtml(note) + '</div>' +
                  '<div class="payment-history-wrap">' + paymentHistoryHtml(it) + '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</td>' +
        '</tr>' +
      '</tbody>';
    }

    function formatLastUpdate(value){
      if (!value) return '';
      var d = new Date(value);
      if (isNaN(d.getTime())) return escapeHtml(String(value));
      return d.toLocaleDateString('id-ID');
    }

    function setCardEditing(card, editing){
      card.classList.toggle('is-editing', editing);
      card.classList.toggle('is-readonly', !editing);
      card.querySelectorAll('input, textarea, select').forEach(function(el){ el.disabled = !editing; });
      card.querySelectorAll('.optional-link-field, .optional-date-field').forEach(function(field){
        if (editing) {
          field.style.display = '';
        } else {
          field.style.display = '';
          var input = field.querySelector('input');
          field.classList.toggle('is-empty', !normalizeText(input && input.value));
        }
      });
      var hint = card.querySelector('.edit-hint');
      var linkBtns = card.querySelectorAll('.btn-link-transaksi');
      var invoiceBtn = card.querySelector('.btn-invoice');
      var lunasBtn = card.querySelector('.btn-lunas');
      var editBtn = card.querySelector('.btn-edit');
      var deleteBtn = card.querySelector('.btn-delete');
      var saveBtn = card.querySelector('.btn-save');
      var cancelBtn = card.querySelector('.btn-cancel');
      if (hint) hint.hidden = !editing;
      linkBtns.forEach(function(btn){ btn.hidden = editing; });
      if (invoiceBtn) invoiceBtn.hidden = editing;
      if (lunasBtn) {
        var currentStatus = normalizeStatus(card.getAttribute('data-status') || '');
        lunasBtn.hidden = editing || currentStatus === 'LUNAS';
      }
      if (editBtn) editBtn.hidden = editing;
      if (deleteBtn) deleteBtn.hidden = editing;
      if (saveBtn) saveBtn.hidden = !editing;
      if (cancelBtn) cancelBtn.hidden = !editing;
    }

    function collectCardPayload(card){
      return {
        id: card.getAttribute('data-id'),
        bulan: card.querySelector('.f-bulan').value,
        tahun: card.querySelector('.f-tahun').value,
        kategori: card.querySelector('.f-kategori').value,
        grup: card.querySelector('.f-grup').value,
        deskripsi: card.querySelector('.f-deskripsi').value,
        judulKartuVendor: card.querySelector('.f-judul-kartu') ? card.querySelector('.f-judul-kartu').value : '',
        namaVendor: card.querySelector('.f-vendor').value,
        tanggalEvent: card.querySelector('.f-tanggal').value,
        tanggalDp: card.querySelector('.f-tanggal-dp') ? card.querySelector('.f-tanggal-dp').value : '',
        tanggalPelunasan: card.querySelector('.f-tanggal-pelunasan').value,
        totalUangPelunasan: num(card.querySelector('.f-total-pelunasan').value),
        dpDibayar: num(card.querySelector('.f-dp').value),
        totalRate: inferTotalRateFromPayments(
          card.querySelector('.f-rate').value,
          card.querySelector('.f-dp').value,
          card.querySelector('.f-total-pelunasan').value
        ),
        catatan: card.querySelector('.f-catatan').value,
        paymentMethod: card.querySelector('.f-payment-method') ? card.querySelector('.f-payment-method').value : 'Transfer Bank BCA',
        linkTransaksi: card.querySelector('.f-link-transaksi') ? card.querySelector('.f-link-transaksi').value : '',
        linkDp: card.querySelector('.f-link-dp') ? card.querySelector('.f-link-dp').value : '',
        linkPelunasan: card.querySelector('.f-link-pelunasan') ? card.querySelector('.f-link-pelunasan').value : '',
        diabaikan: false
      };
    }

    function attachCardHandlers(){
      document.querySelectorAll('.item-card').forEach(function(card){
        var id = card.getAttribute('data-id');
        var dpInput = card.querySelector('.f-dp');
        var rateInput = card.querySelector('.f-rate');
        var tanggalDpInput = card.querySelector('.f-tanggal-dp');
        var tanggalPelunasanInput = card.querySelector('.f-tanggal-pelunasan');
        var totalPelunasanInput = card.querySelector('.f-total-pelunasan');
        var sisaBox = card.querySelector('.f-sisa');
        var noteBox = card.querySelector('.payment-note');
        var historyBox = card.querySelector('.payment-history-wrap');
        var catatanBox = card.querySelector('.f-catatan');
        var statusPill = card.querySelector('.status-pill');
        var invoiceBtn = card.querySelector('.btn-invoice');
        var lunasBtn = card.querySelector('.btn-lunas');
        var editBtn = card.querySelector('.btn-edit');
        var deleteBtn = card.querySelector('.btn-delete');
        var saveBtn = card.querySelector('.btn-save');
        var cancelBtn = card.querySelector('.btn-cancel');

        function recomputeSisa(){
          var dp = num(dpInput.value);
          var rate = num(rateInput.value);
          var tanggalDp = tanggalDpInput ? normalizeText(tanggalDpInput.value) : '';
          var tanggalPelunasan = normalizeText(tanggalPelunasanInput.value);
          var totalPelunasan = num(totalPelunasanInput.value);
          var inferredRate = inferTotalRateFromPayments(rate, dp, totalPelunasan);
          if (inferredRate !== rate) {
            rate = inferredRate;
            rateInput.value = inferredRate;
          }
          var sisaSetelahDp = Math.max(rate - dp, 0);
          if (tanggalPelunasan && totalPelunasan <= 0 && sisaSetelahDp > 0) {
            totalPelunasan = sisaSetelahDp;
            totalPelunasanInput.value = sisaSetelahDp;
          }
          var sisaBerjalan = Math.max(sisaSetelahDp - totalPelunasan, 0);
          var status = rate <= 0 ? 'PERLU DIISI' : ((sisaSetelahDp <= 0 || sisaBerjalan <= 0) ? 'LUNAS' : 'BELUM LUNAS');
          var sisa = status === 'LUNAS' ? 0 : sisaBerjalan;
          var cls = statusClass(status);
          sisaBox.textContent = fmtRupiah(sisa);
          var owed = status !== 'LUNAS' && (rate <= 0 || sisa > 0);
          sisaBox.classList.toggle('is-owed', owed);
          sisaBox.classList.toggle('is-paid', !owed);

          card.classList.remove('status-belum', 'status-lunas', 'status-perlu', 'status-abai');
          card.classList.add('status-' + cls);
          statusPill.className = 'status-pill ' + cls;
          statusPill.textContent = statusLabel(status);
          card.setAttribute('data-status', status);
          if (noteBox) noteBox.textContent = paymentNote(status, tanggalPelunasan, totalPelunasan, sisa);
          if (lunasBtn) lunasBtn.hidden = status === 'LUNAS' || card.classList.contains('is-editing');
          if (historyBox) {
            historyBox.innerHTML = paymentHistoryHtml({
              tanggalDp: tanggalDp,
              dpDibayar: dp,
              totalRate: rate,
              tanggalPelunasan: tanggalPelunasan,
              totalUangPelunasan: totalPelunasan
            });
          }

          if (catatanBox && isAutoLunasNote(catatanBox.value)) catatanBox.value = '';
        }

        dpInput.addEventListener('input', recomputeSisa);
        rateInput.addEventListener('input', recomputeSisa);
        tanggalPelunasanInput.addEventListener('input', recomputeSisa);
        totalPelunasanInput.addEventListener('input', recomputeSisa);
        if (tanggalDpInput) tanggalDpInput.addEventListener('input', recomputeSisa);

        if (invoiceBtn) {
          invoiceBtn.addEventListener('click', function(){
            downloadInvoicePdf(id, invoiceBtn);
          });
        }

        if (lunasBtn) {
          lunasBtn.addEventListener('click', function(){
            openLunasModal(id);
          });
        }

        editBtn.addEventListener('click', function(){
          setCardEditing(card, true);
          var focusTarget = card.querySelector('.f-vendor') || card.querySelector('.f-tanggal');
          if (focusTarget) {
            setTimeout(function(){ focusTarget.focus(); focusTarget.select && focusTarget.select(); }, 60);
          }
          showToast('Mode edit aktif. Simpan akan update kartu ini, bukan membuat baru.', 'success');
        });

        deleteBtn.addEventListener('click', function(){
          deleteDashboardItem(id);
        });

        cancelBtn.addEventListener('click', function(){
          renderCards();
          showToast('Perubahan dibatalkan.', 'success');
        });

        saveBtn.addEventListener('click', function(){
          var payload = collectCardPayload(card);
          payload.mode = 'update-card';

          if (!normalizeText(payload.id)) {
            showToast('ID kartu kosong. Perubahan tidak disimpan agar tidak membuat item baru.', 'error');
            return;
          }

          var existsInDashboard = false;
          for (var x = 0; x < STATE.items.length; x++) {
            if (String(STATE.items[x].id) === String(payload.id)) {
              existsInDashboard = true;
              break;
            }
          }

          if (!existsInDashboard) {
            showToast('Item ini tidak ditemukan di data dashboard. Klik Refresh dulu sebelum menyimpan.', 'error');
            return;
          }

          saveBtn.disabled = true;
          saveBtn.textContent = 'Menyimpan…';

          google.script.run
            .withSuccessHandler(function(res){
              if (!res || !res.success) {
                showToast(res && res.error ? res.error : 'Gagal menyimpan. Tidak ada item baru yang dibuat.', 'error');
                saveBtn.disabled = false;
                saveBtn.textContent = 'Simpan';
                return;
              }

              if (res.createdNew === true || res.action === 'create') {
                showToast('Simpan kartu dibatalkan karena terdeteksi membuat item baru.', 'error');
                saveBtn.disabled = false;
                saveBtn.textContent = 'Simpan';
                return;
              }

              var idx = -1;
              for (var i = 0; i < STATE.items.length; i++) {
                if (String(STATE.items[i].id) === String(payload.id)) { idx = i; break; }
              }
              if (idx >= 0) {
                STATE.items[idx] = normalizeItem(res.item || Object.assign({}, STATE.items[idx], payload, {
                  sisa: res.sisa,
                  tanggalPelunasan: res.tanggalPelunasan || payload.tanggalPelunasan,
                  totalUangPelunasan: res.totalUangPelunasan || payload.totalUangPelunasan,
                  status: res.status,
                  catatan: res.catatan,
                  lastUpdate: res.lastUpdate
                }));
              }

              saveBtn.textContent = '✓ Terupdate';
              saveBtn.classList.add('saved');
              showToast('Kartu vendor diperbarui. Tidak membuat item baru.', 'success');
              setTimeout(function(){ renderAll(); }, 450);
            })
            .withFailureHandler(function(err){
              showToast('Gagal menyimpan update: ' + (err && err.message ? err.message : err), 'error');
              saveBtn.disabled = false;
              saveBtn.textContent = 'Simpan';
            })
            .saveItem(payload);
        });
      });
    }



    // ---------------- INVOICE PDF ENGINE (CLIENT-SIDE, TANPA DRIVE) ----------------
    // PDF dibuat langsung di browser agar tidak tergantung izin Google Docs/Drive,
    // kuota konversi, file sementara, atau ukuran respons Base64 google.script.run.

    function invoiceAscii(value){
      var text = normalizeText(value);
      try { text = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, ''); } catch (err) {}
      return text
        .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
        .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
        .replace(/[\u2013\u2014]/g, '-')
        .replace(/\u2026/g, '...')
        .replace(/\u00A0/g, ' ')
        .replace(/[^\x20-\x7E]/g, '?');
    }

    function invoicePdfEscape(value){
      return invoiceAscii(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    }

    function invoicePdfNumber(value){
      var n = Number(value);
      if (!isFinite(n)) n = 0;
      return (Math.round(n * 100) / 100).toString();
    }

    function invoicePdfTextWidth(value, fontSize, bold){
      var text = invoiceAscii(value);
      var factor = bold ? 0.56 : 0.51;
      var width = 0;
      for (var i = 0; i < text.length; i++) {
        var ch = text.charAt(i);
        if (ch === ' ') width += fontSize * 0.25;
        else if (/[MW@#%&]/.test(ch)) width += fontSize * 0.78;
        else if (/[ilI1.,'`]/.test(ch)) width += fontSize * 0.28;
        else width += fontSize * factor;
      }
      return width;
    }

    function invoiceWrapText(value, maxWidth, fontSize, bold, maxLines){
      var text = invoiceAscii(value) || '-';
      var paragraphs = text.split(/\r?\n/);
      var lines = [];

      paragraphs.forEach(function(paragraph){
        var words = normalizeText(paragraph).split(' ');
        var current = '';
        words.forEach(function(word){
          if (!word) return;
          var candidate = current ? current + ' ' + word : word;
          if (invoicePdfTextWidth(candidate, fontSize, bold) <= maxWidth) {
            current = candidate;
            return;
          }

          if (current) lines.push(current);
          current = '';

          if (invoicePdfTextWidth(word, fontSize, bold) <= maxWidth) {
            current = word;
            return;
          }

          var part = '';
          for (var i = 0; i < word.length; i++) {
            var nextPart = part + word.charAt(i);
            if (invoicePdfTextWidth(nextPart, fontSize, bold) > maxWidth && part) {
              lines.push(part);
              part = word.charAt(i);
            } else {
              part = nextPart;
            }
          }
          current = part;
        });
        if (current) lines.push(current);
        if (!words.length) lines.push('');
      });

      maxLines = Math.max(parseInt(maxLines, 10) || lines.length, 1);
      if (lines.length > maxLines) {
        lines = lines.slice(0, maxLines);
        var last = lines[maxLines - 1];
        while (last && invoicePdfTextWidth(last + '...', fontSize, bold) > maxWidth) {
          last = last.substring(0, last.length - 1);
        }
        lines[maxLines - 1] = (last || '') + '...';
      }
      return lines.length ? lines : ['-'];
    }

    function invoiceIsSystemNote(value){
      var raw = normalizeText(value);
      if (!raw) return true;
      if (isAutoLunasNote(raw)) return true;
      var upper = raw.toUpperCase();
      if (/^DIBUAT MANUAL DARI DASHBOARD PADA\b/.test(upper)) return true;
      if (/^MODE MANUAL AKTIF\b/.test(upper)) return true;
      return false;
    }

    function invoiceFormatManualNote(value){
      if (invoiceIsSystemNote(value)) return '';
      var text = String(value === null || value === undefined ? '' : value)
        .replace(/\r?\n+/g, '. ')
        .replace(/\s*[;|]+\s*/g, '. ')
        .replace(/^\s*(catatan|note)\s*[:\-.]?\s*/i, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (!text) return '';
      text = text
        .replace(/\s+([,.;:!?])/g, '$1')
        .replace(/([,.;:!?])(?=\S)/g, '$1 ')
        .replace(/\bDP\b/gi, 'DP')
        .replace(/\bH\s*-\s*(\d+)\b/gi, 'H-$1')
        .replace(/\bRp\s*/gi, 'Rp')
        .replace(/\bfull\s+payment\b/gi, 'Full Payment');
      text = text.charAt(0).toUpperCase() + text.slice(1);
      text = text.replace(/(^|[.!?]\s+)([a-z])/g, function(match, prefix, letter){
        return prefix + letter.toUpperCase();
      });
      if (!/[.!?]$/.test(text)) text += '.';
      return text;
    }

    function invoiceRgb(hex){
      var clean = String(hex || '#000000').replace('#', '');
      if (clean.length === 3) clean = clean.replace(/(.)/g, '$1$1');
      var r = parseInt(clean.substring(0, 2), 16) || 0;
      var g = parseInt(clean.substring(2, 4), 16) || 0;
      var b = parseInt(clean.substring(4, 6), 16) || 0;
      return [r / 255, g / 255, b / 255].map(function(v){ return invoicePdfNumber(v); }).join(' ');
    }

    function invoiceDisplayDate(value){
      var raw = normalizeText(value);
      if (!raw) return '';

      var months = {
        'JAN':'January', 'JANUARY':'January', 'JANUARI':'January',
        'FEB':'February', 'FEBRUARY':'February', 'FEBRUARI':'February',
        'MAR':'March', 'MARCH':'March', 'MARET':'March',
        'APR':'April', 'APRIL':'April',
        'MAY':'May', 'MEI':'May',
        'JUN':'June', 'JUNE':'June', 'JUNI':'June',
        'JUL':'July', 'JULY':'July', 'JULI':'July',
        'AUG':'August', 'AGU':'August', 'AGT':'August', 'AUGUST':'August', 'AGUSTUS':'August',
        'SEP':'September', 'SEPT':'September', 'SEPTEMBER':'September',
        'OCT':'October', 'OKT':'October', 'OCTOBER':'October', 'OKTOBER':'October',
        'NOV':'November', 'NOVEMBER':'November',
        'DEC':'December', 'DES':'December', 'DECEMBER':'December', 'DESEMBER':'December'
      };

      var numeric = raw.match(/^(\d{1,2})\s*[\/-]\s*(\d{1,2})\s*[\/-]\s*(\d{2,4})$/);
      if (numeric) {
        var monthIndex = parseInt(numeric[2], 10) - 1;
        var monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
        var year = numeric[3].length === 2 ? '20' + numeric[3] : numeric[3];
        if (monthIndex >= 0 && monthIndex < 12) return parseInt(numeric[1], 10) + ' ' + monthNames[monthIndex] + ' ' + year;
      }

      var named = raw.match(/^(\d{1,2})\s+([A-Za-zÀ-ÿ.]+)\s+(\d{2,4})$/);
      if (named) {
        var key = named[2].replace(/\./g, '').toUpperCase();
        var displayMonth = months[key];
        var displayYear = named[3].length === 2 ? '20' + named[3] : named[3];
        if (displayMonth) return parseInt(named[1], 10) + ' ' + displayMonth + ' ' + displayYear;
      }

      var fallbackMonths = {
        'JANUARI':'January', 'FEBRUARI':'February', 'MARET':'March', 'APRIL':'April',
        'MEI':'May', 'JUNI':'June', 'JULI':'July', 'AGUSTUS':'August',
        'SEPTEMBER':'September', 'OKTOBER':'October', 'NOVEMBER':'November', 'DESEMBER':'December'
      };
      return raw.replace(/\b(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\b/gi, function(month){
        return fallbackMonths[month.toUpperCase()] || month;
      });
    }


    function invoiceItemTitleCase(value){
      var raw = normalizeText(value);
      if (!raw) return '';
      var upperWords = {
        'VIP':true, 'MUA':true, 'DP':true, 'MC':true, 'WO':true, 'SPG':true,
        'HD':true, 'PIC':true, 'H-1':true, 'H+1':true
      };
      return raw.split(/(\s+)/).map(function(token){
        if (/^\s+$/.test(token)) return token;
        var core = token.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '').toUpperCase();
        if (upperWords[core]) return token.toUpperCase();
        return token.toLowerCase().replace(/(^|[-\/])([a-z])/g, function(match, prefix, letter){
          return prefix + letter.toUpperCase();
        });
      }).join('');
    }

    function invoiceSplitItemActivities(text){
      var clean = normalizeText(text).replace(/^[:\-\s]+/, '').replace(/[:\s]+$/, '');
      if (!clean) return [];
      var parts;
      if (/(^|\s)-\s+/.test(clean)) {
        parts = clean.split(/(?:^|\s)-\s+/);
      } else {
        parts = [clean];
      }
      var out = [];
      parts.forEach(function(part){
        part = normalizeText(part).replace(/^[:\-\s]+/, '').replace(/[:\s]+$/, '');
        if (part) out.push('- ' + invoiceItemTitleCase(part));
      });
      return out;
    }

    function invoiceItemDateSortValue(day, month, year){
      var map = {
        'JAN':0, 'JANUARY':0, 'JANUARI':0,
        'FEB':1, 'FEBRUARY':1, 'FEBRUARI':1,
        'MAR':2, 'MARCH':2, 'MARET':2,
        'APR':3, 'APRIL':3,
        'MAY':4, 'MEI':4,
        'JUN':5, 'JUNE':5, 'JUNI':5,
        'JUL':6, 'JULY':6, 'JULI':6,
        'AUG':7, 'AGU':7, 'AGT':7, 'AUGUST':7, 'AGUSTUS':7,
        'SEP':8, 'SEPT':8, 'SEPTEMBER':8,
        'OCT':9, 'OKT':9, 'OCTOBER':9, 'OKTOBER':9,
        'NOV':10, 'NOVEMBER':10,
        'DEC':11, 'DES':11, 'DECEMBER':11, 'DESEMBER':11
      };
      var y = parseInt(year, 10);
      if (y < 100) y += 2000;
      var m = map[String(month || '').replace(/\./g, '').toUpperCase()];
      var d = parseInt(day, 10);
      if (isNaN(y) || m === undefined || isNaN(d)) return Number.MAX_SAFE_INTEGER;
      return new Date(y, m, d).getTime();
    }

    function invoiceBuildStructuredItemBlocks(value){
      var raw = normalizeText(value);
      if (!raw) return [{ kind:'normal', text:'-' }];

      var monthPattern = 'JANUARI|JAN|FEBRUARI|FEB|MARET|MAR|APRIL|APR|MEI|JUNI|JUN|JULI|JUL|AGUSTUS|AGU|AGT|SEPTEMBER|SEPT|SEP|OKTOBER|OKT|NOVEMBER|NOV|DESEMBER|DES';
      var dateRegex = new RegExp('(\\d{1,2})\\s+(' + monthPattern + ')\\s+(\\d{2,4})\\s*:?', 'ig');
      var matches = [];
      var match;
      while ((match = dateRegex.exec(raw)) !== null) {
        matches.push({
          index: match.index,
          end: dateRegex.lastIndex,
          day: match[1],
          month: match[2],
          year: match[3]
        });
      }

      if (!matches.length) return [{ kind:'normal', text:raw }];

      var blocks = [];
      var prefix = normalizeText(raw.substring(0, matches[0].index))
        .replace(/\bDARI\s+TANGGAL\b\s*:?\s*$/i, '')
        .replace(/[:\-\s]+$/g, '');
      if (prefix) blocks.push({ kind:'title', text:invoiceItemTitleCase(prefix) });

      var groups = matches.map(function(info, idx){
        var nextIndex = idx + 1 < matches.length ? matches[idx + 1].index : raw.length;
        return {
          originalIndex: idx,
          sortValue: invoiceItemDateSortValue(info.day, info.month, info.year),
          dateText: invoiceDisplayDate(info.day + ' ' + info.month + ' ' + info.year),
          activities: invoiceSplitItemActivities(raw.substring(info.end, nextIndex))
        };
      }).sort(function(a, b){
        if (a.sortValue !== b.sortValue) return a.sortValue - b.sortValue;
        return a.originalIndex - b.originalIndex;
      });

      groups.forEach(function(group){
        blocks.push({ kind:'date', text:group.dateText });
        if (group.activities.length) {
          group.activities.forEach(function(activity){
            blocks.push({ kind:'bullet', text:activity });
          });
        }
      });

      return blocks.length ? blocks : [{ kind:'normal', text:raw }];
    }

    function invoicePad10(value){
          var s = String(value);
          while (s.length < 10) s = '0' + s;
          return s;
        }

        function invoiceBuildItemRenderLines(value, maxWidth) {
      var blocks = invoiceBuildStructuredItemBlocks(value);
      var lines = [];

      function styleFor(kind) {
        if (kind === 'title') return { indent:0, fontSize:9.5, lineHeight:12, bold:true, color:'#241C1F' };
        if (kind === 'date') return { indent:0, fontSize:9.1, lineHeight:11.7, bold:true, color:'#A56E32' };
        if (kind === 'bullet') return { indent:12, fontSize:8.8, lineHeight:10.8, bold:false, color:'#342A2D' };
        return { indent:0, fontSize:9.2, lineHeight:11.5, bold:false, color:'#342A2D' };
      }

      blocks.forEach(function(block) {
        var style = styleFor(block.kind);
        // Tidak memakai batas baris. Seluruh deskripsi harus masuk ke PDF dan
        // akan dipindahkan otomatis ke halaman berikutnya bila ruang habis.
        var wrapped = invoiceWrapText(block.text, maxWidth - style.indent, style.fontSize, style.bold, 10000);
        wrapped.forEach(function(line) {
          lines.push({
            text: line,
            indent: style.indent,
            fontSize: style.fontSize,
            lineHeight: style.lineHeight,
            bold: style.bold,
            color: style.color
          });
        });
      });

      return lines.length ? lines : [{ text:'-', indent:0, fontSize:9.2, lineHeight:11.5, bold:false, color:'#342A2D' }];
    }

    function invoiceItemRenderHeight(lines) {
      var h = 0;
      for (var i = 0; i < lines.length; i++) h += lines[i].lineHeight;
      return h;
    }

    function invoiceTodayKey(){
          var now = new Date();
          function pad2(value){ return value < 10 ? '0' + value : String(value); }
          return String(now.getFullYear()) + pad2(now.getMonth() + 1) + pad2(now.getDate());
        }

    function invoiceDateKey(value, fallbackYear) {
      var raw = normalizeText(value);
      if (!raw) return '';

      var monthMap = {
        'JAN':1, 'JANUARY':1, 'JANUARI':1,
        'FEB':2, 'FEBRUARY':2, 'FEBRUARI':2,
        'MAR':3, 'MARCH':3, 'MARET':3,
        'APR':4, 'APRIL':4,
        'MAY':5, 'MEI':5,
        'JUN':6, 'JUNE':6, 'JUNI':6,
        'JUL':7, 'JULY':7, 'JULI':7,
        'AUG':8, 'AGU':8, 'AGT':8, 'AUGUST':8, 'AGUSTUS':8,
        'SEP':9, 'SEPT':9, 'SEPTEMBER':9,
        'OCT':10, 'OKT':10, 'OCTOBER':10, 'OKTOBER':10,
        'NOV':11, 'NOVEMBER':11,
        'DEC':12, 'DES':12, 'DECEMBER':12, 'DESEMBER':12
      };

      function pad2(value) {
        var n = parseInt(value, 10);
        return n < 10 ? '0' + n : String(n);
      }

      function fullYear(value) {
        var y = parseInt(value, 10);
        if (isNaN(y)) y = parseInt(fallbackYear, 10);
        if (isNaN(y)) y = parseInt(invoiceTodayKey().substring(0, 4), 10);
        return y < 100 ? 2000 + y : y;
      }

      var m = raw.match(/^(\d{4})\s*[-\/.]\s*(\d{1,2})\s*[-\/.]\s*(\d{1,2})$/);
      if (m) return String(fullYear(m[1])) + pad2(m[2]) + pad2(m[3]);

      m = raw.match(/^(\d{1,2})\s*[-\/.]\s*(\d{1,2})(?:\s*[-\/.]\s*(\d{2,4}))?$/);
      if (m) return String(fullYear(m[3])) + pad2(m[2]) + pad2(m[1]);

      m = raw.match(/^(\d{1,2})\s+([A-Za-zÀ-ÿ.]+)(?:\s+(\d{2,4}))?$/);
      if (m) {
        var key = m[2].replace(/\./g, '').toUpperCase();
        if (monthMap[key]) return String(fullYear(m[3])) + pad2(monthMap[key]) + pad2(m[1]);
      }
      return '';
    }

    function invoiceStableToken(value) {
      var text = String(value || 'DEAN-MANAGEMENT');
      var hash = 2166136261;
      for (var i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
      }
      var token = (hash >>> 0).toString(16).toUpperCase();
      while (token.length < 8) token = '0' + token;
      return token.substring(token.length - 6);
    }

    function invoiceNumber(item) {
      item = item || {};
      var rawId = normalizeText(item.id).toUpperCase();
      var fallbackYear = item.tahun || '';
      var dateKey = invoiceDateKey(item.tanggalPelunasan, fallbackYear);

      if (!dateKey) {
        var idDate = rawId.match(/(20\d{2})[-_]?([01]\d)[-_]?([0-3]\d)/);
        if (idDate) dateKey = idDate[1] + idDate[2] + idDate[3];
      }
      if (!dateKey) dateKey = invoiceDateKey(item.tanggalTransaksi, fallbackYear);
      if (!dateKey) dateKey = invoiceDateKey(item.tanggalEvent, fallbackYear);
      if (!dateKey) dateKey = invoiceTodayKey();

      var suffixMatch = rawId.match(/([A-Z0-9]{4,10})$/);
      var suffix = suffixMatch ? suffixMatch[1] : '';
      if (!suffix || suffix === 'MANUAL') {
        suffix = invoiceStableToken([
          rawId,
          item.namaVendor,
          item.tanggalPelunasan,
          item.tanggalEvent,
          item.totalRate
        ].join('|'));
      }
      if (suffix.length > 8) suffix = suffix.substring(suffix.length - 8);

      return 'DM/INV/' + dateKey.substring(0, 4) + '/' + dateKey.substring(4, 6) + '/' + suffix;
    }

    function createInvoicePdfBlob(item, fileName) {
      item = item || {};

      var vendor = normalizeText(item.namaVendor) || 'Vendor';
      var description = String(item.deskripsi === null || item.deskripsi === undefined ? '' : item.deskripsi).trim();
      if (!description) description = normalizeText(item.kategori) || 'Jasa Vendor';

      var subtotal = Math.max(num(item.totalRate), 0);
      var dp = Math.max(num(item.dpDibayar), 0);
      var settlementDateRaw = invoiceDisplayDate(item.tanggalPelunasan);
      var hasSettlementDate = !!settlementDateRaw;
      var paymentAmount = Math.max(num(item.totalUangPelunasan), 0);
      if (paymentAmount <= 0 && hasSettlementDate) paymentAmount = Math.max(subtotal - dp, 0);

      var totalPaid = Math.max(dp + paymentAmount, 0);
      var amountDue = Math.max(subtotal - totalPaid, 0);
      var isFullySettled = subtotal > 0 && amountDue <= 0.5 && totalPaid + 0.5 >= subtotal;
      var hasDownPayment = dp > 0.5;
      var hasFinalPayment = paymentAmount > 0.5;
      var isDpAndSettlement = isFullySettled && hasDownPayment && hasFinalPayment;
      var settlementStatusTitle = isDpAndSettlement ? 'LUNAS' : 'FULL PAYMENT';
      var settlementStatusText = isDpAndSettlement
        ? 'Down payment and final settlement have been completed. No outstanding balance remains.'
        : 'Payment was completed in one full transaction. No outstanding balance remains.';
      var paymentMethod = normalizeText(item.paymentMethod) || 'Transfer Bank BCA';
      var paymentDate = settlementDateRaw || '-';
      var dpDate = invoiceDisplayDate(item.tanggalDp) || '-';
      var downPaymentLabel = 'DOWN PAYMENT PAID' + (hasDownPayment && dpDate !== '-' ? ' - ' + dpDate : '');
      var finalPaymentLabel = 'FINAL PAYMENT' + (paymentDate !== '-' ? ' - ' + paymentDate : '');
      var activityDate = invoiceDisplayDate(item.tanggalEvent) || '-';
      var invoiceNo = invoiceNumber(item);
      var customNote = invoiceFormatManualNote(item.catatan);

      var pageWidth = 595.28;
      var pageHeight = 841.89;
      var pages = [];
      var commands = null;

      function newCommandPage() {
        commands = [];
        pages.push(commands);
        return commands;
      }

      function fillRect(x, top, width, height, color) {
        commands.push('q ' + invoiceRgb(color) + ' rg ' +
          invoicePdfNumber(x) + ' ' + invoicePdfNumber(pageHeight - top - height) + ' ' +
          invoicePdfNumber(width) + ' ' + invoicePdfNumber(height) + ' re f Q');
      }

      function strokeRect(x, top, width, height, color, lineWidth) {
        commands.push('q ' + invoiceRgb(color) + ' RG ' + invoicePdfNumber(lineWidth || 1) + ' w ' +
          invoicePdfNumber(x) + ' ' + invoicePdfNumber(pageHeight - top - height) + ' ' +
          invoicePdfNumber(width) + ' ' + invoicePdfNumber(height) + ' re S Q');
      }

      function drawLine(x1, top1, x2, top2, color, lineWidth) {
        commands.push('q ' + invoiceRgb(color) + ' RG ' + invoicePdfNumber(lineWidth || 1) + ' w ' +
          invoicePdfNumber(x1) + ' ' + invoicePdfNumber(pageHeight - top1) + ' m ' +
          invoicePdfNumber(x2) + ' ' + invoicePdfNumber(pageHeight - top2) + ' l S Q');
      }

      function drawText(value, x, top, fontSize, options) {
        options = options || {};
        var text = invoiceAscii(value);
        var bold = options.bold === true;
        var fontName = options.fontName || (bold ? 'F2' : 'F1');
        var finalX = x;
        var width = invoicePdfTextWidth(text, fontSize, bold);
        if (options.align === 'right') finalX = x - width;
        else if (options.align === 'center') finalX = x - width / 2;
        commands.push('BT /' + fontName + ' ' + invoicePdfNumber(fontSize) + ' Tf ' +
          invoiceRgb(options.color || '#241C1F') + ' rg ' +
          invoicePdfNumber(finalX) + ' ' + invoicePdfNumber(pageHeight - top - fontSize) +
          ' Td (' + invoicePdfEscape(text) + ') Tj ET');
      }

      function drawWrapped(value, x, top, maxWidth, fontSize, lineHeight, options) {
        options = options || {};
        var lines = invoiceWrapText(value, maxWidth, fontSize, options.bold === true, options.maxLines || 10000);
        for (var i = 0; i < lines.length; i++) {
          drawText(lines[i], x, top + (i * lineHeight), fontSize, options);
        }
        return lines.length;
      }

      function drawDocumentHeader(isFirstPage, sectionLabel) {
        newCommandPage();
        fillRect(0, 0, pageWidth, pageHeight, '#FFFFFF');
        fillRect(0, 0, pageWidth, 14, '#241C1F');

        drawText('Dean', 50, 36, 28, { fontName:'F3', bold:true, color:'#A56E32' });
        drawText('M A N A G E M E N T', 52, 72, 6.7, { bold:true, color:'#241C1F' });
        drawLine(52, 89, 188, 89, '#A56E32', 0.9);

        drawText('INVOICE', pageWidth - 50, 39, 18.5, {
          bold:true, color:'#A56E32', align:'right'
        });
        drawText(invoiceNo, pageWidth - 50, 70, 8.8, {
          bold:true, color:'#241C1F', align:'right'
        });
        drawLine(50, 105, pageWidth - 50, 105, '#D8C7BC', 1);

        if (isFirstPage) {
          // Settlement Date dihapus dari bagian identitas invoice.
          // Tanggal pelunasan tetap ditampilkan pada baris FINAL PAYMENT.
          drawText('ACTIVITY DATE', 50, 126, 8.2, { bold:true, color:'#7A6B70' });
          drawText(activityDate, 178, 124, 10.2, { color:'#241C1F' });

          drawText('RECIPIENT', 50, 153, 8.2, { bold:true, color:'#7A6B70' });
          drawWrapped(vendor, 178, 151, 350, 10.8, 13.5, {
            bold:true, color:'#241C1F', maxLines:3
          });

          drawText('ISSUED BY', 50, 191, 8.2, { bold:true, color:'#7A6B70' });
          drawText('Dean Management', 178, 189, 10.2, { color:'#241C1F' });
          return 221;
        }

        if (sectionLabel) {
          drawText(sectionLabel, 50, 119, 8.2, { bold:true, color:'#7A6B70' });
          return 141;
        }
        return 123;
      }

      function takeLineChunk(source, startIndex, maxHeight) {
        var out = [];
        var height = 0;
        var index = startIndex;
        while (index < source.length) {
          var nextHeight = source[index].lineHeight;
          if (out.length && height + nextHeight > maxHeight) break;
          out.push(source[index]);
          height += nextHeight;
          index++;
        }
        if (!out.length && index < source.length) {
          out.push(source[index]);
          height += source[index].lineHeight;
          index++;
        }
        return { lines:out, nextIndex:index, height:height };
      }

      function drawDescriptionTable(tableTop, lines, showAmount, continued) {
        var lineHeightTotal = invoiceItemRenderHeight(lines);
        var bodyHeight = Math.max(64, 22 + lineHeightTotal);
        var tableWidth = pageWidth - 100;
        var amountDividerX = pageWidth - 185;

        fillRect(50, tableTop, tableWidth, 30, '#241C1F');
        drawText(continued ? 'DESCRIPTION (CONTINUED)' : 'DESCRIPTION', 64, tableTop + 9, 9, {
          bold:true, color:'#FFFFFF'
        });
        drawText('AMOUNT', pageWidth - 64, tableTop + 9, 9, {
          bold:true, color:'#FFFFFF', align:'right'
        });

        fillRect(50, tableTop + 30, tableWidth, bodyHeight, '#FBF7F4');
        strokeRect(50, tableTop, tableWidth, 30 + bodyHeight, '#D8C7BC', 0.8);
        drawLine(amountDividerX, tableTop, amountDividerX, tableTop + 30 + bodyHeight, '#D8C7BC', 0.8);

        var itemTextTop = tableTop + 43;
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i];
          drawText(line.text, 64 + line.indent, itemTextTop, line.fontSize, {
            bold:line.bold, color:line.color
          });
          itemTextTop += line.lineHeight;
        }

        var amountTop = tableTop + 30 + bodyHeight - 22;
        if (showAmount) {
          drawText(fmtRupiah(subtotal), pageWidth - 64, amountTop, 10.5, {
            bold:true, color:'#342A2D', align:'right'
          });
        } else {
          drawText('Continued', pageWidth - 64, amountTop, 7.5, {
            color:'#9A858C', align:'right'
          });
        }
        return tableTop + 30 + bodyHeight;
      }

      function drawPaymentSummary(top) {
        drawText('PAYMENT SUMMARY', 50, top, 8.4, { bold:true, color:'#7A6B70' });
        var boxTop = top + 17;
        var boxHeight = isFullySettled ? 189 : 145;
        fillRect(50, boxTop, pageWidth - 100, boxHeight, '#FBF7F4');
        strokeRect(50, boxTop, pageWidth - 100, boxHeight, '#D8C7BC', 0.8);

        var rows = [
          { label:'TOTAL AMOUNT', value:fmtRupiah(subtotal), strong:false },
          { label:downPaymentLabel, value:fmtRupiah(dp), strong:false },
          { label:finalPaymentLabel, value:fmtRupiah(paymentAmount), strong:true },
          { label:'TOTAL PAID', value:fmtRupiah(totalPaid), strong:true },
          { label:'BALANCE DUE', value:fmtRupiah(amountDue), strong:true }
        ];

        for (var i = 0; i < rows.length; i++) {
          var rowTop = boxTop + 13 + (i * 22);
          drawText(rows[i].label, 66, rowTop, 8.5, {
            bold:rows[i].strong, color:rows[i].strong ? '#241C1F' : '#7A6B70'
          });
          drawText(rows[i].value, pageWidth - 66, rowTop, rows[i].strong ? 10.2 : 9.3, {
            bold:rows[i].strong,
            color:rows[i].label === 'BALANCE DUE' && amountDue > 0 ? '#A5433C' : '#342A2D',
            align:'right'
          });
          if (i < rows.length - 1) {
            drawLine(66, rowTop + 17, pageWidth - 66, rowTop + 17, '#E9DED7', 0.5);
          }
        }

        var methodTop = boxTop + 122;
        drawText('PAYMENT METHOD', 66, methodTop, 8.2, { bold:true, color:'#7A6B70' });
        drawText(paymentMethod, pageWidth - 66, methodTop, 9.1, {
          color:'#342A2D', align:'right'
        });

        if (isFullySettled) {
          var statusTop = boxTop + 145;
          fillRect(66, statusTop, pageWidth - 132, 32, '#EAF4EC');
          strokeRect(66, statusTop, pageWidth - 132, 32, '#8DB89A', 0.75);
          drawText(settlementStatusTitle, 78, statusTop + 6, 9.4, { bold:true, color:'#3E7650' });
          drawText(settlementStatusText, 78, statusTop + 19, 7.3, { color:'#52685A' });
        }
        return boxTop + boxHeight;
      }

      function drawNoteBox(top, noteLines, continued) {
        drawText(continued ? 'NOTES (CONTINUED)' : 'NOTES', 50, top, 8.2, {
          bold:true, color:'#7A6B70'
        });
        var boxTop = top + 16;
        var boxHeight = Math.max(34, 20 + (noteLines.length * 10));
        fillRect(50, boxTop, pageWidth - 100, boxHeight, '#FBF7F4');
        strokeRect(50, boxTop, pageWidth - 100, boxHeight, '#D8C7BC', 0.65);
        for (var i = 0; i < noteLines.length; i++) {
          drawText(noteLines[i], 62, boxTop + 9 + (i * 10), 7.5, { color:'#342A2D' });
        }
        return boxTop + boxHeight;
      }

      var itemRenderLines = invoiceBuildItemRenderLines(description, 325);
      var lineIndex = 0;
      var firstPage = true;
      var lastDescriptionBottom = 0;

      while (lineIndex < itemRenderLines.length) {
        var tableTop = drawDocumentHeader(firstPage, firstPage ? '' : 'DESCRIPTION CONTINUED');
        var maxLineHeight = 710 - (tableTop + 52);
        var chunk = takeLineChunk(itemRenderLines, lineIndex, maxLineHeight);
        var isLastDescriptionPage = chunk.nextIndex >= itemRenderLines.length;
        lastDescriptionBottom = drawDescriptionTable(
          tableTop,
          chunk.lines,
          isLastDescriptionPage,
          !firstPage
        );
        lineIndex = chunk.nextIndex;
        firstPage = false;
      }

      var summaryTop = lastDescriptionBottom + 24;
      var summaryRequiredHeight = isFullySettled ? 223 : 179;
      if (summaryTop + summaryRequiredHeight > 748) {
        summaryTop = drawDocumentHeader(false, '');
      }
      var summaryBottom = drawPaymentSummary(summaryTop);

      if (customNote) {
        var noteLines = invoiceWrapText(customNote, pageWidth - 124, 7.5, false, 10000);
        var noteIndex = 0;
        var noteTop = summaryBottom + 20;
        var noteContinued = false;

        while (noteIndex < noteLines.length) {
          if (noteTop + 52 > 744) {
            noteTop = drawDocumentHeader(false, '');
          }
          var availableLines = Math.max(Math.floor((724 - (noteTop + 36)) / 10), 1);
          var noteChunk = noteLines.slice(noteIndex, noteIndex + availableLines);
          drawNoteBox(noteTop, noteChunk, noteContinued);
          noteIndex += noteChunk.length;
          noteContinued = true;
          if (noteIndex < noteLines.length) noteTop = 9999;
        }
      }

      // Footer dan nomor halaman ditambahkan setelah jumlah halaman final diketahui.
      var totalPages = pages.length;
      for (var p = 0; p < totalPages; p++) {
        commands = pages[p];
        drawLine(50, 770, pageWidth - 50, 770, '#D8C7BC', 0.8);
        drawText('This document was electronically generated by Dean Management.', 50, 786, 7.4, {
          color:'#7A6B70'
        });
        drawText('Page ' + (p + 1) + ' of ' + totalPages, pageWidth - 50, 786, 7.4, {
          color:'#7A6B70', align:'right'
        });
        drawText('Dean', 50, 804, 10.5, { fontName:'F3', bold:true, color:'#A56E32' });
        drawText('M A N A G E M E N T', 88, 809, 4.8, { bold:true, color:'#7A6B70' });
      }

      var pageCount = pages.length;
      var firstPageObj = 3;
      var fontRegularObj = firstPageObj + pageCount;
      var fontBoldObj = fontRegularObj + 1;
      var fontBrandObj = fontBoldObj + 1;
      var firstContentObj = fontBrandObj + 1;
      var maxObj = firstContentObj + pageCount - 1;
      var objects = [];
      var kids = [];

      for (var pi = 0; pi < pageCount; pi++) {
        kids.push((firstPageObj + pi) + ' 0 R');
      }

      objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
      objects[2] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + pageCount + ' >>';

      for (var pageIndex = 0; pageIndex < pageCount; pageIndex++) {
        var pageObj = firstPageObj + pageIndex;
        var contentObj = firstContentObj + pageIndex;
        objects[pageObj] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' +
          invoicePdfNumber(pageWidth) + ' ' + invoicePdfNumber(pageHeight) + '] ' +
          '/Resources << /Font << /F1 ' + fontRegularObj + ' 0 R /F2 ' + fontBoldObj +
          ' 0 R /F3 ' + fontBrandObj + ' 0 R >> >> /Contents ' + contentObj + ' 0 R >>';
      }

      objects[fontRegularObj] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
      objects[fontBoldObj] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
      objects[fontBrandObj] = '<< /Type /Font /Subtype /Type1 /BaseFont /Times-BoldItalic /Encoding /WinAnsiEncoding >>';

      for (var contentIndex = 0; contentIndex < pageCount; contentIndex++) {
        var stream = pages[contentIndex].join('\n');
        objects[firstContentObj + contentIndex] = '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream';
      }

      var pdf = '%PDF-1.4\n%DeanManagement\n';
      var offsets = [0];
      for (var objNum = 1; objNum <= maxObj; objNum++) {
        offsets[objNum] = pdf.length;
        pdf += objNum + ' 0 obj\n' + objects[objNum] + '\nendobj\n';
      }

      var xrefOffset = pdf.length;
      pdf += 'xref\n0 ' + (maxObj + 1) + '\n0000000000 65535 f \n';
      for (var off = 1; off <= maxObj; off++) {
        pdf += invoicePad10(offsets[off]) + ' 00000 n \n';
      }
      pdf += 'trailer\n<< /Size ' + (maxObj + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefOffset + '\n%%EOF';

      var bytes = new Uint8Array(pdf.length);
      for (var bi = 0; bi < pdf.length; bi++) bytes[bi] = pdf.charCodeAt(bi) & 255;
      return new Blob([bytes], { type:'application/pdf' });
    }

    function safeInvoiceFileName(value){
      var clean = invoiceAscii(value || 'Vendor')
        .replace(/[\\\/:*?"<>|#%{}~&]/g, '-')
        .replace(/\s+/g, ' ')
        .replace(/-+/g, '-')
        .replace(/^[-.\s]+|[-.\s]+$/g, '');
      return clean || 'Vendor';
    }

    function triggerBlobDownload(blob, fileName){
      if (!blob || !blob.size) throw new Error('Blob PDF kosong.');
      var url = URL.createObjectURL(blob);
      var anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = fileName;
      anchor.target = '_self'; // menimpa <base target="_top"> agar unduhan Blob tidak dinavigasikan ke luar iframe
      anchor.rel = 'noopener';
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      setTimeout(function(){
        try { anchor.remove(); } catch (err) {}
        try { URL.revokeObjectURL(url); } catch (err2) {}
      }, 2500);
    }

    function downloadInvoicePdf(id, button){
      var item = findItemById(id);
      if (!item) {
        showToast('Data vendor tidak ditemukan. Simpan atau refresh dashboard terlebih dahulu.', 'error');
        return;
      }

      var originalText = button ? button.textContent : '🧾 Invoice PDF';
      if (button) {
        button.disabled = true;
        button.textContent = '⏳ Membuat PDF…';
      }

      try {
        var blob = createInvoicePdfBlob(item);
        var nomorInvoice = invoiceNumber(item);
        var fileName = 'Bukti Pembayaran - ' + safeInvoiceFileName(item.namaVendor || item.id) + ' - ' +
          safeInvoiceFileName(nomorInvoice) + '.pdf';
        triggerBlobDownload(blob, fileName);
        showToast('Invoice PDF berhasil dibuat dan diunduh.', 'success');
      } catch (clientErr) {
        // Fallback lama tetap tersedia bila browser sangat lama atau Blob dibatasi.
        if (typeof google !== 'undefined' && google.script && google.script.run) {
          google.script.run
            .withSuccessHandler(function(res){
              try {
                if (!res || !res.success || !res.base64) {
                  throw new Error(res && res.error ? res.error : 'Fallback server tidak menghasilkan PDF.');
                }
                var binary = atob(res.base64);
                var bytes = new Uint8Array(binary.length);
                for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                triggerBlobDownload(new Blob([bytes], { type:res.mimeType || 'application/pdf' }), res.fileName || 'Invoice.pdf');
                showToast('Invoice PDF berhasil dibuat melalui fallback server.', 'success');
              } catch (fallbackDownloadErr) {
                showToast('Invoice gagal dibuat. Browser: ' + (clientErr.message || clientErr) + '. Server: ' + (fallbackDownloadErr.message || fallbackDownloadErr), 'error');
              }
            })
            .withFailureHandler(function(serverErr){
              showToast('Invoice gagal dibuat. Browser: ' + (clientErr.message || clientErr) + '. Server: ' + (serverErr && serverErr.message ? serverErr.message : serverErr), 'error');
            })
            .generateInvoicePdf(id);
        } else {
          showToast('Gagal membuat invoice PDF: ' + (clientErr.message || clientErr), 'error');
        }
      } finally {
        if (button) {
          button.disabled = false;
          button.textContent = originalText;
        }
      }
    }

    function deleteDashboardItem(id){
      if (typeof google === 'undefined' || !google.script || !google.script.run) {
        showToast('Dashboard harus dibuka dari Google Sheets atau Web App.', 'error');
        return;
      }
      var item = findItemById(id);
      if (!item) {
        showToast('Item tidak ditemukan.', 'error');
        return;
      }
      var label = getCardTitle(item) || item.namaVendor || item.id;
      var ok = window.confirm('Hapus item ini dari dashboard?\n\n' + label + '\n\nAksi ini tidak bisa dibatalkan dari dashboard.');
      if (!ok) return;

      var card = document.querySelector('.item-card[data-id="' + cssEscape(id) + '"]');
      var btn = card ? card.querySelector('.btn-delete') : null;
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Menghapus…';
      }

      google.script.run
        .withSuccessHandler(function(res){
          if (!res || !res.success) {
            showToast(res && res.error ? res.error : 'Gagal menghapus item.', 'error');
            if (btn) {
              btn.disabled = false;
              btn.textContent = 'Hapus';
            }
            return;
          }

          STATE.items = STATE.items.filter(function(it){ return String(it.id) !== String(id); });
          renderAll();
          showToast('Item berhasil dihapus dari sheet Pelunasan.', 'success');
        })
        .withFailureHandler(function(err){
          showToast('Gagal menghapus: ' + (err && err.message ? err.message : err), 'error');
          if (btn) {
            btn.disabled = false;
            btn.textContent = 'Hapus';
          }
        })
        .deleteItem(id);
    }


    // ---------------- BUAT BARU ----------------

    function getActiveMonthDefault(){
      var now = new Date();
      var fallback = {
        bulan: MONTH_ORDER[now.getMonth()] || 'JANUARI',
        tahun: now.getFullYear()
      };

      if (STATE.monthFilter === 'SEMUA') return fallback;

      for (var i = 0; i < STATE.items.length; i++) {
        if (monthKey(STATE.items[i]) === STATE.monthFilter) {
          return {
            bulan: normalizeText(STATE.items[i].bulan).toUpperCase() || fallback.bulan,
            tahun: normalizeText(STATE.items[i].tahun) || fallback.tahun
          };
        }
      }

      return fallback;
    }

    function setDefaultNewForm(){
      var now = new Date();
      var activeMonth = getActiveMonthDefault();
      document.getElementById('newBulan').value = activeMonth.bulan || (MONTH_ORDER[now.getMonth()] || 'JANUARI');
      document.getElementById('newTahun').value = activeMonth.tahun || now.getFullYear();
      document.getElementById('newTanggalTransaksi').value = now.toLocaleDateString('id-ID');
      document.getElementById('newTanggalDp').value = '';
      document.getElementById('newTanggalEvent').value = '';
      document.getElementById('newTanggalPelunasan').value = '';
      document.getElementById('newTotalUangPelunasan').value = 0;
      document.getElementById('newPaymentMethod').value = 'Transfer Bank BCA';
      if (document.getElementById('newLinkDp')) document.getElementById('newLinkDp').value = '';
      if (document.getElementById('newLinkPelunasan')) document.getElementById('newLinkPelunasan').value = '';
      document.getElementById('newKategori').value = 'MODEL';
      document.getElementById('newGrup').value = '';
      document.getElementById('newVendor').value = '';
      document.getElementById('newDp').value = 0;
      document.getElementById('newRate').value = 0;
      document.getElementById('newDeskripsi').value = '';
      document.getElementById('newJudulKartu').value = '';
      document.getElementById('newCatatan').value = 'Dibuat manual dari dashboard pada ' + formatDashboardTimestamp(now) + '.';
      recomputeNewSisa();
    }

    function openNewModal(){
      setDefaultNewForm();
      document.getElementById('newItemModal').hidden = false;
      showToast('Form baru siap. Setelah disimpan, data langsung masuk ke sheet Pelunasan dan dashboard.', 'success');
      setTimeout(function(){ document.getElementById('newVendor').focus(); }, 50);
    }

    function closeNewModal(){
      document.getElementById('newItemModal').hidden = true;
    }


    function todayLabel(){
      return new Date().toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' });
    }

    function openLunasModal(id){
      var item = findItemById(id);
      if (!item) {
        showToast('Item tidak ditemukan.', 'error');
        return;
      }
      var rawSisa = Math.max(num(item.totalRate) - num(item.dpDibayar), 0);
      var totalPelunasan = num(item.totalUangPelunasan) > 0 ? num(item.totalUangPelunasan) : rawSisa;
      document.getElementById('lunasItemId').value = item.id;
      document.getElementById('lunasItemLabel').textContent = getCardTitle(item) || item.namaVendor || item.id;
      document.getElementById('lunasTanggalPelunasan').value = item.tanggalPelunasan || todayLabel();
      document.getElementById('lunasTotalUangPelunasan').value = totalPelunasan;
      document.getElementById('lunasPaymentMethod').value = item.paymentMethod || 'Transfer Bank BCA';
      document.getElementById('lunasSisaPreview').textContent = fmtRupiah(rawSisa);
      document.getElementById('lunasModal').hidden = false;
      setTimeout(function(){ document.getElementById('lunasTanggalPelunasan').focus(); }, 50);
    }

    function closeLunasModal(){
      document.getElementById('lunasModal').hidden = true;
    }

    function saveLunasItem(){
      if (typeof google === 'undefined' || !google.script || !google.script.run) {
        showToast('Dashboard harus dibuka dari Google Sheets atau Web App.', 'error');
        return;
      }
      var id = document.getElementById('lunasItemId').value;
      var item = findItemById(id);
      if (!item) {
        showToast('Item tidak ditemukan.', 'error');
        return;
      }
      var tanggal = normalizeText(document.getElementById('lunasTanggalPelunasan').value);
      if (!tanggal) {
        showToast('Tanggal Pelunasan wajib diisi.', 'error');
        return;
      }
      var totalPelunasan = num(document.getElementById('lunasTotalUangPelunasan').value);
      var payload = Object.assign({}, item, {
        tanggalPelunasan: tanggal,
        totalUangPelunasan: totalPelunasan,
        paymentMethod: normalizeText(document.getElementById('lunasPaymentMethod').value) || 'Transfer Bank BCA',
        diabaikan: false
      });

      var btn = document.getElementById('btnSaveLunas');
      btn.disabled = true;
      btn.textContent = 'Menyimpan…';

      google.script.run
        .withSuccessHandler(function(res){
          btn.disabled = false;
          btn.textContent = 'Simpan Lunas';

          if (!res || !res.success) {
            showToast(res && res.error ? res.error : 'Gagal menyimpan status lunas.', 'error');
            return;
          }

          var idx = -1;
          for (var i = 0; i < STATE.items.length; i++) {
            if (STATE.items[i].id === id) { idx = i; break; }
          }
          if (idx >= 0) STATE.items[idx] = normalizeItem(res.item || Object.assign({}, payload, {
            sisa: 0,
            tanggalPelunasan: res.tanggalPelunasan || tanggal,
            totalUangPelunasan: res.totalUangPelunasan || totalPelunasan,
            status: 'LUNAS',
            catatan: res.catatan || payload.catatan,
            lastUpdate: res.lastUpdate
          }));

          closeLunasModal();
          renderAll();
          showToast('Status berhasil diubah menjadi LUNAS.', 'success');
        })
        .withFailureHandler(function(err){
          btn.disabled = false;
          btn.textContent = 'Simpan Lunas';
          showToast('Gagal menyimpan lunas: ' + (err && err.message ? err.message : err), 'error');
        })
        .saveItem(payload);
    }

    function recomputeNewSisa(){
      var dp = num(document.getElementById('newDp').value);
      var rateInput = document.getElementById('newRate');
      var rate = num(rateInput.value);
      var tanggalPelunasan = normalizeText(document.getElementById('newTanggalPelunasan').value);
      var totalPelunasan = num(document.getElementById('newTotalUangPelunasan').value);
      var inferredRate = inferTotalRateFromPayments(rate, dp, totalPelunasan);
      if (inferredRate !== rate) {
        rate = inferredRate;
        rateInput.value = inferredRate;
      }
      var sisaSetelahDp = Math.max(rate - dp, 0);
      if (tanggalPelunasan && totalPelunasan <= 0 && sisaSetelahDp > 0) {
        document.getElementById('newTotalUangPelunasan').value = sisaSetelahDp;
        totalPelunasan = sisaSetelahDp;
      }
      document.getElementById('newSisaPreview').textContent = fmtRupiah(Math.max(sisaSetelahDp - totalPelunasan, 0));
    }

    function collectNewPayload(){
      return {
        bulan: document.getElementById('newBulan').value,
        tahun: document.getElementById('newTahun').value,
        tanggalTransaksi: document.getElementById('newTanggalTransaksi').value,
        tanggalDp: document.getElementById('newTanggalDp').value,
        tanggalEvent: document.getElementById('newTanggalEvent').value,
        tanggalPelunasan: document.getElementById('newTanggalPelunasan').value,
        totalUangPelunasan: num(document.getElementById('newTotalUangPelunasan').value),
        kategori: document.getElementById('newKategori').value,
        grup: document.getElementById('newGrup').value,
        namaVendor: document.getElementById('newVendor').value,
        dpDibayar: num(document.getElementById('newDp').value),
        totalRate: inferTotalRateFromPayments(
          document.getElementById('newRate').value,
          document.getElementById('newDp').value,
          document.getElementById('newTotalUangPelunasan').value
        ),
        deskripsi: document.getElementById('newDeskripsi').value,
        judulKartuVendor: document.getElementById('newJudulKartu').value,
        catatan: document.getElementById('newCatatan').value,
        paymentMethod: normalizeText(document.getElementById('newPaymentMethod').value) || 'Transfer Bank BCA',
        linkTransaksi: ((document.getElementById('newLinkDp') && document.getElementById('newLinkDp').value) || (document.getElementById('newLinkPelunasan') && document.getElementById('newLinkPelunasan').value) || ''),
        linkDp: document.getElementById('newLinkDp') ? document.getElementById('newLinkDp').value : '',
        linkPelunasan: document.getElementById('newLinkPelunasan') ? document.getElementById('newLinkPelunasan').value : '',
        diabaikan: false
      };
    }



    function scrollDashboardToTop(){
      var topTarget = document.querySelector('.header') || document.body;
      if (topTarget && topTarget.scrollIntoView) {
        topTarget.scrollIntoView({ behavior:'smooth', block:'start' });
      } else {
        window.scrollTo({ top:0, behavior:'smooth' });
      }
    }

    function highlightCreatedItem(id){
      if (!id) {
        scrollDashboardToTop();
        return;
      }
      setTimeout(function(){
        var card = document.querySelector('.item-card[data-id="' + cssEscape(id) + '"]');
        if (card) {
          card.classList.add('just-created');
          setTimeout(function(){ card.classList.remove('just-created'); }, 1600);
        }
        scrollDashboardToTop();
      }, 80);
    }

    function focusMonthForItem(item){
      if (!item) return;
      var key = monthKey(item);
      if (key && key.indexOf('99') === -1) STATE.monthFilter = key;
      STATE.categoryFilter = 'SEMUA';
      STATE.search = '';
      var searchInput = document.getElementById('searchInput');
      if (searchInput) searchInput.value = '';
    }

    function reloadDashboardAfterCreate(createdItem){
      var createdId = createdItem && createdItem.id;
      focusMonthForItem(createdItem);

      google.script.run
        .withSuccessHandler(function(fresh){
          fresh = fresh || {};
          STATE.items = (fresh.items || STATE.items || []).map(normalizeItem);
          STATE.meta = fresh.meta || STATE.meta || {};

          var freshCreated = null;
          for (var i = 0; i < STATE.items.length; i++) {
            if (String(STATE.items[i].id) === String(createdId)) {
              freshCreated = STATE.items[i];
              break;
            }
          }
          focusMonthForItem(freshCreated || createdItem);
          closeNewModal();
          renderAll();
          highlightCreatedItem(createdId);
          showToast('Item baru sudah tersimpan di sheet Pelunasan dan dashboard.', 'success');
        })
        .withFailureHandler(function(){
          if (createdItem) STATE.items.unshift(normalizeItem(createdItem));
          focusMonthForItem(createdItem);
          closeNewModal();
          renderAll();
          highlightCreatedItem(createdId);
          showToast('Item tersimpan pada browser. Dashboard diperbarui.', 'success');
        })
        .getDashboardDataFast(true);
    }

    function saveNewItem(){
      if (typeof google === 'undefined' || !google.script || !google.script.run) {
        showToast('Dashboard harus dibuka dari Google Sheets atau Web App.', 'error');
        return;
      }

      var payload = collectNewPayload();
      if (normalizeText(payload.id)) {
        showToast('Payload berisi ID lama. Gunakan Simpan di kartu, bukan Buat Baru.', 'error');
        return;
      }
      if (!normalizeText(payload.namaVendor) && !normalizeText(payload.deskripsi) && !normalizeText(payload.judulKartuVendor)) {
        showToast('Isi minimal Nama Vendor / Model, Deskripsi, atau Judul Kartu Vendor.', 'error');
        return;
      }

      var btn = document.getElementById('btnSaveNew');
      btn.disabled = true;
      btn.textContent = 'Menyimpan…';

      google.script.run
        .withSuccessHandler(function(res){
          btn.disabled = false;
          btn.textContent = 'Simpan Data';

          if (!res || !res.success) {
            showToast(res && res.error ? res.error : 'Gagal membuat item baru.', 'error');
            return;
          }

          var createdItem = normalizeItem(res.item || Object.assign({}, payload, {
            id: res.id,
            status: res.status,
            sisa: res.sisa,
            tanggalPelunasan: res.tanggalPelunasan || payload.tanggalPelunasan,
            totalUangPelunasan: res.totalUangPelunasan || payload.totalUangPelunasan,
            catatan: res.catatan || payload.catatan,
            lastUpdate: res.lastUpdate
          }));

          reloadDashboardAfterCreate(createdItem);
        })
        .withFailureHandler(function(err){
          btn.disabled = false;
          btn.textContent = 'Simpan Data';
          showToast('Gagal membuat item baru: ' + (err && err.message ? err.message : err), 'error');
        })
        .createItem(payload);
    }


    // ---------------- SAVE DASHBOARD SNAPSHOT ----------------

    function calculateSummarySnapshot(items){
      items = items || [];
      var totalDP = 0, totalRate = 0, totalSisa = 0, belumCount = 0, lunasCount = 0, perluCount = 0, activeCount = 0;

      items.forEach(function(it){
        totalDP += num(it.dpDibayar);
        totalRate += num(it.totalRate);
        activeCount++;
        totalSisa += num(it.sisa);
        if (normalizeStatus(it.status) === 'LUNAS') lunasCount++;
        else if (normalizeStatus(it.status) === 'PERLU DIISI') perluCount++;
        else belumCount++;
      });

      return {
        totalDP: totalDP,
        totalRate: totalRate,
        totalSisa: totalSisa,
        belumCount: belumCount,
        lunasCount: lunasCount,
        perluCount: perluCount,
        activeCount: activeCount,
        totalItem: items.length
      };
    }

    function buildDashboardSavePayload(){
      var visibleItems = getFilteredItems().sort(compareItemsByEventDate).map(function(it){
        return {
          id: it.id,
          bulan: it.bulan,
          tahun: it.tahun,
          tanggalTransaksi: it.tanggalTransaksi,
          tanggalDp: it.tanggalDp,
          tanggalEvent: it.tanggalEvent,
          namaVendor: it.namaVendor,
          kategori: it.kategori,
          grup: it.grup,
          deskripsi: it.deskripsi,
          judulKartuVendor: it.judulKartuVendor,
          dpDibayar: num(it.dpDibayar),
          totalRate: num(it.totalRate),
          totalUangPelunasan: num(it.totalUangPelunasan),
          sisa: num(it.sisa),
          tanggalPelunasan: it.tanggalPelunasan,
          status: normalizeStatus(it.status),
          catatan: it.catatan,
          paymentMethod: it.paymentMethod || 'Transfer Bank BCA',
          linkDp: it.linkDp,
          linkPelunasan: it.linkPelunasan,
          linkTransaksi: it.linkTransaksi
        };
      });

      var monthScopeItems = getSummaryScopeItems(STATE.items || []).sort(compareItemsByEventDate);
      var savedAt = new Date();

      return {
        savedAtIso: savedAt.toISOString(),
        savedAtText: formatDashboardTimestamp(savedAt),
        monthFilter: STATE.monthFilter,
        monthLabel: getSummaryScopeLabel(STATE.items),
        categoryFilter: STATE.categoryFilter,
        search: STATE.search,
        summary: calculateSummarySnapshot(monthScopeItems),
        visibleSummary: calculateSummarySnapshot(visibleItems),
        items: visibleItems,
        meta: STATE.meta || {}
      };
    }

    function buildPelunasanSavePayload(){
      var savedAt = new Date();
      return {
        savedAtIso: savedAt.toISOString(),
        savedAtText: formatDashboardTimestamp(savedAt),
        monthFilter: STATE.monthFilter,
        monthLabel: getSummaryScopeLabel(STATE.items),
        categoryFilter: STATE.categoryFilter,
        search: STATE.search,
        summary: calculateSummarySnapshot(STATE.items || []),
        items: (STATE.items || []).sort(compareItemsByEventDate).map(function(it){
          return {
            id: it.id,
            bulan: it.bulan,
            tahun: it.tahun,
            tanggalTransaksi: it.tanggalTransaksi,
            tanggalDp: it.tanggalDp,
            tanggalEvent: it.tanggalEvent,
            namaVendor: it.namaVendor,
            kategori: it.kategori,
            grup: it.grup,
            deskripsi: it.deskripsi,
            judulKartuVendor: it.judulKartuVendor,
            dpDibayar: num(it.dpDibayar),
            totalRate: num(it.totalRate),
            totalUangPelunasan: num(it.totalUangPelunasan),
            sisa: num(it.sisa),
            tanggalPelunasan: it.tanggalPelunasan,
            status: normalizeStatus(it.status),
            catatan: it.catatan,
            paymentMethod: it.paymentMethod || 'Transfer Bank BCA',
            linkDp: it.linkDp,
            linkPelunasan: it.linkPelunasan,
            linkTransaksi: it.linkTransaksi,
            lastUpdate: it.lastUpdate
          };
        }),
        meta: STATE.meta || {}
      };
    }

    function saveDashboardSnapshot(){
      var btn = document.getElementById('btnSaveDashboard');
      if (typeof google === 'undefined' || !google.script || !google.script.run) {
        showToast('Dashboard harus dibuka dari Google Sheets atau Web App.', 'error');
        return;
      }

      var payload = buildPelunasanSavePayload();
      if (!payload.items || payload.items.length === 0) {
        showToast('Tidak ada kartu dashboard untuk disimpan ke Pelunasan.', 'error');
        return;
      }

      btn.disabled = true;
      btn.innerHTML = '<span class="spin">💾</span> <span>Saving…</span>';

      google.script.run
        .withSuccessHandler(function(res){
          btn.disabled = false;
          btn.innerHTML = '💾 <span>Save</span>';

          if (!res || !res.success) {
            showToast(res && res.error ? res.error : 'Gagal menyimpan dashboard.', 'error');
            return;
          }

          showToast('Dashboard tersimpan pada browser · ' + (res.rowCount || 0) + ' kartu.', 'success');
        })
        .withFailureHandler(function(err){
          btn.disabled = false;
          btn.innerHTML = '💾 <span>Save</span>';
          showToast('Gagal menyimpan dashboard: ' + (err && err.message ? err.message : err), 'error');
        })
        .saveDashboardToPelunasan(payload);
    }

    // ---------------- INIT ----------------

    function renderAll(){
      renderTabs(STATE.items);
      renderSummary(STATE.items);
      renderChips();
      renderCards();
      updateRefreshMeta();
    }

    document.getElementById('searchInput').addEventListener('input', function(e){
      STATE.search = e.target.value;
      renderCards();
    });


    document.getElementById('btnNew').addEventListener('click', openNewModal);
    document.getElementById('btnCloseNew').addEventListener('click', closeNewModal);
    document.getElementById('btnCancelNew').addEventListener('click', closeNewModal);
    document.getElementById('newDp').addEventListener('input', recomputeNewSisa);
    document.getElementById('newRate').addEventListener('input', recomputeNewSisa);
    document.getElementById('newTanggalPelunasan').addEventListener('input', recomputeNewSisa);
    document.getElementById('newTotalUangPelunasan').addEventListener('input', recomputeNewSisa);
    document.getElementById('btnSaveNew').addEventListener('click', saveNewItem);
    document.getElementById('newItemModal').addEventListener('click', function(e){
      if (e.target && e.target.id === 'newItemModal') closeNewModal();
    });

    document.getElementById('btnCloseLunas').addEventListener('click', closeLunasModal);
    document.getElementById('btnCancelLunas').addEventListener('click', closeLunasModal);
    document.getElementById('btnSaveLunas').addEventListener('click', saveLunasItem);
    document.getElementById('lunasModal').addEventListener('click', function(e){
      if (e.target && e.target.id === 'lunasModal') closeLunasModal();
    });

    document.getElementById('btnSaveDashboard').addEventListener('click', saveDashboardSnapshot);

    document.getElementById('btnSync').addEventListener('click', function(){
      var btn = document.getElementById('btnSync');
      if (typeof google === 'undefined' || !google.script || !google.script.run) {
        showToast('Dashboard harus dibuka dari Google Sheets atau Web App.', 'error');
        return;
      }

      btn.disabled = true;
      btn.innerHTML = '<span class="spin">🔄</span> <span>Refresh…</span>';
      google.script.run
        .withSuccessHandler(function(res){
          if (!res || !res.success) {
            showToast(res && res.error ? res.error : 'Refresh gagal.', 'error');
          } else {
            STATE.items = (res.items || []).map(normalizeItem);
            STATE.meta = res.meta || {};
            renderAll();
            showToast('Dashboard sudah diperbarui dari penyimpanan browser.', 'success');
          }
          updateRefreshMeta();
          btn.disabled = false;
          btn.innerHTML = '🔄 <span>Refresh</span>';
        })
        .withFailureHandler(function(err){
          showToast('Gagal refresh: ' + (err && err.message ? err.message : err), 'error');
          updateRefreshMeta();
          btn.disabled = false;
          btn.innerHTML = '🔄 <span>Refresh</span>';
        })
        .refreshDashboardFromSheet();
    });

    updateRefreshMeta();
    setInterval(updateRefreshMeta, 1000);
    window.DashboardAuth.startWhenAuthorized(loadData);

/* ==========================================================================
   STATIC-EDITION CONTROLS: EXPORT, IMPORT, RESET, KEYBOARD & MODAL HARDENING
   ========================================================================== */
(function attachStaticEditionControls(){
  'use strict';

  function downloadJson(payload, fileName){
    var json = JSON.stringify(payload, null, 2);
    var blob = new Blob([json], { type:'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
  }

  function exportDashboardData(){
    var button = document.getElementById('btnExportData');
    if (button) {
      button.disabled = true;
      button.classList.add('exporting');
      button.innerHTML = '⏳ <span>Export…</span>';
    }

    try {
      var payload = window.LocalDashboardStore.exportPayload();
      var stamp = new Date().toISOString().slice(0, 10);
      downloadJson(payload, 'dashboard-pelunasan-vendor-' + stamp + '.json');
      showToast('Data dashboard berhasil diekspor.', 'success');
    } catch (error) {
      showToast('Export gagal: ' + (error && error.message ? error.message : error), 'error');
    } finally {
      if (button) {
        button.disabled = false;
        button.classList.remove('exporting');
        button.innerHTML = '⬇️ <span>Export</span>';
      }
    }
  }

  function importDashboardData(event){
    var input = event && event.target;
    var file = input && input.files && input.files[0];
    if (!file) return;

    var button = document.getElementById('btnImportData');
    if (button) {
      button.disabled = true;
      button.classList.add('importing');
      button.innerHTML = '⏳ <span>Import…</span>';
    }

    var reader = new FileReader();
    reader.onload = function(loadEvent){
      try {
        var parsed = JSON.parse(loadEvent.target.result);
        var items = Array.isArray(parsed) ? parsed : parsed && parsed.items;
        if (!Array.isArray(items)) {
          throw new Error('Struktur JSON tidak memiliki array items.');
        }

        var ok = window.confirm(
          'Import akan mengganti data dashboard pada browser ini.\n\n' +
          'Jumlah item yang akan diimpor: ' + items.length + '\n\nLanjutkan?'
        );
        if (!ok) return;

        STATE.items = window.LocalDashboardStore.importItems(items).map(normalizeItem);
        STATE.meta = {
          source:'Browser LocalStorage',
          manualMode:true,
          importedAt:new Date().toISOString()
        };
        STATE.monthFilter = 'SEMUA';
        STATE.categoryFilter = 'SEMUA';
        STATE.search = '';
        var search = document.getElementById('searchInput');
        if (search) search.value = '';
        renderAll();
        showToast(items.length + ' item berhasil diimpor.', 'success');
      } catch (error) {
        showToast('Import gagal: ' + (error && error.message ? error.message : error), 'error');
      } finally {
        if (input) input.value = '';
        if (button) {
          button.disabled = false;
          button.classList.remove('importing');
          button.innerHTML = '⬆️ <span>Import</span>';
        }
      }
    };
    reader.onerror = function(){
      if (input) input.value = '';
      if (button) {
        button.disabled = false;
        button.classList.remove('importing');
        button.innerHTML = '⬆️ <span>Import</span>';
      }
      showToast('File JSON tidak dapat dibaca.', 'error');
    };
    reader.readAsText(file);
  }

  function resetDashboardData(){
    var count = (STATE.items || []).length;
    var ok = window.confirm(
      'Reset seluruh data dashboard pada browser ini?\n\n' +
      'Jumlah item: ' + count + '\n\n' +
      'Cadangan internal akan dibuat sebelum data dikosongkan.'
    );
    if (!ok) return;

    window.LocalDashboardStore.clear();
    STATE.items = [];
    STATE.monthFilter = 'SEMUA';
    STATE.categoryFilter = 'SEMUA';
    STATE.search = '';
    var search = document.getElementById('searchInput');
    if (search) search.value = '';
    renderAll();
    showToast('Dashboard telah dikosongkan. Cadangan internal tersimpan.', 'success');
  }

  var exportButton = document.getElementById('btnExportData');
  var importButton = document.getElementById('btnImportData');
  var importInput = document.getElementById('importDataFile');
  var resetButton = document.getElementById('btnResetData');

  if (exportButton) exportButton.addEventListener('click', exportDashboardData);
  if (importButton && importInput) importButton.addEventListener('click', function(){ importInput.click(); });
  if (importInput) importInput.addEventListener('change', importDashboardData);
  if (resetButton) resetButton.addEventListener('click', resetDashboardData);

  function syncModalBodyState(){
    var newModal = document.getElementById('newItemModal');
    var lunasModal = document.getElementById('lunasModal');
    var open = (newModal && !newModal.hidden) || (lunasModal && !lunasModal.hidden);
    document.body.classList.toggle('modal-open', !!open);
  }

  var observer = new MutationObserver(syncModalBodyState);
  ['newItemModal','lunasModal'].forEach(function(id){
    var modal = document.getElementById(id);
    if (modal) observer.observe(modal, { attributes:true, attributeFilter:['hidden'] });
  });
  syncModalBodyState();

  document.addEventListener('keydown', function(event){
    if (event.key !== 'Escape') return;
    var newModal = document.getElementById('newItemModal');
    var lunasModal = document.getElementById('lunasModal');
    if (lunasModal && !lunasModal.hidden) {
      closeLunasModal();
      return;
    }
    if (newModal && !newModal.hidden) closeNewModal();
  });

  window.addEventListener('storage', function(event){
    if (!event || event.key !== window.LocalDashboardStore.storageKey) return;
    STATE.items = window.LocalDashboardStore.loadItems().map(normalizeItem);
    renderAll();
    showToast('Data dashboard diperbarui dari tab browser lain.', 'success');
  });
})();
