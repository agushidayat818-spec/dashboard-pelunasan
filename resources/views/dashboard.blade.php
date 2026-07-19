<!DOCTYPE html>
<!-- Invoice English V5: FULL PAYMENT for single payment; LUNAS for DP + final settlement -->
<html>
<head>
  <base target="_top">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <style>
    :root{
      --ink:#F5ECE5;
      --ink-dim:#C9B6AE;
      --ink-faint:#8E7B75;
      --bg:#150E11;
      --bg-elevated:#20151A;
      --bg-card:#271A20;
      --bg-input:#332229;
      --border:#4C3139;
      --border-soft:#3B2831;
      --gold:#DBAA6E;
      --gold-bright:#F0C48A;
      --gold-soft:rgba(219,170,110,0.14);
      --red:#E14B41;
      --red-bright:#FF6B5E;
      --red-soft:rgba(225,75,65,0.14);
      --green:#7FB88A;
      --green-bright:#9AD1A4;
      --green-soft:rgba(127,184,138,0.14);
      --cat-model:#8FB4D9;
      --cat-hairdo:#DBAA6E;
      --cat-hijabdo:#E7B7A8;
      --cat-content:#7FC9C0;
      --cat-mua:#C79FD9;
      --cat-default:#B8A7A0;
      --font-display:'Fraunces', serif;
      --font-body:'Inter', sans-serif;
      --font-mono:'JetBrains Mono', monospace;
      --radius:16px;
      --radius-sm:10px;
      --shadow-color:0,0,0;
      --shadow-sm:0 2px 8px rgba(var(--shadow-color),0.22);
      --shadow-md:0 12px 28px rgba(var(--shadow-color),0.30);
      --shadow-lg:0 26px 60px rgba(var(--shadow-color),0.42);
      --shadow-gold:0 0 0 1px rgba(219,170,110,0.4), 0 18px 40px rgba(219,170,110,0.14);
      --ease:cubic-bezier(.22,.85,.32,1);
    }

    *{ box-sizing:border-box; }
    html{ background:var(--bg); }
    html,body{
      margin:0; padding:0;
      width:100%; max-width:100%; overflow-x:hidden;
      color:var(--ink);
      font-family:var(--font-body);
      -webkit-font-smoothing:antialiased;
      text-rendering:optimizeLegibility;
    }
    body{
      position:relative; isolation:isolate;
      padding:clamp(16px, 2.4vw, 36px) clamp(14px, 2.8vw, 36px) 64px;
      min-height:100vh;
      background:
        radial-gradient(circle at 14% -8%, rgba(219,170,110,0.16), transparent 42%),
        radial-gradient(circle at 92% 4%, rgba(225,75,65,0.13), transparent 46%),
        radial-gradient(circle at 30% 115%, rgba(127,184,138,0.06), transparent 55%),
        radial-gradient(circle at 78% 96%, rgba(219,170,110,0.07), transparent 50%),
        linear-gradient(160deg, #1C1216 0%, #170F13 42%, #130B0F 100%);
      background-attachment:fixed;
    }
    body::before{
      content:''; position:fixed; inset:0; z-index:-2; pointer-events:none;
      opacity:.05; mix-blend-mode:overlay;
      background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    }
    body::after{
      content:''; position:fixed; inset:0; z-index:-1; pointer-events:none;
      background:radial-gradient(ellipse at 50% 0%, transparent 55%, rgba(8,4,6,0.55) 100%);
    }

    ::selection{ background:var(--gold-soft); color:var(--ink); }
    :focus-visible{ outline:2px solid var(--gold); outline-offset:2px; border-radius:6px; }

    ::-webkit-scrollbar{ width:10px; height:8px; }
    ::-webkit-scrollbar-track{ background:transparent; }
    ::-webkit-scrollbar-thumb{ background:var(--border); border-radius:20px; border:2px solid transparent; background-clip:padding-box; }
    ::-webkit-scrollbar-thumb:hover{ background:var(--gold); background-clip:padding-box; }
    *{ scrollbar-width:thin; scrollbar-color:var(--border) transparent; }

    /* ---------- HEADER ---------- */
    .header{
      display:flex; justify-content:space-between; align-items:flex-end;
      gap:20px; margin-bottom:30px; flex-wrap:wrap;
      padding-bottom:22px; border-bottom:1px solid var(--border-soft);
      position:relative;
    }
    .header::after{
      content:''; position:absolute; left:0; bottom:-1px; width:120px; height:1px;
      background:linear-gradient(90deg, var(--gold) 0%, transparent 100%);
    }
    .header-eyebrow{
      font-family:var(--font-mono); font-size:11px; letter-spacing:.16em;
      color:var(--gold); text-transform:uppercase; margin:0 0 8px;
      display:inline-flex; align-items:center; gap:8px;
    }
    .header-eyebrow::before{
      content:''; width:7px; height:7px; border-radius:2px; background:var(--gold);
      box-shadow:0 0 10px rgba(219,170,110,0.7); display:inline-block; transform:rotate(45deg);
    }
    .header h1{
      font-family:var(--font-display); font-weight:600; font-size:clamp(28px, 3.4vw, 37px);
      margin:0; letter-spacing:-0.015em; font-optical-sizing:auto;
      background:linear-gradient(180deg, var(--ink) 30%, var(--ink-dim) 130%);
      -webkit-background-clip:text; background-clip:text; color:transparent;
    }
    .header p{ margin:7px 0 0; color:var(--ink-dim); font-size:14px; max-width:560px; }
    .header-actions-panel{
      display:flex; flex-direction:column; align-items:flex-end; gap:8px;
    }
    .header-actions{ display:flex; gap:10px; align-items:center; flex-wrap:wrap; }
    .refresh-meta{
      font-family:var(--font-mono); font-size:11px; line-height:1.4;
      color:var(--ink-faint); text-align:right; letter-spacing:.02em;
      max-width:320px;
    }
    .refresh-meta strong{ color:var(--gold); font-weight:600; }

    .btn{
      font-family:var(--font-body); font-size:13px; font-weight:600;
      border-radius:999px; border:1px solid var(--border);
      background:linear-gradient(180deg, var(--bg-elevated), #1B1216);
      color:var(--ink);
      padding:10.5px 19px; cursor:pointer; transition:all .2s var(--ease);
      display:inline-flex; align-items:center; gap:8px; white-space:nowrap;
      box-shadow:var(--shadow-sm);
    }
    .btn:hover{ border-color:var(--gold); color:var(--gold); transform:translateY(-2px); box-shadow:var(--shadow-md); }
    .btn:active{ transform:translateY(0); }
    .btn.primary{
      background:linear-gradient(180deg, var(--gold-bright), var(--gold));
      color:#2B1B0F; border-color:var(--gold); font-weight:700;
      box-shadow:0 10px 22px rgba(219,170,110,0.28);
    }
    .btn.primary:hover{ background:linear-gradient(180deg, #F5CE99, #E3B378); color:#2B1B0F; box-shadow:0 14px 30px rgba(219,170,110,0.4); }
    .btn.save-dashboard{ border-color:rgba(127,184,138,0.5); background:linear-gradient(180deg, rgba(127,184,138,0.16), rgba(127,184,138,0.06)); color:var(--green-bright); }
    .btn.save-dashboard:hover{ border-color:var(--green); color:var(--ink); box-shadow:0 14px 28px rgba(127,184,138,0.22); }
    .btn:disabled{ opacity:.5; cursor:default; transform:none; box-shadow:none; }
    .btn .spin{ animation:spin 0.8s linear infinite; display:inline-block; }
    @keyframes spin{ to{ transform:rotate(360deg); } }

    /* ---------- SUMMARY / RED CARD HERO ---------- */
    .summary-row{
      display:grid; grid-template-columns:minmax(0,1.45fr) repeat(3, minmax(180px,1fr));
      gap:16px; margin-bottom:28px; align-items:stretch;
    }
    .stat-card{
      background:linear-gradient(165deg, var(--bg-elevated) 0%, #1C1116 100%);
      border:1px solid var(--border-soft);
      border-radius:var(--radius); padding:20px 22px; position:relative; overflow:hidden;
      box-shadow:var(--shadow-sm); transition:transform .25s var(--ease), box-shadow .25s var(--ease), border-color .25s var(--ease);
    }
    .stat-card::before{
      content:''; position:absolute; top:0; left:0; right:0; height:2px;
      background:linear-gradient(90deg, transparent, var(--gold), transparent);
      opacity:.7;
    }
    .stat-card:hover{ transform:translateY(-3px); box-shadow:var(--shadow-md); border-color:rgba(219,170,110,0.32); }
    .stat-label{
      font-family:var(--font-mono); font-size:10.5px; letter-spacing:.12em;
      text-transform:uppercase; color:var(--ink-faint); margin:0 0 11px;
    }
    .stat-value{
      font-family:var(--font-display); font-size:27px; font-weight:600; color:var(--ink); margin:0;
      font-variant-numeric:tabular-nums; letter-spacing:-0.01em;
    }
    .stat-sub{ font-size:12px; color:var(--ink-dim); margin-top:5px; }

    /* signature element: the "red card" ticket-stub hero */
    .redcard-hero{
      background:
        radial-gradient(circle at 100% 0%, rgba(255,180,160,0.16), transparent 55%),
        linear-gradient(135deg, #611C19 0%, #8C241F 42%, #AE362C 100%);
      border:1px solid #C24E41; color:#FFECE9;
      position:relative; padding:22px 28px 22px 28px;
      display:flex; align-items:flex-start; justify-content:space-between; gap:18px; min-width:0;
      box-shadow:0 18px 40px rgba(90,20,16,0.38), inset 0 1px 0 rgba(255,255,255,0.08);
    }
    .redcard-hero::before, .redcard-hero::after{
      content:''; position:absolute; width:24px; height:24px; background:var(--bg);
      border-radius:50%; top:50%; transform:translateY(-50%); z-index:2;
      box-shadow:inset 0 0 0 1px rgba(255,255,255,0.05);
    }
    .redcard-hero::before{ left:-12px; }
    .redcard-hero::after{ right:-12px; }
    .redcard-main{ min-width:0; flex:1 1 auto; }
    .redcard-hero .stub-divider{
      position:absolute; top:16px; bottom:16px; right:134px;
      border-left:2px dashed rgba(255,236,233,0.32);
    }
    .redcard-hero .stat-label{ color:rgba(255,236,233,0.78); }
    .redcard-hero .stat-value{
      font-family:var(--font-mono); font-size:31px; font-weight:600; color:#FFECE9;
      text-shadow:0 2px 10px rgba(0,0,0,0.25);
    }
    .redcard-hero .stat-sub{ color:rgba(255,236,233,0.68); }
    .redcard-hero .redcard-count{
      text-align:center; min-width:104px; padding-left:20px;
    }
    .redcard-hero .redcard-count .num{
      font-family:var(--font-display); font-size:33px; font-weight:700; display:block; line-height:1;
      text-shadow:0 2px 10px rgba(0,0,0,0.25);
    }
    .redcard-hero .redcard-count .lbl{
      font-size:10.5px; letter-spacing:.09em; text-transform:uppercase;
      color:rgba(255,236,233,0.78); margin-top:5px; display:block;
    }

    .unpaid-summary{
      margin-top:12px; border:1px solid rgba(255,107,94,0.4);
      background:rgba(40,10,10,0.32); border-radius:11px; overflow:hidden;
      max-height:148px; overflow-y:auto; backdrop-filter:blur(2px);
    }
    .unpaid-summary::-webkit-scrollbar-thumb{ background:rgba(255,236,233,0.3); }
    .unpaid-summary-title{
      padding:8px 10px; border-bottom:1px solid rgba(255,107,94,0.28);
      color:#FFECE9; font-family:var(--font-mono); font-size:9.5px;
      letter-spacing:.07em; text-transform:uppercase; font-weight:700;
      background:rgba(0,0,0,0.12);
    }
    .unpaid-summary-row{
      display:grid; grid-template-columns:72px minmax(0,1fr) auto auto; gap:8px;
      align-items:center; padding:7px 10px; border-bottom:1px solid rgba(255,107,94,0.16);
      color:#FFECE9; font-size:11px; min-width:0; transition:background .15s ease;
    }
    .unpaid-summary-row:hover{ background:rgba(255,255,255,0.04); }
    .unpaid-summary-row:last-child{ border-bottom:none; }
    .unpaid-summary-date{ color:#FFD1CC; font-family:var(--font-mono); white-space:nowrap; }
    .unpaid-summary-name{ color:#FFECE9; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:700; }
    .unpaid-summary-dp{ color:#FFE0A8; font-family:var(--font-mono); font-weight:800; white-space:nowrap; }
    .unpaid-summary-amount{ color:#FFB0A8; font-family:var(--font-mono); font-weight:800; white-space:nowrap; }
    .unpaid-summary-empty{
      padding:9px 10px; color:#FFD1CC; font-size:11px; font-weight:600;
    }

    /* ---------- TOOLBAR: tabs, filters, search ---------- */
    .toolbar{
      display:flex; flex-direction:column; gap:14px;
      background:linear-gradient(165deg, var(--bg-elevated), #1D1217);
      border:1px solid var(--border-soft);
      border-radius:var(--radius); padding:17px 19px; margin-bottom:24px;
      box-shadow:var(--shadow-sm);
    }
    .tab-row{ display:flex; gap:8px; overflow-x:auto; padding-bottom:2px; scrollbar-width:thin; }
    .tab-row::-webkit-scrollbar{ height:5px; }
    .tab-row::-webkit-scrollbar-thumb{ background:var(--border); border-radius:4px; }
    .tab{
      font-family:var(--font-mono); font-size:12px; font-weight:600; letter-spacing:.03em;
      padding:8.5px 15px; border-radius:999px; border:1px solid var(--border);
      background:var(--bg-input); color:var(--ink-dim); cursor:pointer; white-space:nowrap;
      transition:all .18s var(--ease);
    }
    .tab:hover{ border-color:var(--gold); color:var(--ink); transform:translateY(-1px); }
    .tab.active{
      background:linear-gradient(180deg, var(--gold-bright), var(--gold));
      border-color:var(--gold); color:#241811;
      box-shadow:0 8px 18px rgba(219,170,110,0.32);
    }

    .filter-row{ display:flex; justify-content:space-between; align-items:center; gap:14px; flex-wrap:wrap; }
    .chip-row{ display:flex; gap:8px; flex-wrap:wrap; }
    .chip{
      font-size:12px; font-weight:600; padding:7.5px 14px; border-radius:999px;
      border:1px solid var(--border-soft); background:var(--bg-card); color:var(--ink-dim);
      cursor:pointer; transition:all .18s var(--ease); display:inline-flex; align-items:center; gap:7px;
    }
    .chip .dot{ width:7px; height:7px; border-radius:50%; box-shadow:0 0 6px currentColor; }
    .chip:hover{ color:var(--ink); border-color:var(--ink-faint); transform:translateY(-1px); }
    .chip.active{ color:var(--ink); border-color:var(--gold); background:var(--bg-input); box-shadow:0 0 0 1px rgba(219,170,110,0.25) inset; }

    .search-box{
      display:flex; align-items:center; gap:9px; background:var(--bg-input);
      border:1px solid var(--border-soft); border-radius:999px; padding:9px 15px; min-width:230px; max-width:100%;
      transition:border-color .18s ease, box-shadow .18s ease;
    }
    .search-box:focus-within{ border-color:var(--gold); box-shadow:0 0 0 3px rgba(219,170,110,0.14); }
    .search-box input{
      background:transparent; border:none; outline:none; color:var(--ink);
      font-family:var(--font-body); font-size:13px; width:100%;
    }
    .search-box input::placeholder{ color:var(--ink-faint); }
    .search-box svg{ flex-shrink:0; opacity:.6; color:var(--ink-dim); }

    /* ---------- MONTH SECTIONS ---------- */
    .month-section{ margin-bottom:18px; }
    .month-heading{
      display:flex; align-items:center; justify-content:space-between; gap:10px;
      min-height:38px; margin:0 0 7px; padding:6px 9px;
      border:1px solid var(--border-soft); border-radius:10px;
      background:linear-gradient(180deg, rgba(43,28,34,.82), rgba(31,20,25,.86));
      box-shadow:0 1px 0 rgba(255,255,255,.025) inset;
    }
    .month-heading-main{
      display:flex; align-items:center; gap:7px; min-width:0;
    }
    .month-marker{
      width:5px; height:20px; flex:0 0 auto; border-radius:999px;
      background:linear-gradient(180deg, var(--gold-bright), var(--gold));
      box-shadow:0 0 10px rgba(219,170,110,.22);
    }
    .month-heading h2{
      font-family:var(--font-display); font-size:14px; line-height:1.1;
      font-weight:650; margin:0; color:var(--ink); letter-spacing:-.005em;
      white-space:nowrap;
    }
    .month-count{
      display:inline-flex; align-items:center; min-height:20px; padding:2px 7px;
      border:1px solid var(--border-soft); border-radius:999px;
      background:rgba(0,0,0,.14); color:var(--ink-dim);
      font-family:var(--font-mono); font-size:8px; font-weight:700;
      letter-spacing:.035em; text-transform:uppercase; white-space:nowrap;
    }
    .month-heading .month-meta{
      display:flex; align-items:center; justify-content:flex-end; flex-wrap:wrap; gap:5px;
      color:var(--ink-faint); font-family:var(--font-mono); font-size:8px;
    }
    .month-stat{
      display:inline-flex; align-items:center; gap:4px; min-height:22px; padding:3px 7px;
      border:1px solid var(--border-soft); border-radius:7px;
      background:rgba(0,0,0,.11); white-space:nowrap;
    }
    .month-stat strong{ color:var(--ink-dim); font-weight:700; }
    .month-stat.is-lunas{
      color:var(--green); border-color:rgba(127,184,138,.24); background:rgba(127,184,138,.06);
    }
    .month-stat.is-sisa{
      color:var(--red-bright); border-color:rgba(225,75,65,.24); background:rgba(225,75,65,.06);
    }
    .month-stat.is-sisa strong{ color:var(--red-bright); }
    .month-heading .rule{ display:none; }

    .card-grid{
      display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:14px;
    }

    /* ---------- ITEM CARD ---------- */
    .item-card{
      background:linear-gradient(165deg, var(--bg-card) 0%, #241720 100%);
      border:1px solid var(--border-soft); border-left:4px solid var(--cat-default);
      border-radius:13px; padding:13px 14px; display:flex; flex-direction:column; gap:8px;
      transition:transform .2s var(--ease), box-shadow .2s var(--ease), border-color .2s var(--ease);
      animation:fadeIn .4s var(--ease) both; position:relative;
    }
    .item-card:hover{ transform:translateY(-3px); box-shadow:var(--shadow-md); border-color:var(--border); }

    .item-card.just-created{ animation:createdPulse 1.5s var(--ease) both; border-color:var(--gold); box-shadow:0 0 0 1px rgba(219,170,110,.5), 0 16px 38px rgba(0,0,0,.36); }
    @keyframes createdPulse{ 0%{ transform:translateY(-3px) scale(1.01); box-shadow:0 0 0 3px rgba(219,170,110,.36), 0 16px 38px rgba(0,0,0,.36); } 100%{ transform:translateY(0) scale(1); box-shadow:none; } }
    .item-card.status-belum{ border-left-color:var(--red); }
    .item-card.status-lunas{ border-left-color:var(--green); }
    .item-card.status-perlu{ border-left-color:var(--gold); }
    .item-card.status-abai{ border-left-color:var(--ink-faint); opacity:.6; }

    @keyframes fadeIn{ from{ opacity:0; transform:translateY(8px); } to{ opacity:1; transform:translateY(0); } }

    .card-top{ display:flex; justify-content:space-between; align-items:flex-start; gap:10px; }
    .badge-row{ display:flex; gap:6px; flex-wrap:wrap; }
    .badge{
      font-family:var(--font-mono); font-size:10px; letter-spacing:.05em; text-transform:uppercase;
      padding:3.5px 10px; border-radius:999px; font-weight:600;
    }
    .badge.cat{ background:var(--cat-badge-bg, var(--gold-soft)); color:var(--cat-badge-fg, var(--gold)); box-shadow:inset 0 0 0 1px rgba(255,255,255,0.05); }
    .status-pill{
      font-family:var(--font-mono); font-size:10px; letter-spacing:.05em; text-transform:uppercase;
      padding:4.5px 11px; border-radius:999px; font-weight:700; white-space:nowrap;
      display:inline-flex; align-items:center; gap:5px;
    }
    .status-pill::before{ content:''; width:6px; height:6px; border-radius:50%; background:currentColor; box-shadow:0 0 6px currentColor; }
    .status-pill.belum{ background:var(--red-soft); color:var(--red-bright); }
    .status-pill.lunas{ background:var(--green-soft); color:var(--green); }
    .status-pill.perlu{ background:var(--gold-soft); color:var(--gold); }
    .status-pill.abai{ background:rgba(142,123,117,0.18); color:var(--ink-faint); }

    .card-title{ font-family:var(--font-display); font-size:17px; line-height:1.22; font-weight:600; margin:0; color:var(--ink); letter-spacing:-0.01em; }
    .card-desc{ font-size:12px; color:var(--ink-dim); line-height:1.4; margin:0; }
    /* V10: Deskripsi panjang tidak lagi tampil di kartu readonly.
       Deskripsi tetap tersimpan, tetap bisa diedit, dan tetap dipakai untuk item invoice. */
    .item-card.is-readonly .desc-editor-field,
    .item-card.is-readonly .title-editor-field{ display:none; }

    .field-grid{ display:grid; grid-template-columns:1fr 1fr; gap:8px; }
    .field{ display:flex; flex-direction:column; gap:4px; }
    .field.span2{ grid-column:1 / -1; }
    .field label{
      font-family:var(--font-mono); font-size:9.5px; letter-spacing:.07em; text-transform:uppercase;
      color:var(--ink-faint);
    }
    .field input, .field textarea, .field select{
      background:var(--bg-input); border:1px solid var(--border-soft); border-radius:var(--radius-sm);
      color:var(--ink); font-family:var(--font-body); font-size:12px; padding:7px 9px; width:100%;
      transition:border-color .16s ease, box-shadow .16s ease;
    }
    .money-control{
      display:flex; align-items:center; background:var(--bg-input); border:1px solid var(--border-soft);
      border-radius:var(--radius-sm); overflow:hidden; transition:border-color .16s ease, box-shadow .16s ease;
    }
    .money-control:focus-within{ border-color:var(--gold); box-shadow:0 0 0 3px rgba(219,170,110,0.14); }
    .money-prefix{
      font-family:var(--font-mono); font-size:13px; font-weight:700; color:var(--gold);
      padding:0 5px 0 9px; min-width:30px; flex-shrink:0;
    }
    .money-control input.money{
      border:none; background:transparent; border-radius:0; padding-left:2px; font-family:var(--font-mono);
      font-variant-numeric:tabular-nums;
    }
    .money-control input.money:focus{ border-color:transparent; outline:none; }
    .money-control input.money:disabled{ opacity:1; background:transparent; cursor:not-allowed; }
    .money-control:has(input:disabled){ opacity:.78; background:rgba(51,35,42,0.54); }
    .field input:focus, .field textarea:focus, .field select:focus{ border-color:var(--gold); box-shadow:0 0 0 3px rgba(219,170,110,0.14); }
    .field input:disabled, .field textarea:disabled, .field select:disabled{
      opacity:.78; cursor:not-allowed; background:rgba(51,35,42,0.54);
    }
    .item-card.is-editing{ border-color:rgba(219,170,110,0.55); box-shadow:var(--shadow-gold); }
    .edit-hint{ font-size:11px; color:var(--gold); font-family:var(--font-mono); margin-top:-4px; }
    .field input.money, .field .readonly-money{ font-family:var(--font-mono); }
    .field textarea{ resize:vertical; min-height:36px; font-size:12px; }
    .readonly-money{
      background:rgba(0,0,0,0.12); border:1px dashed var(--border-soft); border-radius:var(--radius-sm);
      padding:7px 9px; font-size:13px; font-weight:600; font-variant-numeric:tabular-nums;
    }
    .readonly-money.is-owed{ color:var(--red-bright); border-color:rgba(225,75,65,0.4); }
    .readonly-money.is-paid{ color:var(--green); border-color:rgba(127,184,138,0.4); }
    .payment-note{
      margin-top:6px; border:1px solid rgba(127,184,138,0.35); background:var(--green-soft);
      color:var(--green); border-radius:var(--radius-sm); padding:7px 9px; font-size:11.5px;
      line-height:1.35; font-weight:600;
    }
    .payment-note:empty{ display:none; }
    .full-payment-indicator{
      border:1px solid rgba(219,170,110,0.42); background:var(--gold-soft);
      color:var(--gold-bright); border-radius:var(--radius-sm); padding:8px 10px;
      font-family:var(--font-mono); font-size:11px; letter-spacing:.03em;
    }
    .full-payment-indicator strong{ color:var(--ink); }
    .payment-history{
      margin-top:8px; border:1px solid var(--border-soft); background:rgba(0,0,0,0.16);
      border-radius:var(--radius-sm); overflow:hidden;
    }
    .payment-history-head{
      display:flex; justify-content:space-between; align-items:center; gap:10px;
      padding:7px 9px; border-bottom:1px solid var(--border-soft);
      font-family:var(--font-mono); font-size:10px; letter-spacing:.07em; text-transform:uppercase;
      color:var(--ink-faint); background:rgba(255,255,255,0.02);
    }
    .payment-history-row{
      display:grid; grid-template-columns:1fr auto; gap:10px; align-items:center;
      padding:9px 11px; border-bottom:1px solid var(--border-soft);
      transition:background .15s ease;
    }
    .payment-history-row:hover{ background:rgba(255,255,255,0.025); }
    .payment-history-row:last-of-type{ border-bottom:none; }
    .payment-history-label{ font-size:12px; font-weight:700; color:var(--ink); }
    .payment-history-date{ font-size:11px; color:var(--ink-faint); margin-top:2px; }
    .payment-history-amount{ font-family:var(--font-mono); font-size:13px; font-weight:700; color:var(--gold); white-space:nowrap; font-variant-numeric:tabular-nums; }
    .payment-history-amount.is-pelunasan{ color:var(--green); }
    .payment-history-foot{
      display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap;
      padding:7px 9px; background:rgba(0,0,0,0.22);
      font-size:11px; color:var(--ink-dim); border-top:1px solid var(--border-soft);
    }
    .payment-history-foot strong{ color:var(--ink); font-family:var(--font-mono); }
    .payment-history-wrap:empty{ display:none; }

    .card-link-row{
      display:flex; justify-content:flex-start; align-items:center; gap:6px; margin:8px 0 5px; flex-wrap:wrap;
    }
    .card-link-row:empty{ display:none; }
    .card-link-row [hidden]{ display:none !important; }
    .invoice-action-row{ display:flex; justify-content:flex-start; margin:1px 0 7px; }
    .invoice-action-row[hidden]{ display:none !important; }
    .item-card.is-readonly .optional-link-field.is-empty,
    .item-card.is-readonly .optional-date-field.is-empty{ display:none; }
    .card-bottom{ display:flex; justify-content:space-between; align-items:center; gap:10px; margin-top:3px; }
    .card-actions{ display:flex; gap:8px; }
    .btn-link-transaksi, .btn-invoice, .btn-lunas, .btn-edit, .btn-delete, .btn-save, .btn-cancel{
      font-size:11.5px; padding:6.5px 11px; border-radius:8px; font-weight:700; cursor:pointer;
      transition:all .16s var(--ease);
    }
    .btn-link-transaksi{
      border:1px solid var(--gold); background:var(--gold-soft); color:var(--gold); text-decoration:none;
      max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; display:inline-flex; align-items:center;
    }
    .btn-link-transaksi:hover{ border-color:var(--gold); color:var(--ink); background:rgba(219,170,110,0.24); transform:translateY(-1px); }
    .btn-link-transaksi.disabled, .btn-link-transaksi:disabled{ opacity:.45; cursor:default; pointer-events:none; }
    .btn-invoice{
      border:1px solid rgba(219,170,110,.72); background:linear-gradient(180deg, rgba(219,170,110,.20), rgba(219,170,110,.08));
      color:var(--gold-bright); display:inline-flex; align-items:center; gap:6px;
    }
    .btn-invoice:hover{ border-color:var(--gold-bright); color:var(--ink); background:rgba(219,170,110,.26); transform:translateY(-1px); }
    .btn-lunas{ border:1px solid var(--green); background:var(--green-soft); color:var(--green); }
    .btn-lunas:hover{ border-color:var(--green); color:var(--ink); background:rgba(127,184,138,0.26); transform:translateY(-1px); }
    .btn-edit{ border:1px solid var(--border); background:var(--bg-input); color:var(--ink); }
    .btn-edit:hover{ border-color:var(--gold); color:var(--gold); transform:translateY(-1px); }
    .btn-delete{ border:1px solid var(--red); background:var(--red-soft); color:var(--red-bright); }
    .btn-delete:hover{ border-color:var(--red-bright); color:var(--ink); background:rgba(225,75,65,0.26); transform:translateY(-1px); }
    .btn-save{ border:1px solid var(--gold); background:linear-gradient(180deg, var(--gold-bright), var(--gold)); color:#241811; }
    .btn-save:hover{ box-shadow:0 8px 18px rgba(219,170,110,0.32); transform:translateY(-1px); }
    .btn-cancel{ border:1px solid var(--border); background:transparent; color:var(--ink-dim); }
    .btn-cancel:hover{ border-color:var(--ink-faint); color:var(--ink); }
    .btn-save:disabled, .btn-link-transaksi:disabled, .btn-invoice:disabled, .btn-lunas:disabled, .btn-edit:disabled, .btn-delete:disabled, .btn-cancel:disabled{ opacity:.5; cursor:default; transform:none; }
    .btn-save.saved{ background:linear-gradient(180deg, var(--green-bright), var(--green)); border-color:var(--green); color:#12241a; }
    .card-actions [hidden]{ display:none !important; }
    .last-update{ font-size:10.5px; color:var(--ink-faint); font-family:var(--font-mono); }

    /* ---------- MODAL BUAT BARU / LUNAS ---------- */
    .modal-backdrop{
      position:fixed; inset:0; background:rgba(9,6,7,.82); z-index:90;
      display:flex; align-items:center; justify-content:center; padding:22px;
      backdrop-filter:blur(3px); animation:overlayIn .18s ease both;
    }
    @keyframes overlayIn{ from{ opacity:0; } to{ opacity:1; } }
    .modal-backdrop[hidden]{ display:none !important; }
    .modal-card{
      width:min(860px, 100%); max-width:100%; max-height:92vh; overflow:auto;
      background:linear-gradient(165deg, var(--bg-elevated), #1B1116);
      border:1px solid var(--border); border-radius:20px; box-shadow:0 30px 80px rgba(0,0,0,.6);
      animation:modalIn .25s var(--ease) both;
    }
    @keyframes modalIn{ from{ opacity:0; transform:translateY(16px) scale(.98); } to{ opacity:1; transform:translateY(0) scale(1); } }
    .modal-head{
      display:flex; justify-content:space-between; align-items:flex-start; gap:16px;
      padding:23px 25px 15px; border-bottom:1px solid var(--border-soft);
    }
    .modal-head h2{ font-family:var(--font-display); margin:0; font-size:25px; }
    .modal-head p{ margin:6px 0 0; color:var(--ink-dim); font-size:13px; }
    .modal-head code{ background:rgba(219,170,110,0.14); color:var(--gold); padding:1px 6px; border-radius:4px; font-family:var(--font-mono); font-size:12px; }
    .modal-body{ padding:21px 25px 23px; }
    .modal-actions{ display:flex; justify-content:flex-end; gap:10px; margin-top:20px; }
    .modal-close{
      border:1px solid var(--border); background:var(--bg-input); color:var(--ink);
      border-radius:999px; width:34px; height:34px; cursor:pointer; font-size:18px;
      transition:all .16s ease; flex-shrink:0;
    }
    .modal-close:hover{ border-color:var(--red-bright); color:var(--red-bright); transform:rotate(90deg); }
    .sisa-preview{
      background:rgba(0,0,0,0.14); border:1px dashed var(--border-soft); border-radius:var(--radius-sm);
      padding:10px 11px; font-family:var(--font-mono); font-weight:700; color:var(--gold);
    }

    /* ---------- STATES ---------- */
    .empty-state, .loading-state, .error-state{
      text-align:center; padding:72px 20px; color:var(--ink-dim);
      background:linear-gradient(165deg, var(--bg-elevated), transparent);
      border:1px solid var(--border-soft); border-radius:var(--radius);
    }
    .empty-state .icon, .loading-state .icon{
      font-size:34px; margin-bottom:14px; display:inline-flex; align-items:center; justify-content:center;
      width:64px; height:64px; border-radius:50%; background:var(--gold-soft);
    }
    .loading-state .icon{ animation:spin 1s linear infinite; }
    .error-state{ color:var(--red-bright); border-color:rgba(225,75,65,0.3); }
    .error-state code{ background:rgba(225,75,65,0.12); padding:2px 7px; border-radius:5px; font-size:12px; }

    /* ---------- TOAST ---------- */
    #toast{
      position:fixed; bottom:26px; left:50%; transform:translateX(-50%) translateY(24px);
      background:linear-gradient(165deg, var(--bg-elevated), #1B1116);
      border:1px solid var(--border); color:var(--ink);
      padding:13px 22px; border-radius:999px; font-size:13px; font-weight:600;
      opacity:0; pointer-events:none; transition:all .3s var(--ease); z-index:99; box-shadow:var(--shadow-lg);
    }
    #toast.show{ opacity:1; transform:translateX(-50%) translateY(0); }
    #toast.error{ border-color:var(--red); color:var(--red-bright); box-shadow:0 20px 44px rgba(225,75,65,0.22); }
    #toast.success{ border-color:var(--green); color:var(--green); box-shadow:0 20px 44px rgba(127,184,138,0.2); }

    @media (max-width: 1180px){
      .summary-row{ grid-template-columns:1fr 1fr; }
      .redcard-hero{ grid-column:1 / -1; }
    }
    @media (max-width: 900px){
      body{ padding:22px 16px 54px; }
      .header{ flex-direction:column; align-items:flex-start; }
      .header-actions-panel{ align-items:flex-start; width:100%; }
      .header-actions{ width:100%; }
      .header-actions .btn{ flex:1 1 150px; justify-content:center; }
      .refresh-meta{ text-align:left; }
      .filter-row{ align-items:stretch; }
      .search-box{ width:100%; min-width:0; }
      .modal-backdrop{ align-items:flex-start; padding:14px; overflow:auto; }
      .modal-card{ max-height:none; }
    }
    @media (max-width: 680px){
      .summary-row{ grid-template-columns:1fr; }
      .redcard-hero{ flex-direction:column; padding:19px 19px; }
      .redcard-hero::before, .redcard-hero::after, .redcard-hero .stub-divider{ display:none; }
      .redcard-hero .redcard-count{ padding-left:0; min-width:0; display:flex; align-items:center; gap:8px; text-align:left; }
      .redcard-hero .redcard-count .num{ font-size:26px; }
      .redcard-hero .redcard-count .lbl{ margin-top:0; }
      .unpaid-summary-row{ grid-template-columns:1fr 1fr; gap:4px 10px; }
      .unpaid-summary-date{ grid-column:1 / 2; }
      .unpaid-summary-name{ grid-column:1 / -1; white-space:normal; }
      .unpaid-summary-dp{ grid-column:1 / 2; }
      .unpaid-summary-amount{ grid-column:2 / 3; justify-self:end; }
    }
    @media (max-width: 560px){
      .field-grid{ grid-template-columns:1fr; }
      .card-grid{ grid-template-columns:1fr; }
      .header h1{ font-size:28px; }
      .toolbar{ padding:14px; }
      .chip-row{ flex-wrap:nowrap; overflow-x:auto; padding-bottom:4px; }
      .chip{ flex:0 0 auto; }

      /* Mobile hardening: tombol Invoice PDF selalu terlihat dekat judul kartu. */
      .item-card{ width:100%; min-width:0; overflow:visible; }
      .item-card > .card-top{ order:0; }
      .item-card > .card-title{ order:1; }
      .item-card > .invoice-action-row{ order:2; }
      .item-card > .edit-hint{ order:3; }
      .item-card > .field-grid{ order:4; }
      .item-card > .card-link-row{ order:5; }
      .item-card > .card-bottom{ order:6; }
      .invoice-action-row{
        display:flex;
        width:100%;
        margin:4px 0 10px;
        position:relative;
        z-index:2;
      }
      .invoice-action-row .btn-invoice{
        display:flex;
        width:100%;
        min-width:0;
        min-height:46px;
        padding:11px 14px;
        align-items:center;
        justify-content:center;
        text-align:center;
        white-space:normal;
        line-height:1.25;
        font-size:13px;
        border-radius:10px;
        touch-action:manipulation;
        -webkit-tap-highlight-color:transparent;
      }
      .invoice-action-row .btn-invoice:active{ transform:scale(.985); }

      .card-bottom{ align-items:flex-start; flex-direction:column; }
      .card-actions{ width:100%; flex-wrap:wrap; }
      .card-actions button, .card-actions a{ flex:1 1 auto; text-align:center; justify-content:center; min-height:42px; }
      .field input, .field textarea, .field select, .search-box input{ font-size:16px; }
      .modal-head, .modal-body{ padding-left:16px; padding-right:16px; }
    }
    @media (max-width: 380px){
      body{ padding-left:10px; padding-right:10px; }
      .stat-card{ padding:15px 14px; }
      .item-card{ padding:11px; }
      .unpaid-summary-row{ grid-template-columns:1fr; }
      .unpaid-summary-amount{ justify-self:start; }
    }
    @media (prefers-reduced-motion: reduce){
      *{ animation:none !important; transition:none !important; }
    }


    /* ========================================================================
       TABLE VIEW — vendor cards converted into professional ordered rows.
       Existing action classes/selectors are retained to preserve all behavior.
       ======================================================================== */
    .sr-only{
      position:absolute !important; width:1px !important; height:1px !important;
      padding:0 !important; margin:-1px !important; overflow:hidden !important;
      clip:rect(0,0,0,0) !important; white-space:nowrap !important; border:0 !important;
    }

    .vendor-table-shell{
      width:100%; overflow:auto; overscroll-behavior-inline:contain;
      border:1px solid var(--border-soft); border-radius:12px;
      background:linear-gradient(165deg, rgba(39,26,32,.96), rgba(24,15,19,.98));
      box-shadow:var(--shadow-sm); scrollbar-gutter:stable;
    }
    .vendor-table{
      width:100%; min-width:1010px; border-collapse:separate; border-spacing:0;
      table-layout:fixed; color:var(--ink); font-size:10.5px;
    }
    .vendor-table caption{ text-align:left; }
    .vendor-table thead{ position:relative; z-index:4; }
    .vendor-table thead th{
      position:sticky; top:0; z-index:4;
      padding:8px 7px; text-align:left; vertical-align:middle;
      font-family:var(--font-mono); font-size:8px; line-height:1.2;
      letter-spacing:.075em; text-transform:uppercase; color:var(--ink-dim);
      background:linear-gradient(180deg, #2B1C22 0%, #21151A 100%);
      border-bottom:1px solid var(--border); white-space:nowrap;
      box-shadow:0 1px 0 rgba(255,255,255,.025) inset;
    }
    .vendor-table thead th:first-child{ border-top-left-radius:15px; }
    .vendor-table thead th:last-child{ border-top-right-radius:15px; }
    .vendor-table .col-no{ width:40px; text-align:center; }
    .vendor-table .col-vendor{ width:220px; }
    .vendor-table .col-category{ width:104px; }
    .vendor-table .col-date{ width:96px; }
    .vendor-table .col-money{ width:106px; text-align:right; }
    .vendor-table .col-status{ width:92px; }
    .vendor-table .col-action{ width:160px; text-align:right; }

    /* tbody keeps the existing .item-card API contract. */
    .vendor-table .item-card{
      display:table-row-group; width:auto; padding:0; gap:0; border:0;
      border-radius:0; background:transparent; box-shadow:none;
      opacity:1; transform:none; animation:none; overflow:visible;
    }
    .vendor-table .item-card:hover,
    .vendor-table .item-card.is-editing{ transform:none; box-shadow:none; border:0; }
    .vendor-table .item-card.status-abai{ opacity:.62; }

    .vendor-row > td{
      position:relative; padding:8px 7px; vertical-align:middle;
      background:rgba(39,26,32,.72); border-bottom:1px solid var(--border-soft);
      transition:background .16s ease, box-shadow .16s ease;
      word-break:break-word;
    }
    .item-card:nth-of-type(even) .vendor-row > td{ background:rgba(31,20,25,.76); }
    .item-card:hover .vendor-row > td{ background:rgba(51,34,41,.94); }
    .item-card.is-editing .vendor-row > td{
      background:rgba(55,37,44,.98); border-bottom-color:rgba(219,170,110,.34);
    }
    .item-card.status-belum .vendor-row > td:first-child{ box-shadow:inset 4px 0 0 var(--red); }
    .item-card.status-lunas .vendor-row > td:first-child{ box-shadow:inset 4px 0 0 var(--green); }
    .item-card.status-perlu .vendor-row > td:first-child{ box-shadow:inset 4px 0 0 var(--gold); }
    .item-card.status-abai .vendor-row > td:first-child{ box-shadow:inset 4px 0 0 var(--ink-faint); }

    .row-number{
      display:inline-flex; width:22px; height:22px; align-items:center; justify-content:center;
      border:1px solid var(--border-soft); border-radius:6px; color:var(--ink-dim);
      background:rgba(0,0,0,.15); font-family:var(--font-mono); font-size:9px; font-weight:700;
      font-variant-numeric:tabular-nums;
    }
    .vendor-main-cell{ min-width:0; }
    .vendor-title-line{ display:flex; align-items:flex-start; gap:8px; min-width:0; }
    .vendor-table .card-title{
      margin:0; font-family:var(--font-display); font-size:12.5px; line-height:1.22;
      font-weight:600; color:var(--ink); overflow:hidden; text-overflow:ellipsis;
    }
    .vendor-subtitle{
      margin-top:2px; color:var(--gold-bright); font-size:9.5px; font-weight:700;
      overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
    }
    .vendor-meta-line{
      display:flex; flex-wrap:wrap; gap:3px 7px; margin-top:3px;
      color:var(--ink-faint); font-family:var(--font-mono); font-size:8px;
    }
    .vendor-meta-line span{ display:inline-flex; align-items:center; gap:4px; }
    .vendor-proof-links{ display:flex; flex-wrap:wrap; gap:4px; margin-top:4px; }
    .vendor-proof-links:empty{ display:none; }
    .vendor-proof-links .btn-link-transaksi{
      max-width:92px; padding:3px 5px; border-radius:5px; font-size:8px;
      line-height:1.1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
    }

    .table-cell-center{ text-align:center; }
    .table-cell-money{ text-align:right; font-family:var(--font-mono); font-variant-numeric:tabular-nums; }
    .table-money-main{ display:block; color:var(--ink); font-size:10.5px; font-weight:700; white-space:nowrap; }
    .table-money-main.is-owed{ color:var(--red-bright); }
    .table-money-main.is-paid{ color:var(--green-bright); }
    .table-cell-sub{
      display:block; margin-top:2px; color:var(--ink-faint); font-family:var(--font-body);
      font-size:7.8px; line-height:1.2; white-space:normal;
    }
    .table-date-main{ display:block; color:var(--ink); font-weight:700; line-height:1.35; }
    .table-date-main.is-empty{ color:var(--ink-faint); font-weight:500; }
    .vendor-table .badge{ padding:3px 6px; font-size:7.4px; line-height:1.15; white-space:normal; text-align:center; }
    .vendor-table .status-pill{ padding:3.5px 6px; font-size:7.4px; justify-content:center; }
    .vendor-table .readonly-money{
      display:inline; padding:0; border:0; border-radius:0; background:transparent;
      font-size:10.5px; font-weight:800; white-space:nowrap;
    }

    .table-actions-cell{ text-align:right; }
    .table-actions{
      display:flex; justify-content:flex-end; align-items:center; flex-wrap:wrap; gap:3px;
    }
    .table-actions .btn-invoice,
    .table-actions .btn-lunas,
    .table-actions .btn-edit,
    .table-actions .btn-delete,
    .table-actions .btn-save,
    .table-actions .btn-cancel{
      padding:4px 6px; border-radius:6px; font-size:8.2px; line-height:1.1;
      min-height:23px; white-space:nowrap;
    }
    .table-actions .btn-invoice{ flex:1 1 100%; justify-content:center; }
    .table-actions-cell .last-update{
      display:block; margin-top:4px; text-align:right; font-size:7.5px; line-height:1.2;
    }

    .vendor-detail-row{ display:none; }
    .item-card.is-editing .vendor-detail-row{ display:table-row; }
    .vendor-detail-row > td{
      padding:0; background:linear-gradient(180deg, rgba(42,28,34,.98), rgba(26,17,21,.98));
      border-bottom:1px solid rgba(219,170,110,.35);
    }
    .vendor-edit-panel{
      padding:13px 15px 15px; border-left:3px solid var(--gold);
      box-shadow:inset 0 10px 24px rgba(0,0,0,.12);
    }
    .vendor-edit-panel .edit-hint{
      display:flex; align-items:center; gap:6px; margin:0 0 10px; padding:7px 9px;
      border:1px solid rgba(219,170,110,.32); border-radius:9px;
      background:var(--gold-soft); color:var(--gold-bright); line-height:1.4;
    }
    .vendor-edit-panel .field-grid{ grid-template-columns:repeat(4, minmax(0,1fr)); gap:7px; }
    .vendor-edit-panel .field.span2{ grid-column:span 2; }
    .vendor-edit-panel .field.span4{ grid-column:1 / -1; }
    .vendor-edit-panel .payment-history-wrap,
    .vendor-edit-panel .payment-note{ margin-top:7px; }

    .table-summary-note{
      display:flex; justify-content:space-between; gap:12px; align-items:center;
      margin:7px 2px 0; color:var(--ink-faint); font-size:9px;
    }
    .table-summary-note strong{ color:var(--ink-dim); font-family:var(--font-mono); }

    .vendor-edit-panel .field label{ font-size:8.5px; }
    .vendor-edit-panel .field input,
    .vendor-edit-panel .field textarea,
    .vendor-edit-panel .field select{ padding:6px 7px; font-size:10.5px; }
    .vendor-edit-panel .money-prefix{ font-size:11px; min-width:26px; padding-left:7px; }
    .vendor-edit-panel .payment-history-row{ padding:7px 9px; }

    .item-card.just-created .vendor-row > td{
      animation:tableRowPulse 1.55s var(--ease) both;
    }
    @keyframes tableRowPulse{
      0%{ background:rgba(219,170,110,.28); box-shadow:inset 0 0 0 1px rgba(219,170,110,.62); }
      100%{ background:rgba(39,26,32,.72); box-shadow:none; }
    }

    @media (max-width: 900px){
      .vendor-table-shell{ border-radius:13px; }
      .vendor-table{ min-width:980px; }
      .vendor-edit-panel .field-grid{ grid-template-columns:repeat(2, minmax(0,1fr)); }
      .vendor-edit-panel .field.span2{ grid-column:span 2; }
      .vendor-edit-panel .field.span4{ grid-column:1 / -1; }
    }
    @media (max-width: 560px){
      .vendor-table{ min-width:940px; }
      .vendor-row > td{ padding:7px 6px; }
      .vendor-edit-panel{ padding:11px 10px 13px; }
      .vendor-edit-panel .field-grid{ grid-template-columns:1fr 1fr; }
      .vendor-edit-panel .field input,
      .vendor-edit-panel .field textarea,
      .vendor-edit-panel .field select{ font-size:16px; }
      .table-summary-note{ align-items:flex-start; flex-direction:column; }
    }

    /* Compact monthly dashboard navigation and section headers. */
    .toolbar{ gap:10px; padding:12px 14px; margin-bottom:16px; }
    .tab-row{ gap:5px; padding-bottom:1px; }
    .tab{
      padding:6px 10px; font-size:9px; letter-spacing:.025em;
      border-radius:7px; box-shadow:none;
    }
    .tab.active{ box-shadow:0 5px 12px rgba(219,170,110,.22); }
    .filter-row{ gap:9px; }
    .chip-row{ gap:5px; }
    .chip{ padding:5.5px 9px; font-size:9.5px; gap:5px; border-radius:7px; }
    .chip .dot{ width:5px; height:5px; }
    .search-box{ padding:7px 11px; min-width:210px; }
    .search-box input{ font-size:11px; }

    @media (max-width: 700px){
      .month-heading{ align-items:flex-start; flex-direction:column; gap:5px; padding:7px 8px; }
      .month-heading .month-meta{ width:100%; justify-content:flex-start; }
      .month-heading h2{ font-size:13px; }
      .month-count{ font-size:7.5px; }
      .toolbar{ padding:10px; }
      .filter-row{ align-items:stretch; }
      .search-box{ width:100%; min-width:0; }
      .search-box input{ font-size:16px; }
    }

  </style>
</head>
<body>

  <script>
    // Adaptor kompatibilitas Google Apps Script -> Laravel JSON endpoint.
    (function(){
      var endpointBase = @json(url('/apps-script'));
      var csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');

      function makeRunner(){
        var successHandler = function(){};
        var failureHandler = function(err){ console.error(err); };
        var proxy = new Proxy({}, {
          get: function(_, prop){
            if (prop === 'withSuccessHandler') {
              return function(handler){ successHandler = typeof handler === 'function' ? handler : successHandler; return proxy; };
            }
            if (prop === 'withFailureHandler') {
              return function(handler){ failureHandler = typeof handler === 'function' ? handler : failureHandler; return proxy; };
            }
            return function(){
              var args = Array.prototype.slice.call(arguments);
              fetch(endpointBase + '/' + encodeURIComponent(String(prop)), {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                  'Accept': 'application/json',
                  'Content-Type': 'application/json',
                  'X-CSRF-TOKEN': csrfToken,
                  'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify({ args: args })
              })
              .then(function(response){
                return response.json().catch(function(){ return {}; }).then(function(data){
                  if (!response.ok) throw new Error(data.error || ('HTTP ' + response.status));
                  return data;
                });
              })
              .then(successHandler)
              .catch(failureHandler);
            };
          }
        });
        return proxy;
      }

      window.google = window.google || {};
      window.google.script = window.google.script || {};
      Object.defineProperty(window.google.script, 'run', { configurable:true, get:makeRunner });
    })();
  </script>

  <div class="header">
    <div>
      <p class="header-eyebrow">Studio Ledger · Vendor Settlement</p>
      <h1>Dashboard Pelunasan Vendor</h1>
      <p></p>
    </div>
    <div class="header-actions-panel">
      <div class="header-actions">
        <button class="btn primary" id="btnNew">➕ <span>Buat Baru</span></button>
        <button class="btn" id="btnSync">🔄 <span>Refresh</span></button>
        <button class="btn save-dashboard" id="btnSaveDashboard">💾 <span>Save</span></button>
      </div>
      <div class="refresh-meta" id="refreshMeta">Memuat waktu…</div>
    </div>
  </div>

  <div class="summary-row" id="summaryRow">
    <!-- diisi oleh JS -->
  </div>

  <div class="toolbar">
    <div class="tab-row" id="tabRow"></div>
    <div class="filter-row">
      <div class="chip-row" id="chipRow"></div>
      <div class="search-box">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input type="text" id="searchInput" aria-label="Cari data vendor" placeholder="Cari vendor, judul, kategori, atau tanggal event…">
      </div>
    </div>
  </div>

  <div id="content">
    <div class="loading-state">
      <span class="icon">⏳</span>
      Memuat data vendor dari database Pelunasan…
    </div>
  </div>


  <div class="modal-backdrop" id="newItemModal" hidden>
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="newItemTitle">
      <div class="modal-head">
        <div>
          <p class="header-eyebrow">Input Manual</p>
          <h2 id="newItemTitle">Buat Item Pelunasan Baru</h2>
          <p>Gunakan form ini untuk membuat rekap baru. Saat disimpan, data langsung masuk ke sheet <code>Pelunasan</code> dan tampil kembali di dashboard.</p>
        </div>
        <button class="modal-close" id="btnCloseNew" aria-label="Tutup">×</button>
      </div>
      <div class="modal-body">
        <div class="field-grid">
          <div class="field"><label>Bulan</label><select id="newBulan">
            <option value="JANUARI">JANUARI</option><option value="FEBRUARI">FEBRUARI</option><option value="MARET">MARET</option><option value="APRIL">APRIL</option><option value="MEI">MEI</option><option value="JUNI">JUNI</option><option value="JULI">JULI</option><option value="AGUSTUS">AGUSTUS</option><option value="SEPTEMBER">SEPTEMBER</option><option value="OKTOBER">OKTOBER</option><option value="NOVEMBER">NOVEMBER</option><option value="DESEMBER">DESEMBER</option>
          </select></div>
          <div class="field"><label>Tahun</label><input type="number" id="newTahun" placeholder="2026"></div>
          <div class="field"><label>Tanggal Transaksi</label><input type="text" id="newTanggalTransaksi" placeholder="cth: 7 Jan 2026"></div>
          <div class="field"><label>Tanggal DP</label><input type="text" id="newTanggalDp" placeholder="cth: 7 Jan 2026"></div>
          <div class="field"><label>Tanggal Event</label><input type="text" id="newTanggalEvent" placeholder="cth: 27 Jan 2026"></div>
          <div class="field"><label>Kategori</label><select id="newKategori">
            <option value="MODEL">MODEL</option>
            <option value="HAIRDO">HAIRDO</option>
            <option value="HIJAB DO">HIJAB DO</option>
            <option value="CONTENT CREATOR">CONTENT CREATOR</option>
            <option value="ASISTEN MAKE UP">ASISTEN MAKE UP</option>
            <option value="MANUAL">MANUAL</option>
          </select></div>
          <div class="field"><label>Grup</label><input type="text" id="newGrup" placeholder="cth: CLASS / HAIRDO / HIJAB DO / WEDDING"></div>
          <div class="field"><label>Nama Vendor / Model</label><input type="text" id="newVendor" placeholder="cth: Rebecca / Tatiya Sucitta"></div>
          <div class="field"><label>DP Dibayar (Rp)</label><div class="money-control"><span class="money-prefix">Rp</span><input type="number" id="newDp" class="money" value="0"></div></div>
          <div class="field"><label>Total Rate (Rp)</label><div class="money-control"><span class="money-prefix">Rp</span><input type="number" id="newRate" class="money" value="0"></div></div>
          <div class="field"><label>Sisa Otomatis</label><div class="sisa-preview" id="newSisaPreview">Rp0</div></div>
          <div class="field"><label>Tanggal Pelunasan</label><input type="text" id="newTanggalPelunasan" placeholder="isi jika sudah lunas"></div>
          <div class="field"><label>Total Uang Pelunasan (Rp)</label><div class="money-control"><span class="money-prefix">Rp</span><input type="number" id="newTotalUangPelunasan" class="money" value="0"></div></div>
          <div class="field"><label>Metode Pembayaran</label><input type="text" id="newPaymentMethod" value="Transfer Bank BCA" placeholder="cth: Transfer Bank BCA / Tunai"></div>
          <div class="field"><label>Link DP</label><input type="url" id="newLinkDp" placeholder="paste link bukti DP"></div>
          <div class="field"><label>Link Pelunasan</label><input type="url" id="newLinkPelunasan" placeholder="paste link bukti pelunasan"></div>
          <div class="field span2"><label>Deskripsi</label><textarea id="newDeskripsi" placeholder="cth: MODEL REBECCA (DP MODEL VIP CLASS 27 JAN 26)"></textarea></div>
          <div class="field span2"><label>Judul Kartu Vendor</label><input type="text" id="newJudulKartu" placeholder="cth: Sewa Assistant Make Up Candra / Invoice Candra Juli 2026"></div>
          <div class="field span2"><label>Catatan</label><textarea id="newCatatan" placeholder="cth: pelunasan H-3 sebelum acara"></textarea></div>
        </div>
        <div class="modal-actions">
          <button class="btn-cancel" id="btnCancelNew">Batal</button>
          <button class="btn-save" id="btnSaveNew">Simpan ke Pelunasan</button>
        </div>
      </div>
    </div>
  </div>

  <div class="modal-backdrop" id="lunasModal" hidden>
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="lunasTitle">
      <div class="modal-head">
        <div>
          <h2 id="lunasTitle">Tandai Lunas</h2>
          <p>Isi tanggal pelunasan dan total uang pelunasan. Setelah disimpan, status item berubah menjadi LUNAS.</p>
        </div>
        <button class="modal-close" id="btnCloseLunas" aria-label="Tutup">×</button>
      </div>
      <div class="modal-body">
        <input type="hidden" id="lunasItemId">
        <div class="field-grid">
          <div class="field span2"><label>Vendor / Deskripsi</label><div class="sisa-preview" id="lunasItemLabel">-</div></div>
          <div class="field"><label>Tanggal Pelunasan</label><input type="text" id="lunasTanggalPelunasan" placeholder="cth: 6 Jul 2026"></div>
          <div class="field"><label>Total Uang Pelunasan (Rp)</label><div class="money-control"><span class="money-prefix">Rp</span><input type="number" id="lunasTotalUangPelunasan" class="money" value="0"></div></div>
          <div class="field span2"><label>Metode Pembayaran</label><input type="text" id="lunasPaymentMethod" value="Transfer Bank BCA" placeholder="cth: Transfer Bank BCA / Tunai"></div>
          <div class="field span2"><label>Sisa Sebelum Lunas</label><div class="sisa-preview" id="lunasSisaPreview">Rp0</div></div>
        </div>
        <div class="modal-actions">
          <button class="btn-cancel" id="btnCancelLunas">Batal</button>
          <button class="btn-save" id="btnSaveLunas">Simpan Lunas</button>
        </div>
      </div>
    </div>
  </div>

  <div id="toast"></div>

  <script>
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
        '<div class="loading-state"><span class="icon">⏳</span>Memuat kartu manual dari database Pelunasan…</div>';

      if (typeof google === 'undefined' || !google.script || !google.script.run) {
        STATE.items = [];
        STATE.meta = { syncError: 'Dashboard ini hanya berjalan di dalam aplikasi Laravel lokal ter-deploy.' };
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
            showToast('Data Pelunasan tetap dimuat. Catatan sistem: ' + STATE.meta.syncError, 'error');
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
        showToast('Dashboard harus dibuka dari aplikasi Laravel lokal.', 'error');
        return;
      }
      var item = findItemById(id);
      if (!item) {
        showToast('Item tidak ditemukan.', 'error');
        return;
      }
      var label = getCardTitle(item) || item.namaVendor || item.id;
      var ok = window.confirm('Hapus item ini dari database Pelunasan?\n\n' + label + '\n\nAksi ini tidak bisa dibatalkan dari dashboard.');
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
          showToast('Item berhasil dihapus dari database Pelunasan.', 'success');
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
      showToast('Form baru siap. Setelah disimpan, data langsung masuk ke database Pelunasan dan dashboard.', 'success');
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
        showToast('Dashboard harus dibuka dari aplikasi Laravel lokal.', 'error');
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
          showToast('Item baru sudah tersimpan di database Pelunasan dan dashboard.', 'success');
        })
        .withFailureHandler(function(){
          if (createdItem) STATE.items.unshift(normalizeItem(createdItem));
          focusMonthForItem(createdItem);
          closeNewModal();
          renderAll();
          highlightCreatedItem(createdId);
          showToast('Item tersimpan di database Pelunasan. Dashboard diperbarui dari data item baru.', 'success');
        })
        .getDashboardDataFast(true);
    }

    function saveNewItem(){
      if (typeof google === 'undefined' || !google.script || !google.script.run) {
        showToast('Dashboard harus dibuka dari aplikasi Laravel lokal.', 'error');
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
          btn.textContent = 'Simpan ke Pelunasan';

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
          btn.textContent = 'Simpan ke Pelunasan';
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
        }),
        meta: STATE.meta || {}
      };
    }

    function saveDashboardSnapshot(){
      var btn = document.getElementById('btnSaveDashboard');
      if (typeof google === 'undefined' || !google.script || !google.script.run) {
        showToast('Dashboard harus dibuka dari aplikasi Laravel lokal.', 'error');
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
            showToast(res && res.error ? res.error : 'Gagal menyimpan ke Pelunasan.', 'error');
            return;
          }

          showToast('Dashboard tersimpan ke database Pelunasan · ' + (res.rowCount || 0) + ' kartu.', 'success');
        })
        .withFailureHandler(function(err){
          btn.disabled = false;
          btn.innerHTML = '💾 <span>Save</span>';
          showToast('Gagal save ke Pelunasan: ' + (err && err.message ? err.message : err), 'error');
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
        showToast('Dashboard harus dibuka dari aplikasi Laravel lokal.', 'error');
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
            showToast('Dashboard sudah diperbarui dari database Pelunasan.', 'success');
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
    loadData();
  </script>
</body>
</html>