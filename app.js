/* SIPPA TK – Sistem Informasi Administrasi Pembayaran SPP & Perkembangan Anak TK
   Data disimpan di localStorage (demo tanpa server). */
const $=(s)=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,9);
const rp=n=>'Rp '+Number(n).toLocaleString('id-ID');
const bln=p=>new Date(p+'-01').toLocaleDateString('id-ID',{month:'long',year:'numeric'});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const today=()=>new Date().toISOString().slice(0,10);
const ASPEK=['Agama & Moral','Fisik Motorik','Kognitif','Bahasa','Sosial Emosional','Seni'];
const NILAI=[['BB','BB – Belum Berkembang'],['MB','MB – Mulai Berkembang'],['BSH','BSH – Berkembang Sesuai Harapan'],['BSB','BSB – Berkembang Sangat Baik']];

function seed(){
  const A=[['a1','Aisyah Putri','A1','Ibu Siti','2021-03-12','0812111'],['a2','Budi Santoso','A1','Bapak Joko','2021-06-20','0812222'],['a3','Citra Lestari','B1','Ibu Rina','2020-11-02','0812333']]
    .map(([id,nama,kelas,ortu,tgl,telp])=>({id,nama,kelas,ortu,tgl,telp}));
  const P=['2026-10','2026-11','2026-12'],T=[];
  A.forEach(a=>P.forEach(per=>T.push({id:uid(),anak:a.id,per,nom:150000,bayar:[]})));
  const pay=(a,per)=>{const t=T.find(t=>t.anak==a&&t.per==per);t.bayar.push({tgl:per+'-05',jum:t.nom})};
  P.forEach(p=>pay('a1',p));pay('a2','2026-10');
  return{
    users:[
      {u:'admin',p:'admin123',role:'admin',nama:'Admin TK'},
      {u:'guru',p:'guru123',role:'guru',nama:'Bu Dewi (Guru)'},
      {u:'kepsek',p:'kepsek123',role:'kepsek',nama:'Kepala Sekolah'},
      {u:'ortu',p:'ortu123',role:'ortu',nama:'Ibu Siti (Orang Tua)',anak:['a1']}],
    anak:A,tagihan:T,
    kegiatan:[{id:'k1',tgl:'2026-12-01',judul:'Mewarnai gambar buah',aspek:'Seni',desc:'Anak mewarnai gambar buah dengan crayon.'}],
    kembang:[{id:uid(),anak:'a1',keg:'k1',tgl:'2026-12-01',nilai:'BSB',cat:'Sangat teliti dan rapi.'}]};
}
let db=JSON.parse(localStorage.getItem('sippa-db')||'null')||seed();
const save=()=>localStorage.setItem('sippa-db',JSON.stringify(db));
let me=JSON.parse(sessionStorage.getItem('me')||'null'),pg='',idle;

const M={
  admin:[['anak','Data Anak'],['spp','Tagihan & Pembayaran'],['rekap','Rekap & Tunggakan'],['kegiatan','Kegiatan']],
  guru:[['anak','Data Anak'],['kegiatan','Kegiatan'],['kembang','Perkembangan']],
  kepsek:[['rekap','Rekap Pembayaran'],['kembang','Laporan Perkembangan']],
  ortu:[['spp','Pembayaran SPP'],['kembang','Perkembangan Anak']]};

const kids=()=>me.role=='ortu'?db.anak.filter(a=>me.anak.includes(a.id)):db.anak;
const ids=()=>kids().map(a=>a.id);
const nm=id=>db.anak.find(a=>a.id==id)?.nama||'-';
const paid=t=>t.bayar.reduce((s,b)=>s+b.jum,0);
const st=t=>{const p=paid(t);return p>=t.nom?['Lunas','ok']:p>0?['Sebagian','wr']:['Belum bayar','bd']};
const tag=([l,c])=>`<span class="tag ${c}">${l}</span>`;
const fa=()=>$('#fa')?.value||'';
const fsel=()=>`<select id="fa"><option value="">Semua anak</option>${kids().map(a=>`<option value="${a.id}">${esc(a.nama)}</option>`).join('')}</select>`;
const tbl=(h,r)=>r.length?`<div class="tw"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<p class="em">Data tidak ditemukan.</p>';

/* ---------- Form modal ---------- */
function fm(title,F,v,cb){
  const d=document.createElement('dialog');
  d.innerHTML=`<form><h3>${title}</h3>${F.map(f=>`<label>${f.l}${
    f.t=='select'?`<select name="${f.k}">${f.o.map(([a,b])=>`<option value="${a}"${a==v[f.k]?' selected':''}>${esc(b)}</option>`).join('')}</select>`
    :f.t=='textarea'?`<textarea name="${f.k}" rows="3">${esc(v[f.k])}</textarea>`
    :`<input name="${f.k}" type="${f.t||'text'}" value="${esc(v[f.k])}"${f.r===0?'':' required'}>`}</label>`).join('')}
    <div class="row"><button type="button" class="g">Batal</button><button>Simpan</button></div></form>`;
  document.body.append(d);d.showModal();
  d.querySelector('.g').onclick=()=>{d.close();d.remove()};
  d.querySelector('form').onsubmit=e=>{e.preventDefault();cb(Object.fromEntries(new FormData(e.target)));d.close();d.remove();save();render()};
}

/* ---------- Daftar (list) per halaman ---------- */
const L={
  anak(){
    const q=($('#q')?.value||'').toLowerCase();
    const r=db.anak.filter(a=>(a.nama+a.kelas+a.ortu).toLowerCase().includes(q))
      .map(a=>[esc(a.nama),a.kelas,esc(a.ortu),esc(a.telp),me.role=='admin'?`<button class="s" data-a="eAnak" data-id="${a.id}">Ubah</button>`:'']);
    return tbl(['Nama','Kelas','Orang Tua','Telepon',''],r);
  },
  spp(){
    const T=db.tagihan.filter(t=>ids().includes(t.anak)&&(!fa()||t.anak==fa())).sort((a,b)=>b.per.localeCompare(a.per));
    const H=T.flatMap(t=>t.bayar.map(b=>({...b,anak:t.anak,per:t.per}))).sort((a,b)=>b.tgl.localeCompare(a.tgl));
    return `<h3>Status Tagihan</h3>`+tbl(['Anak','Periode','Tagihan','Dibayar','Status',''],
      T.map(t=>[esc(nm(t.anak)),bln(t.per),rp(t.nom),rp(paid(t)),tag(st(t)),me.role=='admin'&&st(t)[0]!='Lunas'?`<button class="s" data-a="bayar" data-id="${t.id}">Catat Bayar</button>`:'']))
      +`<h3>Riwayat Pembayaran</h3>`+tbl(['Tanggal','Anak','Periode','Jumlah'],H.map(h=>[h.tgl,esc(nm(h.anak)),bln(h.per),rp(h.jum)]));
  },
  rekap(){
    const rows=db.anak.map(a=>{const T=db.tagihan.filter(t=>t.anak==a.id),tot=T.reduce((s,t)=>s+t.nom,0),p=T.reduce((s,t)=>s+paid(t),0);
      return{a,tot,p,tg:tot-p,n:T.filter(t=>st(t)[0]!='Lunas').length}});
    const S=k=>rows.reduce((s,r)=>s+r[k],0);
    return `<div class="cards"><div class="card"><small>Total Tagihan</small><b>${rp(S('tot'))}</b></div><div class="card"><small>Terbayar</small><b>${rp(S('p'))}</b></div><div class="card"><small>Tunggakan</small><b style="color:var(--rd)">${rp(S('tg'))}</b></div></div>`
      +tbl(['Anak','Kelas','Tagihan','Dibayar','Tunggakan','Bln Menunggak'],rows.map(r=>[esc(r.a.nama),r.a.kelas,rp(r.tot),rp(r.p),`<b>${rp(r.tg)}</b>`,r.n||tag(['Lunas','ok'])]));
  },
  kegiatan(){
    const q=($('#q')?.value||'').toLowerCase();
    return tbl(['Tanggal','Kegiatan','Aspek','Deskripsi','Catatan',''],db.kegiatan.filter(k=>(k.judul+k.aspek+k.desc).toLowerCase().includes(q)).sort((a,b)=>b.tgl.localeCompare(a.tgl))
      .map(k=>[k.tgl,esc(k.judul),k.aspek,esc(k.desc),db.kembang.filter(x=>x.keg==k.id).length,
        `<button class="s" data-a="eKeg" data-id="${k.id}">Ubah</button> <button class="s" style="background:var(--rd)" data-a="hKeg" data-id="${k.id}">Hapus</button>`]));
  },
  kembang(){
    const K=db.kembang.filter(k=>ids().includes(k.anak)&&(!fa()||k.anak==fa())).sort((a,b)=>b.tgl.localeCompare(a.tgl));
    const rk=kids().filter(a=>!fa()||a.id==fa()).map(a=>{const c=n=>K.filter(k=>k.anak==a.id&&k.nilai==n).length;return[esc(a.nama),c('BB'),c('MB'),c('BSH'),c('BSB')]});
    return `<h3>Rekap Perkembangan</h3>`+tbl(['Anak','BB','MB','BSH','BSB'],rk)
      +`<h3>Riwayat Perkembangan</h3>`+tbl(['Tanggal','Anak','Kegiatan','Nilai','Catatan Guru'],
        K.map(k=>{const g=db.kegiatan.find(x=>x.id==k.keg);return[k.tgl,esc(nm(k.anak)),esc(g?g.judul+' ('+g.aspek+')':'-'),`<b>${k.nilai}</b>`,esc(k.cat)]}));
  }};

/* ---------- Halaman (toolbar + list) ---------- */
const bar=x=>`<div class="bar">${x}</div>`;
const P={
  anak:()=>`<h2>Data Anak</h2>`+bar(`<input id="q" placeholder="Cari nama / kelas / orang tua…">${me.role=='admin'?'<button data-a="eAnak">+ Tambah Anak</button>':''}`),
  spp:()=>`<h2>${me.role=='admin'?'Tagihan & Pembayaran SPP':'Pembayaran SPP Anak'}</h2>`+bar(fsel()+(me.role=='admin'?'<button data-a="tagihan">+ Buat Tagihan Periode</button>':'')),
  rekap:()=>`<h2>Rekap Pembayaran & Tunggakan</h2>`+bar('<button data-a="csv">Ekspor CSV</button><button class="g" data-a="print">Cetak</button>'),
  kegiatan:()=>`<h2>Kegiatan Pembelajaran</h2>`+bar('<input id="q" placeholder="Cari kegiatan / aspek…"><button data-a="eKeg">+ Tambah Kegiatan</button>'),
  kembang:()=>`<h2>${me.role=='guru'?'Perkembangan Anak':me.role=='kepsek'?'Laporan Perkembangan Anak':'Perkembangan Anak'}</h2>`+bar(fsel()+(me.role=='guru'?'<button data-a="catat">+ Catat Perkembangan</button>':'')+(me.role=='kepsek'?'<button class="g" data-a="print">Cetak</button>':''))};

/* ---------- Render ---------- */
function render(){
  const app=$('#app');
  if(!me){
    app.innerHTML=`<form class="login" id="lg"><h2 style="margin-top:0">🌱 SIPPA TK</h2><p>Sistem Informasi Pembayaran SPP & Perkembangan Anak TK</p>
      <label>Username<input name="u" required autocomplete="username"></label><label>Password<input name="p" type="password" required autocomplete="current-password"></label>
      <div class="err" id="er"></div><button>Masuk</button>
      <p class="hint">Akun demo: admin/admin123 · guru/guru123 · kepsek/kepsek123 · ortu/ortu123</p></form>`;return;
  }
  const m=M[me.role];if(!m.some(x=>x[0]==pg))pg=m[0][0];
  app.innerHTML=`<header><b>🌱 SIPPA TK</b><span>${esc(me.nama)}</span><button data-a="out">Keluar</button></header>
    <nav>${m.map(([k,l])=>`<a data-g="${k}" class="${k==pg?'on':''}">${l}</a>`).join('')}</nav><main>${P[pg]()}<div id="list">${L[pg]()}</div></main>`;
}
const relist=()=>{const l=$('#list');if(l)l.innerHTML=L[pg]()};

/* ---------- Aksi ---------- */
const A={
  out(){me=null;sessionStorage.removeItem('me');render()},
  print(){window.print()},
  eAnak(id){
    const v=db.anak.find(a=>a.id==id)||{};
    fm(id?'Ubah Data Anak':'Tambah Anak',[{k:'nama',l:'Nama anak'},{k:'kelas',l:'Kelas'},{k:'tgl',l:'Tanggal lahir',t:'date'},{k:'ortu',l:'Nama orang tua/wali'},{k:'telp',l:'No. telepon',r:0}],v,o=>{
      if(id)Object.assign(v,o);else db.anak.push({id:uid(),...o});});
  },
  tagihan(){
    fm('Buat Tagihan Periode',[{k:'per',l:'Periode',t:'month'},{k:'nom',l:'Nominal SPP (Rp)',t:'number'}],{per:today().slice(0,7),nom:150000},o=>{
      db.anak.forEach(a=>{if(!db.tagihan.some(t=>t.anak==a.id&&t.per==o.per))db.tagihan.push({id:uid(),anak:a.id,per:o.per,nom:+o.nom,bayar:[]})});});
  },
  bayar(id){
    const t=db.tagihan.find(t=>t.id==id);
    fm(`Catat Pembayaran – ${esc(nm(t.anak))} (${bln(t.per)})`,[{k:'tgl',l:'Tanggal bayar',t:'date'},{k:'jum',l:'Jumlah (Rp)',t:'number'}],{tgl:today(),jum:t.nom-paid(t)},o=>{
      t.bayar.push({tgl:o.tgl,jum:Math.min(+o.jum,t.nom-paid(t))});});
  },
  eKeg(id){
    const v=db.kegiatan.find(k=>k.id==id)||{tgl:today(),aspek:ASPEK[0]};
    fm(id?'Ubah Kegiatan':'Tambah Kegiatan',[{k:'tgl',l:'Tanggal',t:'date'},{k:'judul',l:'Nama kegiatan'},{k:'aspek',l:'Aspek',t:'select',o:ASPEK.map(a=>[a,a])},{k:'desc',l:'Deskripsi',t:'textarea',r:0}],v,o=>{
      if(id)Object.assign(v,o);else db.kegiatan.push({id:uid(),...o});});
  },
  hKeg(id){
    const k=db.kegiatan.find(x=>x.id==id),n=db.kembang.filter(x=>x.keg==id).length;
    if(!confirm(`Hapus kegiatan "${k.judul}"?`+(n?`\n${n} catatan perkembangan terkait juga akan terhapus.`:'')))return;
    db.kegiatan=db.kegiatan.filter(x=>x.id!=id);db.kembang=db.kembang.filter(x=>x.keg!=id);save();render();
  },
  catat(){
    if(!db.kegiatan.length)return alert('Tambahkan kegiatan pembelajaran terlebih dahulu.');
    fm('Catat Perkembangan Anak',[{k:'anak',l:'Anak',t:'select',o:db.anak.map(a=>[a.id,a.nama])},{k:'keg',l:'Kegiatan',t:'select',o:db.kegiatan.map(k=>[k.id,k.judul])},{k:'tgl',l:'Tanggal',t:'date'},{k:'nilai',l:'Hasil pengamatan',t:'select',o:NILAI},{k:'cat',l:'Catatan guru',t:'textarea',r:0}],{tgl:today(),nilai:'BSH'},o=>{
      db.kembang.push({id:uid(),...o});});
  },
  csv(){
    const rows=[['Anak','Kelas','Tagihan','Dibayar','Tunggakan']];
    db.anak.forEach(a=>{const T=db.tagihan.filter(t=>t.anak==a.id),tot=T.reduce((s,t)=>s+t.nom,0),p=T.reduce((s,t)=>s+paid(t),0);rows.push([a.nama,a.kelas,tot,p,tot-p])});
    const b=new Blob([rows.map(r=>r.map(c=>`"${c}"`).join(',')).join('\n')],{type:'text/csv'});
    const l=document.createElement('a');l.href=URL.createObjectURL(b);l.download='rekap-spp.csv';l.click();
  }};

/* ---------- Event ---------- */
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-g]');if(g){pg=g.dataset.g;return render()}
  const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset.id);
});
document.addEventListener('input',e=>{if(e.target.id=='q')relist()});
document.addEventListener('change',e=>{if(e.target.id=='fa')relist()});
document.addEventListener('submit',e=>{
  if(e.target.id!='lg')return;e.preventDefault();
  const f=Object.fromEntries(new FormData(e.target));
  const u=db.users.find(x=>x.u==f.u&&x.p==f.p);
  if(!u)return $('#er').textContent='Username atau password salah.';
  me=u;sessionStorage.setItem('me',JSON.stringify(u));pg='';render();
});
/* Auto-logout setelah 10 menit tidak aktif (sesuai SKPL: idle time maks. 10 menit) */
['click','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{clearTimeout(idle);if(me)idle=setTimeout(A.out,600000)}));
render();
