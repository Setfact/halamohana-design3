import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import './AboutPage.css';
interface AboutPageProps { onNavigate: (path: string) => void; }
const sections = [
  { id: 'overview', label: 'Overview' }, { id: 'vision-mission', label: 'Vision & Mission' },
  { id: 'core-values', label: 'Values & Leadership' }, { id: 'company-structure', label: 'Company Structure' },
  { id: 'code-of-conduct', label: 'Conduct & Ethics' },
];
const groupCompanies = ['PT Trakindo Utama', 'PT Mahadana Dasha Utama', 'PT ABM Investama Tbk.', 'PT Chandra Sakti Utama Leasing', 'PT Radana Bhaskara Finance Tbk.'];
const branchCompanies = ['PT Halla Mohana', 'PT Pastika Nirmala', 'PT Karya Kharisma Mandiri'];
const companyLogos: Record<string, string> = {
  'PT Trakindo Utama': '/images/group-logos/trakindo.webp',
  'PT Mahadana Dasha Utama': '/images/group-logos/mahadasha.webp',
  'PT ABM Investama Tbk.': '/images/group-logos/abm.svg',
  'PT Chandra Sakti Utama Leasing': '/images/group-logos/csul.png',
  'PT Halla Mohana': '/images/logo/logo.png',
};
const CompanyIdentity = ({ name }: { name: string }) => (
  <>
    <span className="hm-company-logo-area">{companyLogos[name] && <img className="hm-company-logo" src={companyLogos[name]} alt="" loading="lazy" />}</span>
    <span>{name}</span>
  </>
);
export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const [activeSection, setActiveSection] = useState('overview');
  const [activeCultureTab, setActiveCultureTab] = useState<'values' | 'traits'>('values');
  const [headerHeight, setHeaderHeight] = useState(88);
  const [activeMission, setActiveMission] = useState<number | null>(0);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const header = document.querySelector('header');
    if (!header) return;
    const observer = new ResizeObserver(() => setHeaderHeight(header.getBoundingClientRect().height));
    observer.observe(header, { box: 'border-box' });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const update = () => {
      const current = [...sections].reverse().find(section => {
        const element = document.getElementById(section.id);
        return element && element.getBoundingClientRect().top <= headerHeight + 90;
      });
      setActiveSection(current?.id ?? 'overview');
    };
    update(); window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [headerHeight]);
  useEffect(() => {
    const section = sections.find(item => window.location.hash === '#' + item.id);
    if (!section) return;
    const frame = requestAnimationFrame(() => document.getElementById(section.id)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, []);
  const navigate = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault(); onNavigate(path);
  };
  // Translated from the official Halla Mohana corporate information page.
  const coreValues = [
    { title: 'Integrity', desc: 'Menegakkan standar etika dan moral tertinggi, serta menunjukkan kejujuran dan keadilan dalam setiap kegiatan.' },
    { title: 'Continuous Development', desc: 'Berkomitmen untuk terus mengembangkan perusahaan dan karyawan.' },
    { title: 'Excellence', desc: 'Terus berupaya mencapai standar hasil yang tertinggi.' },
    { title: 'Proactive', desc: 'Mencari dan menerapkan teknik serta pendekatan baru untuk meningkatkan kualitas bisnis.' },
    { title: 'Accountability', desc: 'Bertanggung jawab kepada para pemangku kepentingan atas seluruh keputusan dan tindakan yang diambil.' },
    { title: 'Teamwork', desc: 'Mendukung tenaga kerja multikultural berdasarkan kepercayaan dan rasa hormat, serta mencapai tujuan melalui komunikasi yang tepat.' },
  ];
  const leadershipTraits = [
    { trait: 'Competent', desc: 'Menunjukkan kompetensi kepemimpinan dalam mengambil keputusan yang tepat.' },
    { trait: 'Visionary', desc: 'Menetapkan tujuan menyeluruh dan visi yang dikomunikasikan dengan baik, membayangkan cara mencapai keberhasilan, serta menentukan prioritas berdasarkan nilai inti perusahaan.' },
    { trait: 'Inspiring', desc: 'Menunjukkan kepercayaan diri, mengambil peran, memiliki daya tahan, serta berkomunikasi, menginspirasi, dan memberdayakan orang lain untuk mencapai hasil yang lebih tinggi.' },
    { trait: 'Self-Actualizing', desc: 'Mengembangkan potensi diri dan mencari tantangan baru.' },
    { trait: 'Honest & Humble', desc: 'Bersikap tulus, rendah hati, dapat diandalkan, dan terus terang untuk menjaga kepercayaan.' },
  ];

  // 4 Poin Misi Resmi
  const officialMissions = [
    'Menciptakan peluang kerja yang bermakna dan menantang bagi sebanyak mungkin masyarakat Indonesia.',
    'Memastikan pertumbuhan yang berkelanjutan dan menguntungkan guna memaksimalkan nilai pemegang saham.',
    'Menyediakan solusi bernilai tambah yang mengoptimalkan kepuasan pelanggan.',
    'Terlibat secara aktif di dalam masyarakat sebagai warga korporat yang baik (good corporate citizen).',
  ];

  return (
    <div className="hm-about" style={{ '--hm-header-height': headerHeight + 'px' } as React.CSSProperties}>
      <section className="hm-intro">
        <nav aria-label="Breadcrumb" className="hm-breadcrumb hm-container"><a href="/" onClick={e => navigate(e, '/')}>Beranda</a><span aria-hidden="true">/</span><span>Corporate Info</span></nav>
        <div className="hm-intro-layout hm-container">
          <div><p className="hm-label">PT Halla Mohana</p><h1>Ruang yang menyatukan.<br />Nilai yang berkelanjutan.</h1></div>
          <div className="hm-intro-note"><span className="hm-short-rule" aria-hidden="true" /><p>Mengembangkan hospitalitas dan properti komersial sebagai bagian dari kehidupan kota.</p><span className="hm-meta">Sejak 2013 · Bagian dari MahaDasha</span></div>
        </div>
        <figure className="hm-hero-photo"><img src="/images/New-Asset/Mall%20Photo/PX%20MALL.png" alt="Fasad Pekanbaru Xchange di kawasan terpadu Halla Mohana" fetchPriority="high" /><figcaption><span>Pekanbaru Xchange</span><span>Jl. Riau No. 147, Pekanbaru</span></figcaption></figure>
      </section>
      <nav className="hm-section-nav" aria-label="Sub navigasi Corporate Info"><div className="hm-container hm-section-links">{sections.map(section => <a key={section.id} href={'#' + section.id} aria-current={activeSection === section.id ? 'location' : undefined}>{section.label}</a>)}</div></nav>
      <section id="overview" className="hm-section hm-overview">
        <div className="hm-container hm-editorial-split">
          <div><p className="hm-label">Halla Mohana Overview</p><h2>Dua pengalaman.<br />Satu kawasan terpadu.</h2></div>
          <div className="hm-narrative"><p className="hm-lead">Kami menghubungkan kenyamanan menginap dengan dinamika gaya hidup perkotaan di Pekanbaru.</p><p>Didirikan pada tahun 2013, PT Halla Mohana berfokus pada pengembangan dan pengelolaan perhotelan serta properti ritel komersial. Kami bernaung di bawah PT Mahadana Dasha Utama (MahaDasha), bagian dari PT Tiara Marga Trakindo (TMT Group).</p><p>Di Jalan Riau No. 147, Pekanbaru, FOX Harris Hotel Pekanbaru dan Pekanbaru Xchange hadir berdampingan dalam satu kawasan. Dua aset dengan pengalaman yang saling melengkapi: tempat beristirahat, bertemu, dan menikmati kehidupan kota.</p><a className="hm-text-link" href="/projects" onClick={e => navigate(e, '/projects')}>Jelajahi portofolio kami</a></div>
        </div>
        <motion.div className="hm-container hm-asset-pair" initial={false} whileInView={reducedMotion ? undefined : { opacity: [0.65, 1], y: [28, 0] }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.8, ease: "easeOut" }}>
          <figure className="hm-hotel-photo"><img src="/images/New-Asset/Hotel/Pool.png" alt="Indoor rooftop sky pool FOX Harris Hotel Pekanbaru" loading="lazy" decoding="async" /><figcaption><h3>FOX Harris Hotel Pekanbaru</h3><p>225 kamar & suite, indoor rooftop sky pool tertinggi di Pekanbaru, MICE Ballroom, dan WTF Restaurant.</p></figcaption></figure>
          <figure className="hm-retail-photo"><img src="/images/New-Asset/Mall%20Photo/ATRIUM.png" alt="Atrium pusat perbelanjaan Pekanbaru Xchange" loading="lazy" decoding="async" /><figcaption><h3>Pekanbaru Xchange</h3><p>Lifestyle & entertainment mall terintegrasi, Cinema XXI, dan Alfresco Dining.</p></figcaption></figure>
        </motion.div>
      </section>
      <section id="vision-mission" className="hm-section hm-warm"><div className="hm-container">
        <div className="hm-vision-layout"><div><p className="hm-label">Vision & Mission</p><h2>Arah kami<br />melangkah.</h2></div><div><p className="hm-label">Visi perusahaan</p><blockquote>“Menghadirkan produk dan layanan inovatif di bisnis perhotelan untuk menciptakan imbal hasil positif bagi pemegang saham.”</blockquote></div></div>
        <div className="hm-mission-layout"><div><p className="hm-label">Misi perusahaan</p><p className="hm-mission-intro">Komitmen yang mengarahkan langkah kami setiap hari.</p></div><div className="hm-mission-panels">{officialMissions.map((mission, index) => <div className="hm-mission-item" key={mission}><button type="button" aria-expanded={activeMission === index} aria-controls={"mission-" + index} onClick={() => setActiveMission(activeMission === index ? null : index)}><span>{["Peluang yang bermakna", "Pertumbuhan berkelanjutan", "Nilai bagi pelanggan", "Bersama masyarakat"][index]}</span><ChevronDown size={19} aria-hidden="true" /></button><div id={"mission-" + index} hidden={activeMission !== index}><p>{mission}</p></div></div>)}</div></div>
      </div></section>
      <section id="core-values" className="hm-section"><div className="hm-container hm-culture-layout">
        <div className="hm-culture-intro"><p className="hm-label">Core Values & Leadership Traits</p><h2>Karakter yang<br />membangun kepercayaan.</h2><p>Nilai dan karakter kepemimpinan menjadi pedoman insan Halla Mohana, selaras dengan budaya TMT Group.</p><img src="/images/New-Asset/Hotel/Lobby.png" alt="Ruang lobi FOX Harris Hotel Pekanbaru" loading="lazy" decoding="async" /></div>
        <div><div className="hm-culture-tabs" aria-label="Kategori budaya perusahaan"><button type="button" aria-pressed={activeCultureTab === 'values'} onClick={() => setActiveCultureTab('values')}>Core Values</button><button type="button" aria-pressed={activeCultureTab === 'traits'} onClick={() => setActiveCultureTab('traits')}>Leadership Traits</button></div><motion.div key={activeCultureTab} initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} aria-live="polite" className="hm-values-list">{(activeCultureTab === 'values' ? coreValues : leadershipTraits.map(item => ({ title: item.trait, desc: item.desc }))).map(item => <article key={item.title}><h3>{item.title}</h3><p>{item.desc}</p></article>)}</motion.div></div>
      </div></section>
      <section id="company-structure" className="hm-section hm-warm"><div className="hm-container">
        <div className="hm-structure-heading"><div><p className="hm-label">Company Structure</p><h2>Bagian dari fondasi<br />yang lebih besar.</h2></div><p>Dalam ekosistem TMT Group, Halla Mohana menjalankan fokus hospitalitas dan properti komersial di bawah MahaDasha.</p></div>
        <details className="hm-structure-disclosure">
          <summary><span className="hm-structure-brand"><img src="/images/group-logos/tmt.svg" alt="" /><span><span className="hm-label">Induk grup</span><strong>PT Tiara Marga Trakindo</strong></span></span><span className="hm-structure-action"><span className="hm-open-label">Lihat struktur perusahaan</span><span className="hm-close-label">Tutup struktur perusahaan</span><ChevronDown size={18} aria-hidden="true" /></span></summary>
          <div className="hm-org" aria-label="Struktur grup TMT dengan lima entitas di kiri dan tiga entitas di kanan">
            <p className="hm-label">Entitas dalam grup TMT</p>
            <ul className="hm-org-primary">{groupCompanies.map(name => <li key={name}><CompanyIdentity name={name} /></li>)}</ul>
            <div className="hm-org-branch"><ul>{branchCompanies.map(name => <li key={name} className={name === 'PT Halla Mohana' ? 'hm-org-focus' : ''}><CompanyIdentity name={name} />{name === 'PT Halla Mohana' && <p>Hospitality & Commercial Retail Property</p>}</li>)}</ul></div>
          </div>
        </details>
        <div className="hm-office-note"><span className="hm-label">Head Office</span><p>Gedung TMT 1 Lt. 1, Jl. Cilandak KKO No. 1, Jakarta Selatan</p></div>
      </div></section>
      <section id="code-of-conduct" className="hm-section"><div className="hm-container hm-governance-layout">
        <div><p className="hm-label">Code of Conduct & Ethics</p><h2>Tumbuh dengan<br />tanggung jawab.</h2><p>Halla Mohana menjalankan bisnis secara adil, tidak memihak, etis, dan sesuai dengan nilai serta kode etik perusahaan, serta mematuhi seluruh hukum dan peraturan yang berlaku.</p><p>Integritas mendasari seluruh hubungan perusahaan, termasuk dengan pelanggan, pemasok, masyarakat, dan sesama karyawan. Karyawan tidak boleh melakukan tindakan yang dapat menimbulkan keraguan terhadap kejujuran, sikap tidak memihak, atau reputasi perusahaan.</p></div>
        <figure className="hm-governance-photo"><img src="/images/New-Asset/Hotel/Restaurant%201.png" alt="Ruang restoran FOX Harris Hotel Pekanbaru" loading="lazy" /><figcaption>Hospitalitas yang dibangun atas kepercayaan.</figcaption></figure>
      </div></section>
      <div className="hm-warm hm-contact"><div className="hm-container"><h2>Mari membangun<br />hubungan yang bernilai.</h2><a href="/contact" onClick={e => navigate(e, '/contact')} className="hm-button">Hubungi kami</a></div></div>
    </div>
  );
};
