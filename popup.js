const prefixes = ["doz","mar","bin","wan","sam","lit","sig","hid","fid","lis","sog","dir","wac","sab","wis","sib","rig","sol","dop","mod","fog","lid","hop","dar","dor","lor","hod","fol","rin","tog","sil","mir","hol","pas","lac","rov","liv","dal","sat","lib","tab","han","tic","pid","tor","bol","fos","dot","los","dil","for","pil","ram","tir","win","tad","bic","dif","roc","wid","bis","das","mid","lop","ril","nar","dap","mol","san","loc","nov","sit","nid","tip","sic","rop","wit","nat","pan","min","rit","pod","mot","tam","tol","sav","pos","nap","nop","som","fin","fon","ban","mor","wor","sip","ron","nor","bot","wic","soc","wat","dol","mag","pic","dav","bid","bal","tim","tas","mal","lig","siv","tag","pad","sal","div","dac","tan","sid","fab","tar","mon","ran","nis","wol","mis","pal","las","dis","map","rab","tob","rol","lat","lon","nod","nav","fig","nom","nib","pag","sop","ral","bil","had","doc","rid","moc","pac","rav","rip","fal","tod","til","tin","hap","mic","fan","pat","tac","lab","mog","sim","son","pin","lom","ric","tap","fir","has","bos","bat","poc","hac","tid","hav","sap","lin","dib","hos","dab","bit","bar","rac","par","lod","dos","bor","toc","hil","mac","tom","dig","fil","fas","mit","hob","har","mig","hin","rad","mas","hal","rag","lag","fad","top","mop","hab","nil","nos","mil","fop","fam","dat","nol","din","hat","nac","ris","fot","rib","hoc","nim","lar","fit","wal","rap","sar","nal","mos","lan","don","dan","lad","dov","riv","bac","pol","lap","tal","pit","nam","bon","ros","ton","fod","pon","sov","noc","sor","lav","mat","mip","fip"];
const suffixes = ["zod","nec","bud","wes","sev","per","sut","let","ful","pen","syt","dur","wep","ser","wyl","sun","ryp","syx","dyr","nup","heb","peg","lup","dep","dys","put","lug","hec","ryt","tyv","syd","nex","lun","mep","lut","sep","pes","del","sul","ped","tem","led","tul","met","wen","byn","hex","feb","pyl","dul","het","mev","rut","tyl","wyd","tep","bes","dex","sef","wyc","bur","der","nep","pur","rys","reb","den","nut","sub","pet","rul","syn","reg","tyd","sup","sem","wyn","rec","meg","net","sec","mul","nym","tev","web","sum","mut","nyx","rex","teb","fus","hep","ben","mus","wyx","sym","sel","ruc","dec","wex","syr","wet","dyl","myn","mes","det","bet","bel","tux","tug","myr","pel","syp","ter","meb","set","dut","deg","tex","sur","fel","tud","nux","rux","ren","wyt","nub","med","lyt","dus","neb","rum","tyn","seg","lyx","pun","res","red","fun","rev","ref","mec","ted","rus","bex","leb","dux","ryn","num","pyx","ryg","ryx","fep","tyr","tus","tyc","leg","nem","fer","mer","ten","lus","nus","syl","tec","mex","pub","rym","tuc","fyl","lep","deb","ber","mug","hut","tun","byl","sud","pem","dev","lur","def","bus","bep","run","mel","pex","dyt","byt","typ","lev","myl","wed","duc","fur","fex","nul","luc","len","ner","lex","rup","ned","lec","ryd","lyd","fen","wel","nyd","hus","rel","rud","nes","hes","fet","des","ret","dun","ler","nyr","seb","hul","ryl","lud","rem","lys","fyn","wer","ryc","sug","nys","nyl","lyn","dyn","dem","lux","fed","sed","bec","mun","lyr","tes","mud","nyt","byr","sen","weg","fyr","mur","tel","rep","teg","pec","nel","nev","fes"];

const prefixToIndex = new Map(prefixes.map((p,i)=>[p,i]));
const suffixToIndex = new Map(suffixes.map((s,i)=>[s,i]));

function resolvePatp(name) {
  name = name.replace(/^~/,'');
  const parts = name.split('-');
  if (parts.length === 2) {
    const pre0=parts[0].slice(0,3), suf1=parts[0].slice(3);
    const pre2=parts[1].slice(0,3), suf3=parts[1].slice(3);
    const b0=prefixToIndex.get(pre0), b1=suffixToIndex.get(suf1);
    const b2=prefixToIndex.get(pre2), b3=suffixToIndex.get(suf3);
    if ([b0,b1,b2,b3].some(x=>x===undefined)) throw new Error('Invalid syllable');
    return `${b3}.${b2}.${b1}.${b0}`;
  } else if (parts.length === 8) {
    const bytes = new Uint8Array(16);
    for (let i=0;i<8;i++) {
      const pre=parts[i].slice(0,3), suf=parts[i].slice(3);
      bytes[15-2*i] = prefixToIndex.get(pre);
      bytes[14-2*i] = suffixToIndex.get(suf);
    }
    let ip='';
    for (let i=0;i<16;i+=2) {
      ip += ((bytes[i]<<8)|bytes[i+1]).toString(16).padStart(4,'0');
      if (i<14) ip += ':';
    }
    return ip;
  }
  throw new Error('Expected 2 or 8 heads');
}

function generatePatp(ipStr) {
  let bytes;
  if (ipStr.includes(':')) {
    const expanded = [];
    ipStr.split(':').forEach(p => p==='' ? expanded.push(...Array(8-expanded.length).fill('0')) : expanded.push(p.padStart(4,'0')));
    while (expanded.length < 8) expanded.push('0000');
    bytes = new Uint8Array(16);
    expanded.slice(0,8).forEach((h,i) => {
      bytes[i*2]   = parseInt(h.slice(0,2),16);
      bytes[i*2+1] = parseInt(h.slice(2,4),16);
    });
  } else {
    const parts = ipStr.split('.').map(n=>parseInt(n,10));
    if (parts.length!==4 || parts.some(n=>isNaN(n)||n<0||n>255)) throw new Error('Invalid IPv4');
    bytes = new Uint8Array(parts);
  }
  if (bytes.length===4) {
    return `~${prefixes[bytes[3]]}${suffixes[bytes[2]]}-${prefixes[bytes[1]]}${suffixes[bytes[0]]}`;
  } else {
    const heads = [];
    for (let i=0;i<8;i++) heads.push(prefixes[bytes[15-2*i]] + suffixes[bytes[14-2*i]]);
    return `~${heads.join('-')}`;
  }
}

// UI logic
document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.tab');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    document.getElementById('generate').style.display = t.dataset.tab==='generate' ? 'block' : 'none';
    document.getElementById('resolve').style.display = t.dataset.tab==='resolve' ? 'block' : 'none';
    document.getElementById('output').innerHTML = '';
  }));

  document.getElementById('genBtn').addEventListener('click', () => {
    const val = document.getElementById('ipInput').value.trim();
    if (!val) return show('Enter an IP address.', 'error');
    try {
      const patp = generatePatp(val);
      const shortName = patp.substring(1);
      const link = `<a href="http://${shortName}.patp" target="_blank" style="color:#4ecdc4;font-weight:bold;text-decoration:underline;">${shortName}.patp</a>`;
      const linkHTTPS = `<a href="https://${shortName}.patp" target="_blank" style="color:#4ecdc4;font-weight:bold;text-decoration:underline;">${shortName}.patp</a>`;
      show(`Generated:<br><br><strong>${patp}</strong><br><br>→ http://${link}<br><br>→ https://${linkHTTPS}`);
    } catch(e) { show('Error: '+e.message,'error'); }
  });

  document.getElementById('resBtn').addEventListener('click', () => {
    const val = document.getElementById('patpInput').value.trim();
    if (!val) return show('Enter a patp name.', 'error');
    try {
      const ip = resolvePatp(val);
      const shortName = val.replace(/^~/,'');
      const ipLink = ip.includes(':') ? `[${ip}]` : ip;
      const link = `<a href="http://${ipLink}" target="_blank" style="color:#4ecdc4;font-weight:bold;text-decoration:underline;">http://${ipLink}</a>`;
      const linkHTTPS = `<a href="https://${ipLink}" target="_blank" style="color:#4ecdc4;font-weight:bold;text-decoration:underline;">https://${ipLink}</a>`;
      const patpLink = `<a href="http://${shortName}.patp" target="_blank" style="color:#fa709a;font-weight:bold;text-decoration:underline;">${shortName}.patp</a>`;
      const patpLinkHTTPS = `<a href="https://${shortName}.patp" target="_blank" style="color:#fa709a;font-weight:bold;text-decoration:underline;">${shortName}.patp</a>`;
      show(`Resolved:<br><br><strong>${ip}</strong><br><br>→ Open IP: ${link}<br>→ Open IP (https): ${linkHTTPS}<br>→ patp: ${patpLink}<br>→ patp (https): ${patpLinkHTTPS}`);
    } catch(e) { show('Error: '+e.message,'error'); }
  });

  function show(html, cls='') {
    const out = document.getElementById('output');
    out.innerHTML = html;
    out.className = cls;
  }
});