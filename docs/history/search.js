const notes = [
    '1900–2026｜依原始標年。按名稱回查 Wikidata。現代地名不表示當年主權；標示「⚠ 標年待核」者為原始資料錯置。',
    'COW 4.0 至 2007｜一列為一國參戰紀錄，同編號屬同一戰爭。年份按兩段參戰期間篩選。2008 年後戰爭請查「關鍵補編」。',
    'UCDP 1946–2025｜按衝突與年份記錄，戰爭級指當年戰鬥死亡至少 1,000 人。編號只在本表適用。',
    'COW 4.1 至 2012｜以成員期間篩選，含早於 1900 年成立的同盟。未列終年僅計至資料截止。2013 年後同盟變動請查「關鍵補編」。',
    'PA-X 1990–2025 選錄｜點選編號查看內容與參與方。主題代表文件提及，不能由標籤認定簽署或履行。限非商業研究。1990 前條約請查「關鍵補編」。',
    'V-Dem / OWID 1900–2025｜同一實體連續同類年份合併。部分早期值借用當年所屬政權，不能視為獨立建國日期。',
    '關鍵補編 1900–2027 元旦｜人工編撰索引，補足 1900–1989 條約、2008–2026 戰爭、2013–2026 同盟變動與重大政體／修憲／主權轉折。'
];
const alias = {
    臺灣:'taiwan|formosa|taiwan strait|臺灣|台灣',
    台灣:'taiwan|formosa|taiwan strait|臺灣|台灣',
    中國:'china|chinese|中華人民共和國|清廷|中華民國|中國',
    日本:'japan|japanese|日本',
    俄羅斯:'russia|russian|俄羅斯|俄國',
    俄國:'russia|russian|俄羅斯|俄國',
    蘇聯:'soviet|ussr|蘇聯',
    半島:'korea|korean|半島|朝鮮',
    韓國:'south korea|korea, south|republic of korea|韓國|南韓',
    南韓:'south korea|korea, south|republic of korea|韓國|南韓',
    北韓:'north korea|korea, north|dprk|北韓|朝鮮',
    美國:'united states|usa|美國',
    烏克蘭:'ukrain|烏克蘭',
    古巴:'cuba|古巴',
    委內瑞拉:'venezuela|委內瑞拉',
    伊朗:'iran|persia|伊朗',
    菲律賓:'philippin|菲律賓',
    越南:'viet|越南',
    印度:'india|印度',
    巴基斯坦:'pakistan|巴基斯坦',
    英國:'united kingdom|british|英國',
    法國:'france|french|法國',
    德國:'german|德國',
    土耳其:'turkey|turkish|ottoman|土耳其|鄂圖曼',
    以色列:'israel|以色列',
    巴勒斯坦:'palestin|gaza|hamas|巴勒斯坦|加薩',
    敘利亞:'syria|敘利亞',
    伊拉克:'iraq|伊拉克',
    阿富汗:'afghan|阿富汗',
    埃及:'egypt|埃及',
    沙烏地:'saudi|沙烏地',
    葉門:'yemen|葉門',
    黎巴嫩:'lebanon|黎巴嫩',
    波蘭:'poland|polish|波蘭',
    芬蘭:'finland|finnish|芬蘭',
    瑞典:'sweden|swedish|瑞典',
    喬治亞:'georgia|喬治亞',
    亞美尼亞:'armenia|亞美尼亞',
    亞塞拜然:'azerbaijan|亞塞拜然',
    澳洲:'australia|澳洲',
    紐西蘭:'new zealand|紐西蘭',
    印尼:'indonesia|印尼',
    緬甸:'myanmar|burma|緬甸',
    泰國:'thailand|siam|泰國',
    北約:'nato|north atlantic|北約|北大西洋公約',
    華約:'warsaw|華沙公約|華約',
    東協:'asean|東協',
    聯合國:'united nations|un |unifil|聯大|安理會|聯合國',
    臺海:'taiwan|formosa|guningtou|yijiangshan|dachen|kinmen|臺海|台海|臺灣',
    南海:'south china sea|philippin|spratly|paracel|南海|菲律賓'
};
const focusRx = /taiwan|formosa|china|chinese|japan|korea|russia|soviet|ussr|ukrain|united states|usa|cuba|venezuela|iran|philippin|臺灣|台灣|中國|日本|韓國|北韓|美國|俄羅斯|俄國|蘇聯|烏克蘭|古巴|委內瑞拉|伊朗|菲律賓/i;

function inPeriod(row, tab, a, b) {
    const overlaps = (start,end) => !!start && +start<=b && +end>=a;
    if (tab===1) return overlaps(row[0],row[3]||2007)||overlaps(row[4],row[5]);
    if (tab===3) return overlaps(row[0],row[2]||2012);
    if (tab===5) return overlaps(row[0],row[2]);
    const year=Number(String(row[0]).slice(0,4));
    return year>=a && year<=b;
}

function selectRows(tab, query, from, to, focusOnly = false) {
    if (from>to) return [];
    const trimmed = String(query || '').trim();
    const terms = trimmed ? trimmed.toLowerCase().split(/\s+/).map(t=>[t,...(alias[t]?.split('|')||[])]) : [];
    const exactId = tab<5 && /^#(?:Q)?[0-9]+$/i.test(trimmed);
    return window.historySets[tab].rows.filter(row=>{
        if(!inPeriod(row,tab,from,to)) return false;
        const text = row.join(' ');
        if (focusOnly && !focusRx.test(text)) return false;
        if (exactId) return row.at(-1).toUpperCase()===trimmed.slice(1).toUpperCase();
        const lower = text.toLowerCase();
        return terms.every(group=>group.some(t=>lower.includes(t)));
    });
}

function initHistory() {
    const el=q=>document.querySelector(q);
    let tab=0,page=0,focusOnly=false;
    const size=50;
    const anomalies = window.historyAnomalies || {};
    const decadeNotes = window.historyDecadeNotes || {};

    // 支援 FSIAS 情報中心帶參數跳轉（?q=...&from=...&to=...&focus=1&tab=...）
    if (typeof location !== 'undefined' && location.search) {
        const sp = new URLSearchParams(location.search);
        if (sp.has('q') && el('#q')) el('#q').value = sp.get('q');
        if (sp.has('from') && el('#from')) el('#from').value = sp.get('from');
        if (sp.has('to') && el('#to')) el('#to').value = sp.get('to');
        if (sp.get('focus') === '1' || sp.get('focus') === 'true') focusOnly = true;
        if (sp.has('tab')) {
            const tIdx = Number(sp.get('tab'));
            if (Number.isInteger(tIdx) && tIdx >= 0 && tIdx < window.historySets.length) tab = tIdx;
        }
    }

    function updateDecadeLink(from, to) {
        const box = el('#decade-link');
        if (!box) return;
        const dStart = Math.floor(from / 10) * 10;
        const dEnd = Math.floor(to / 10) * 10;
        if (dStart === dEnd && dStart >= 1900 && dStart <= 2020) {
            const label = dStart === 2020 ? '2020–2027 元旦' : `${dStart}–${dStart + 9}`;
            box.replaceChildren();
            const link = document.createElement('a');
            link.href = `${dStart}.md`;
            link.textContent = `開啟 ${label} 年代分冊（含完整戰役、條約、同盟與政體脈絡）`;
            box.append(link);
            if (decadeNotes[dStart]) {
                const span = document.createElement('span');
                span.textContent = '　—　' + decadeNotes[dStart];
                box.append(span);
            }
        } else {
            box.textContent = '';
        }
    }

    function show() {
        const {columns}=window.historySets[tab];
        const from=Number(el('#from').value||1900),to=Number(el('#to').value||2027);
        const rows=selectRows(tab,el('#q').value,from,to,focusOnly);
        el('#note').textContent=notes[tab];
        updateDecadeLink(from, to);
        el('#count').textContent=from>to?'起年不可晚於迄年':rows.length? (page*size+1)+'–'+Math.min(rows.length,(page+1)*size)+' / '+rows.length+' 筆':'查無資料，請調整期間、取消「僅看關鍵國」或改用英文原名';
        el('#prev').disabled=!page;
        el('#next').disabled=(page+1)*size>=rows.length;
        el('thead').replaceChildren(); el('tbody').replaceChildren();
        function append(parent,items,tag) {
            const tr=document.createElement('tr');
            items.forEach((v,i)=>{
                const cell=document.createElement(tag);
                const prefix=tab===0?'https://www.wikidata.org/wiki/':tab===4?'https://www.peaceagreements.org/agreements/':'';
                if (tag==='td' && prefix && (tab===0?i===1:i===items.length-1)) {
                    const link=document.createElement('a');
                    link.href=prefix+encodeURIComponent(items.at(-1))+(tab===4?'/':'');
                    link.textContent=v; cell.append(link);
                    if (tab===0 && anomalies[items.at(-1)]) {
                        const info = anomalies[items.at(-1)];
                        const badge = document.createElement('span');
                        badge.className = 'anomaly';
                        badge.title = info.note;
                        badge.textContent = `⚠ 標年待核（實際約 ${info.likelyPeriod}）`;
                        cell.append(document.createElement('br'), badge);
                    }
                } else cell.textContent=v||'—';
                tr.append(cell);
            });
            el(parent).append(tr);
        }
        append('thead',columns,'th');
        rows.slice(page*size,(page+1)*size).forEach(row=>append('tbody',row,'td'));
        [...el('#tabs').children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===tab)));
        const decBox = el('#decades');
        if (decBox) {
            [...decBox.children].forEach(btn=>{
                const active = btn.dataset.from === String(from) && btn.dataset.to === String(to);
                btn.setAttribute('aria-pressed', String(active));
            });
        }
        const focusBtn = el('#focus-btn');
        if (focusBtn) focusBtn.setAttribute('aria-pressed', String(focusOnly));
        el('.scroll').scrollTop=0;
    }

    function resetPage(){page=0;show();}

    window.historySets.forEach(({title,rows},i)=>{
        const btn=document.createElement('button');
        btn.textContent=title+' '+rows.length;
        btn.onclick=()=>{tab=i;resetPage();};
        el('#tabs').append(btn);
    });

    const decBox = el('#decades');
    if (decBox) {
        const presets = [['全部', 1900, 2027]];
        for (let d = 1900; d <= 2020; d += 10) {
            presets.push([d === 2020 ? '2020–27' : `${d}s`, d, d === 2020 ? 2027 : d + 9]);
        }
        presets.forEach(([label, a, b]) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = label;
            btn.dataset.from = String(a);
            btn.dataset.to = String(b);
            btn.onclick = () => {
                el('#from').value = String(a);
                el('#to').value = String(b);
                resetPage();
            };
            decBox.append(btn);
        });
    }

    const focusBtn = el('#focus-btn');
    if (focusBtn) {
        focusBtn.onclick = () => {
            focusOnly = !focusOnly;
            resetPage();
        };
    }

    el('#filters').oninput=resetPage;
    el('#filters').onreset=()=>{
        focusOnly=false;
        queueMicrotask(resetPage);
    };
    el('#filters').onsubmit=e=>e.preventDefault();
    el('#prev').onclick=()=>{page--;show();};
    el('#next').onclick=()=>{page++;show();};
    show();
}
if (typeof document!=='undefined') initHistory();
