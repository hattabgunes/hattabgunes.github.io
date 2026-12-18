/* =========================================================
   Cute Animated SVG Characters (18 Total: 3 Free, 8 Level, 7 Paid)
   Moods: calm, worried, panic, happy, rescued
   ========================================================= */

const Characters = (() => {
  const LIST = [
    'princess', 'cat', 'dog',
    'hamster', 'bunny', 'frog',
    'panda', 'koala', 'fox',
    'owl', 'knight', 'penguin',
    'mermaid', 'robot', 'dragon',
    'wizard', 'unicorn', 'phoenix'
  ];

  const META = {
    princess: {
      name: 'Prenses',
      tag: 'Kulede Mahsur',
      unlockType: 'free',
      power: { title: 'Kraliyet Kalkanı', desc: 'Su %12 daha yavaş yükselir', waterSpeedMult: 0.88 },
      lines: {
        calm: ['Beni kurtar!', 'Sana güveniyorum!'],
        worried: ['Su yükseliyor!', 'Acele et!'],
        panic: ['İMDAT!! Çok yükseldi!', 'Yardım et lütfen!'],
        happy: ['Harika hamle!', 'Su iniyor!'],
        rescued: ['Teşekkürler kahramanım!']
      }
    },
    cat: {
      name: 'Minnoş Kedi',
      tag: 'Sudan Korkar',
      unlockType: 'free',
      power: { title: 'Hızlı Pati', desc: 'Eşleşmeler +%12 fazla tahliye verir', drainMult: 1.12 },
      lines: {
        calm: ['Miyav~ Beni çıkar!', 'Patilerim kuru kalsın!'],
        worried: ['Miiyav! Islanıyorum!', 'Kuyruğum ıslandı!'],
        panic: ['MİYAAAV!!', 'Sudan nefret ederim!'],
        happy: ['Prrr~ Harika!', 'Devam et!'],
        rescued: ['Prrr! En iyi dostumsun!']
      }
    },
    dog: {
      name: 'Pati Köpek',
      tag: 'Sadık Dost',
      unlockType: 'free',
      power: { title: 'Sadık Kombo', desc: 'Kombolarda +%25 ekstra tahliye', comboBonus: 0.25 },
      lines: {
        calm: ['Hav hav! Başarabiliriz!', 'Hadi dostum!'],
        worried: ['Hav! Su geliyor!', 'Çabuk ol dostum!'],
        panic: ['HAAAV!!', 'Yüzemiyorum!'],
        happy: ['Vuhuu! Süper!', 'Su azalıyor!'],
        rescued: ['Yaşasın! Çok mutluyum!']
      }
    },
    bunny: {
      name: 'Pamuk Tavşan',
      tag: 'Hızlı Zıplar',
      unlockType: 'level',
      unlockLevel: 5,
      power: { title: 'Zıpzıp Kombo', desc: 'Kombolarda +%35 ekstra tahliye', comboBonus: 0.35 },
      lines: {
        calm: ['Hadi zıplayalım!', 'Kulaklarım tetikte!'],
        worried: ['Havuçlarım ıslanacak!', 'Biraz daha hızlı!'],
        panic: ['İMDAT! Su çok soğuk!', 'Kurtar beni!'],
        happy: ['Yaşasın! Süpersin!', 'Çok yaklaştık!'],
        rescued: ['Zıp zıp! Kurtuldum!']
      }
    },
    panda: {
      name: 'Tonton Panda',
      tag: 'Bambu Sever',
      unlockType: 'level',
      unlockLevel: 15,
      power: { title: 'Bambu Kalkanı', desc: 'Bölüme -%8 suyla başlar & su %10 yavaşlar', startWaterDelta: -8, waterSpeedMult: 0.90 },
      lines: {
        calm: ['Bambu molası bitti!', 'Sana inanıyorum!'],
        worried: ['Yuvarlanamıyorum, su var!', 'Acele edelim!'],
        panic: ['EYVAH! Batıyorum!', 'Beni buradan çıkar!'],
        happy: ['Çok iyi gidiyorsun!', 'Su çekiliyor!'],
        rescued: ['Bambu zamanı! Teşekkürler!']
      }
    },
    fox: {
      name: 'Kızıl Tilki',
      tag: 'Kurnaz Kaşif',
      unlockType: 'level',
      unlockLevel: 30,
      power: { title: 'Kurnaz Strateji', desc: 'Kombolarda +%45 ekstra tahliye', comboBonus: 0.45 },
      lines: {
        calm: ['Planı kuralım!', 'Zekânı konuştur!'],
        worried: ['Kürküm ıslanıyor!', 'Hızlı hamle lazım!'],
        panic: ['ALARM! Su doluyor!', 'Hemen çözüm bul!'],
        happy: ['Keskin hamle!', 'İşte böyle!'],
        rescued: ['Harika stratejiydi dostum!']
      }
    },
    penguin: {
      name: 'Buzul Penguen',
      tag: 'Buz Prensi',
      unlockType: 'paid',
      priceLabel: '₺49.99',
      power: { title: 'Buz Prensi', desc: 'Buzlu taşlar tek eşleşmede kırılır', instantIceBreak: true, waterDropMult: 1.10 },
      lines: {
        calm: ['Buz gibi sakinim!', 'Hadi çözelim!'],
        worried: ['Bu su biraz fazla derin!', 'Atkım ıslanıyor!'],
        panic: ['GAK! Yüzgeçlerim yoruldu!', 'İmdat!'],
        happy: ['Kaymak gibi hamle!', 'Müthiş!'],
        rescued: ['Buzul selamları! Kurtuldum!']
      }
    },
    dragon: {
      name: 'Minik Ejderha',
      tag: 'Ateş Muhafızı',
      unlockType: 'paid',
      priceLabel: '₺49.99',
      power: { title: 'Ateş Muhafızı', desc: 'Demir çekme & lavda su %30 yavaşlar', pinSlowMult: 0.70, waterSpeedMult: 0.90 },
      lines: {
        calm: ['Ateşim sönmesin!', 'Hadi göster gücünü!'],
        worried: ['Su kıvılcımlarımı söndürecek!', 'Çabuk!'],
        panic: ['FİSSS! Alevim gidiyor!', 'Kurtar beni!'],
        happy: ['İşte ejderha gücü!', 'Süper!'],
        rescued: ['Alevler yeniden parladı!']
      }
    },
    unicorn: {
      name: 'Yıldız Unicorn',
      tag: 'Efsanevi',
      unlockType: 'paid',
      priceLabel: '₺49.99',
      power: { title: 'Gökkuşağı Işıltısı', desc: '1 Pompa Taşıyla başlar & +%15 tahliye', startPumpGems: 1, drainMult: 1.15 },
      lines: {
        calm: ['Yıldızlar bizimle!', 'Büyünü kullan!'],
        worried: ['Gökkuşağım soluyor!', 'Daha hızlı!'],
        panic: ['YARDIM ET! Sular yükseldi!', 'İmdat!'],
        happy: ['Işıltılı bir hamle!', 'Harikasın!'],
        rescued: ['Gökkuşağı gibi parladın!']
      }
    },
    hamster: {
      name: 'Tombik Hamster',
      tag: 'Pofuduk Yanak',
      unlockType: 'level',
      unlockLevel: 3,
      power: { title: 'Çekirdek Enerjisi', desc: 'Eşleşmeler +%15 fazla tahliye verir', drainMult: 1.15 },
      lines: {
        calm: ['Yanaklarım hazır!', 'Hadi başlayalım!'],
        worried: ['Ayçekirdeklerim ıslanıyor!', 'Çabuk ol!'],
        panic: ['CİK CİK!! Su doluyor!', 'Kurtar beni!'],
        happy: ['Harika! Çıtır çıtır!', 'Devam et!'],
        rescued: ['Yaşasın! Çekirdek zamanı!']
      }
    },
    frog: {
      name: 'Zıpzıp Kurbağa',
      tag: 'Neşeli Yüzücü',
      unlockType: 'level',
      unlockLevel: 10,
      power: { title: 'Sıçrama Gücü', desc: 'Bölüme -%5 suyla başlar & +%15 su indirir', startWaterDelta: -5, waterDropMult: 1.15 },
      lines: {
        calm: ['Vırak! Göster kendini!', 'Sıçramaya hazırım!'],
        worried: ['Bu su biraz fazla hızlı!', 'Acele edelim!'],
        panic: ['VIRAAAK!! Taşıyor!', 'Kapıyı aç!'],
        happy: ['Zıp zıp! Süper!', 'Su çekiliyor!'],
        rescued: ['Vırak! Özgürüm!']
      }
    },
    koala: {
      name: 'Uykucu Koala',
      tag: 'Okaliptüs Dostu',
      unlockType: 'level',
      unlockLevel: 20,
      power: { title: 'Sakin Tempo', desc: 'Su %16 daha yavaş yükselir', waterSpeedMult: 0.84 },
      lines: {
        calm: ['Uykumdan uyandım!', 'Hadi çözelim!'],
        worried: ['Dalımdan düşeceğim!', 'Hızlı ol dostum!'],
        panic: ['EYVAH! Yapraklar ıslanıyor!', 'Yardım et!'],
        happy: ['Çok rahatladım!', 'Süper hamle!'],
        rescued: ['Şimdi tatlı bir uyku zamanı!']
      }
    },
    owl: {
      name: 'Bilge Baykuş',
      tag: 'Gece Gözcüsü',
      unlockType: 'level',
      unlockLevel: 40,
      power: { title: 'Gece Görüşü', desc: 'İpucu 2 sn’de yanar & +%18 tahliye', hintMs: 2000, drainMult: 1.18 },
      lines: {
        calm: ['Zekânı kullan!', 'Her hamle önemli!'],
        worried: ['Tüylerim ağırlaşıyor!', 'Daha dikkatli!'],
        panic: ['HUUU!! Vakit daralıyor!', 'Çabuk kurtar!'],
        happy: ['Bilgece bir hamle!', 'Mükemmel!'],
        rescued: ['Gecenin kahramanı sensin!']
      }
    },
    knight: {
      name: 'Cesur Şövalye',
      tag: 'Altın Zırhlı',
      unlockType: 'level',
      unlockLevel: 50,
      power: { title: 'Altın Zırh', desc: 'Kilitli taşlar tek hamlede kırılır & su %15 yavaşlar', instantLockBreak: true, waterSpeedMult: 0.85 },
      lines: {
        calm: ['Zırhım parlıyor!', 'Birlikte kazanacağız!'],
        worried: ['Zırhım suyla ağırlaşıyor!', 'İleri!'],
        panic: ['KALKANLARI KALDIRIN!!', 'Kapıyı aç!'],
        happy: ['Şövalye ruhu işte bu!', 'Harika!'],
        rescued: ['Zafer bizimdir kahraman!']
      }
    },
    mermaid: {
      name: 'Deniz Kızı',
      tag: 'Okyanus Prensesi',
      unlockType: 'paid',
      priceLabel: '₺49.99',
      power: { title: 'Okyanus Hâkimi', desc: 'Su %22 daha yavaş yükselir', waterSpeedMult: 0.78 },
      lines: {
        calm: ['Dalgalar şarkı söylüyor!', 'Hadi kurtulalım!'],
        worried: ['Burası çok kapalı!', 'Açık denize çıkmalıyım!'],
        panic: ['İMDAT! Kapı kapalı kaldı!', 'Acele et!'],
        happy: ['İnci gibi parladın!', 'Süper!'],
        rescued: ['Okyanuslar seninle gurur duyuyor!']
      }
    },
    robot: {
      name: 'Mini Robot',
      tag: 'Turbo Motor',
      unlockType: 'paid',
      priceLabel: '₺49.99',
      power: { title: 'Turbo Başlangıç', desc: 'Her tahtada 1 Pompa Taşıyla başlar', startPumpGems: 1 },
      lines: {
        calm: ['Bip bop! Sistem hazır!', 'Analiz başlıyor!'],
        worried: ['UYARI: Su teması riskli!', 'Kısa devre yakın!'],
        panic: ['BİP BİP!! Acil tahliye!', 'Hata yaklaşıyor!'],
        happy: ['Optimum hamle! %100 verim!', 'Süper!'],
        rescued: ['Görev başarıyla tamamlandı!']
      }
    },
    wizard: {
      name: 'Küçük Büyücü',
      tag: 'Yıldız Asalı',
      unlockType: 'paid',
      priceLabel: '₺49.99',
      power: { title: 'Yıldız Büyüsü', desc: 'Eşleşmeler +%20 fazla tahliye verir', drainMult: 1.20 },
      lines: {
        calm: ['Asam hazır!', 'Sihirli hamleler yap!'],
        worried: ['Büyü kitabım ıslanacak!', 'Çabuk ol!'],
        panic: ['ABRAKADABRA!! Su yükseldi!', 'Yardım!'],
        happy: ['Ne büyülü bir hamle!', 'Harikasın!'],
        rescued: ['Gerçek bir baş büyücüsün!']
      }
    },
    phoenix: {
      name: 'Anka Kuşu',
      tag: 'Altın Alev',
      unlockType: 'paid',
      priceLabel: '₺49.99',
      power: { title: 'Altın Alev', desc: '1 Süper Prizma ile başlar & su %15 yavaşlar', startSuperGems: 1, waterSpeedMult: 0.85 },
      lines: {
        calm: ['Küllerimden doğarım!', 'Alevim seninle!'],
        worried: ['Su alevimi zorluyor!', 'Hızlan!'],
        panic: ['Alevim sönüyor!!', 'Çabuk kurtar beni!'],
        happy: ['Altın kıvılcımlar!', 'Muhteşem!'],
        rescued: ['Gökyüzüne yeniden yükseldik!']
      }
    }
  };

  function getFaceFeatures(mood, type) {
    const isPanic = mood === 'panic';
    const isWorried = mood === 'worried';
    const isHappy = mood === 'happy' || mood === 'rescued';

    // Eyes
    let eyes = '';
    if (isHappy) {
      eyes = `
        <path d="M36 53 Q41 47 46 53" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M54 53 Q59 47 64 53" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>
      `;
    } else if (isPanic) {
      eyes = `
        <circle cx="41" cy="52" r="6" fill="#fff" stroke="#1e293b" stroke-width="2"/>
        <circle cx="41" cy="52" r="2.2" fill="#1e293b"/>
        <circle cx="59" cy="52" r="6" fill="#fff" stroke="#1e293b" stroke-width="2"/>
        <circle cx="59" cy="52" r="2.2" fill="#1e293b"/>
      `;
    } else {
      eyes = `
        <g class="char-eye-lid">
          <circle cx="41" cy="52" r="4.6" fill="#1e293b"/>
          <circle cx="42.6" cy="50.4" r="1.6" fill="#fff"/>
          <circle cx="59" cy="52" r="4.6" fill="#1e293b"/>
          <circle cx="60.6" cy="50.4" r="1.6" fill="#fff"/>
        </g>
      `;
    }

    // Eyebrows for worried/panic
    let brows = '';
    if (isWorried || isPanic) {
      brows = `
        <path d="M35 45 L45 42" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M65 45 L55 42" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>
      `;
    }

    // Mouth (skipped for bird beaks on calm/worried, drawn below beak on panic/happy)
    let mouth = '';
    if (type === 'penguin' || type === 'owl' || type === 'phoenix') {
      if (isPanic) {
        mouth = `<ellipse cx="50" cy="64" rx="4.5" ry="4" fill="#9f1239" stroke="#1e293b" stroke-width="1.6"/>`;
      } else if (isHappy) {
        mouth = `<path d="M44 62 Q50 67 56 62" fill="none" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>`;
      }
    } else if (isPanic) {
      mouth = `<ellipse cx="50" cy="64" rx="5.5" ry="6.5" fill="#9f1239" stroke="#1e293b" stroke-width="2"/>`;
    } else if (isWorried) {
      mouth = `<path d="M45 64 Q50 60 55 64" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>`;
    } else if (isHappy) {
      mouth = `<path d="M43 60 Q50 69 57 60 Z" fill="#f43f5e" stroke="#1e293b" stroke-width="2"/>`;
    } else if (type === 'cat' || type === 'bunny' || type === 'hamster') {
      mouth = `<path d="M44 61 Q47 64 50 61 Q53 64 56 61" fill="none" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>`;
    } else if (type === 'dog') {
      mouth = `
        <path d="M44 61 Q50 66 56 61" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M48 63 Q50 69 52 63" fill="#fb7185"/>
      `;
    } else {
      mouth = `<path d="M45 62 Q50 66 55 62" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>`;
    }

    // Sweat drop
    const sweat = (isWorried || isPanic)
      ? `<path d="M74 37 Q78 44 74 47 Q70 44 74 37 Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1"/>`
      : '';

    return `${brows}${eyes}${mouth}${sweat}`;
  }

  function renderPrincess(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <path d="M24 44 Q20 74 28 88 L72 88 Q80 74 76 44 Z" fill="#d97706"/>
          <path d="M34 73 L66 73 L76 100 L24 100 Z" fill="#ec4899" stroke="#be185d" stroke-width="2"/>
          <path d="M42 73 L58 73 L62 100 L38 100 Z" fill="#f9a8d4" opacity="0.65"/>
          <path d="${up ? 'M35 76 L20 58' : 'M35 77 L24 88'}" stroke="#fde2c4" stroke-width="6" stroke-linecap="round"/>
          <path d="${up ? 'M65 76 L80 58' : 'M65 77 L76 88'}" stroke="#fde2c4" stroke-width="6" stroke-linecap="round"/>
          <circle cx="50" cy="52" r="23" fill="#fde2c4" stroke="#eab38c" stroke-width="2"/>
          <path d="M27 48 Q34 26 50 28 Q66 26 73 48 Q62 36 50 38 Q38 36 27 48 Z" fill="#f59e0b"/>
          <path d="M37 30 L40 16 L47 24 L50 13 L53 24 L60 16 L63 30 Z" fill="#fde047" stroke="#ca8a04" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="50" cy="24" r="2.3" fill="#ec4899"/>
          <ellipse cx="34" cy="58" rx="4.2" ry="2.6" fill="#fda4af" opacity="0.75"/>
          <ellipse cx="66" cy="58" rx="4.2" ry="2.6" fill="#fda4af" opacity="0.75"/>
          ${getFaceFeatures(mood, 'princess')}
        </g>
      </svg>
    `;
  }

  function renderCat(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <path d="M68 88 Q88 86 85 68" fill="none" stroke="#fb923c" stroke-width="7" stroke-linecap="round"/>
          <ellipse cx="50" cy="84" rx="22" ry="18" fill="#fdba74" stroke="#ea580c" stroke-width="2"/>
          <ellipse cx="50" cy="86" rx="12" ry="11" fill="#ffedd5"/>
          <circle cx="${up ? '26' : '34'}" cy="${up ? '70' : '94'}" r="6" fill="#ffedd5" stroke="#ea580c" stroke-width="1.8"/>
          <circle cx="${up ? '74' : '66'}" cy="${up ? '70' : '94'}" r="6" fill="#ffedd5" stroke="#ea580c" stroke-width="1.8"/>
          <path d="M29 44 L24 20 L44 33 Z" fill="#fb923c" stroke="#ea580c" stroke-width="2" stroke-linejoin="round"/>
          <path d="M31 40 L28 26 L40 34 Z" fill="#fda4af"/>
          <path d="M71 44 L76 20 L56 33 Z" fill="#fb923c" stroke="#ea580c" stroke-width="2" stroke-linejoin="round"/>
          <path d="M69 40 L72 26 L60 34 Z" fill="#fda4af"/>
          <ellipse cx="50" cy="52" rx="25" ry="22" fill="#fdba74" stroke="#ea580c" stroke-width="2"/>
          <path d="M46 31 L46 38 M50 30 L50 39 M54 31 L54 38" stroke="#ea580c" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M22 54 L32 56 M21 60 L32 60 M78 54 L68 56 M79 60 L68 60" stroke="#9a3412" stroke-width="1.6" stroke-linecap="round"/>
          <polygon points="47,56 53,56 50,59.5" fill="#fb7185"/>
          <ellipse cx="34" cy="59" rx="4" ry="2.4" fill="#fda4af" opacity="0.7"/>
          <ellipse cx="66" cy="59" rx="4" ry="2.4" fill="#fda4af" opacity="0.7"/>
          ${getFaceFeatures(mood, 'cat')}
        </g>
      </svg>
    `;
  }

  function renderDog(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <path d="M70 86 Q86 78 82 66" fill="none" stroke="#b45309" stroke-width="7" stroke-linecap="round"/>
          <ellipse cx="50" cy="84" rx="23" ry="18" fill="#d97706" stroke="#92400e" stroke-width="2"/>
          <ellipse cx="50" cy="86" rx="13" ry="11" fill="#fef3c7"/>
          <rect x="35" y="69" width="30" height="7" rx="3.5" fill="#ef4444"/>
          <circle cx="50" cy="76" r="3.5" fill="#fde047"/>
          <ellipse cx="24" cy="52" rx="8" ry="16" transform="rotate(14 24 52)" fill="#92400e" stroke="#78350f" stroke-width="2"/>
          <ellipse cx="76" cy="52" rx="8" ry="16" transform="rotate(-14 76 52)" fill="#92400e" stroke="#78350f" stroke-width="2"/>
          <ellipse cx="50" cy="50" rx="24" ry="22" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>
          <circle cx="41" cy="50" r="8.5" fill="#fef3c7" opacity="0.85"/>
          <ellipse cx="50" cy="60" rx="11" ry="8" fill="#fef3c7"/>
          <ellipse cx="50" cy="56.5" rx="4.5" ry="3.2" fill="#1e293b"/>
          <circle cx="${up ? '26' : '35'}" cy="${up ? '72' : '95'}" r="6" fill="#fef3c7" stroke="#92400e" stroke-width="1.8"/>
          <circle cx="${up ? '74' : '65'}" cy="${up ? '72' : '95'}" r="6" fill="#fef3c7" stroke="#92400e" stroke-width="1.8"/>
          ${getFaceFeatures(mood, 'dog')}
        </g>
      </svg>
    `;
  }

  function renderBunny(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <!-- Fluffy Cotton Tail -->
          <circle cx="72" cy="88" r="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
          <!-- Ears -->
          <ellipse cx="38" cy="21" rx="7.5" ry="18" transform="rotate(-8 38 21)" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
          <ellipse cx="38" cy="22" rx="3.8" ry="12" transform="rotate(-8 38 22)" fill="#fda4af"/>
          <ellipse cx="62" cy="21" rx="7.5" ry="18" transform="rotate(8 62 21)" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
          <ellipse cx="62" cy="22" rx="3.8" ry="12" transform="rotate(8 62 22)" fill="#fda4af"/>
          <!-- Body -->
          <ellipse cx="50" cy="84" rx="20" ry="17" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
          <ellipse cx="50" cy="86" rx="11" ry="10" fill="#ffe4e6"/>
          <!-- Bowtie -->
          <polygon points="43,72 50,75 43,78" fill="#f43f5e"/>
          <polygon points="57,72 50,75 57,78" fill="#f43f5e"/>
          <circle cx="50" cy="75" r="2.3" fill="#be123c"/>
          <!-- Paws -->
          <circle cx="${up ? '26' : '35'}" cy="${up ? '70' : '94'}" r="5.8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>
          <circle cx="${up ? '74' : '65'}" cy="${up ? '70' : '94'}" r="5.8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>
          <!-- Head -->
          <ellipse cx="50" cy="53" rx="24" ry="21" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
          <!-- Cheeks & Pink Nose -->
          <ellipse cx="34" cy="58" rx="4.2" ry="2.6" fill="#fda4af" opacity="0.8"/>
          <ellipse cx="66" cy="58" rx="4.2" ry="2.6" fill="#fda4af" opacity="0.8"/>
          <ellipse cx="50" cy="56.5" rx="3.4" ry="2.3" fill="#fb7185"/>
          ${getFaceFeatures(mood, 'bunny')}
        </g>
      </svg>
    `;
  }

  function renderPanda(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <!-- Round Black Ears -->
          <circle cx="30" cy="34" r="9.5" fill="#1e293b"/>
          <circle cx="70" cy="34" r="9.5" fill="#1e293b"/>
          <!-- Body -->
          <ellipse cx="50" cy="84" rx="23" ry="18" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
          <path d="M31 74 Q50 82 69 74 L66 80 Q50 87 34 80 Z" fill="#1e293b"/>
          <!-- Bamboo Scarf -->
          <rect x="36" y="70" width="28" height="6" rx="3" fill="#22c55e" stroke="#15803d" stroke-width="1.5"/>
          <!-- Paws -->
          <circle cx="${up ? '25' : '34'}" cy="${up ? '69' : '94'}" r="6.2" fill="#1e293b"/>
          <circle cx="${up ? '75' : '66'}" cy="${up ? '69' : '94'}" r="6.2" fill="#1e293b"/>
          <!-- Head -->
          <ellipse cx="50" cy="52" rx="25" ry="22" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>
          <!-- Subtle Panda Eye Patches (Light enough to keep dark pupils legible) -->
          <ellipse cx="40" cy="52" rx="7.5" ry="6.2" transform="rotate(-18 40 52)" fill="#94a3b8" opacity="0.45"/>
          <ellipse cx="60" cy="52" rx="7.5" ry="6.2" transform="rotate(18 60 52)" fill="#94a3b8" opacity="0.45"/>
          <!-- Cheeks & Nose -->
          <ellipse cx="33" cy="60" rx="4" ry="2.5" fill="#fda4af" opacity="0.75"/>
          <ellipse cx="67" cy="60" rx="4" ry="2.5" fill="#fda4af" opacity="0.75"/>
          <ellipse cx="50" cy="56.5" rx="4" ry="2.6" fill="#1e293b"/>
          ${getFaceFeatures(mood, 'panda')}
        </g>
      </svg>
    `;
  }

  function renderFox(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <!-- Bushy Tail -->
          <path d="M67 88 Q90 84 86 64 Q76 68 68 82 Z" fill="#ea580c" stroke="#9a3412" stroke-width="2"/>
          <path d="M81 74 Q87 69 86 64 Q79 65 77 71 Z" fill="#ffffff"/>
          <!-- Body -->
          <ellipse cx="50" cy="84" rx="21" ry="17" fill="#f97316" stroke="#c2410c" stroke-width="2"/>
          <ellipse cx="50" cy="86" rx="11" ry="10" fill="#fff7ed"/>
          <!-- Green Adventurer Scarf -->
          <rect x="35" y="70" width="30" height="6.5" rx="3" fill="#16a34a" stroke="#14532d" stroke-width="1.5"/>
          <path d="M55 75 L61 84 L51 82 Z" fill="#22c55e"/>
          <!-- Paws -->
          <circle cx="${up ? '26' : '35'}" cy="${up ? '70' : '95'}" r="5.6" fill="#431407"/>
          <circle cx="${up ? '74' : '65'}" cy="${up ? '70' : '95'}" r="5.6" fill="#431407"/>
          <!-- Pointed Ears -->
          <path d="M27 44 L23 18 L44 33 Z" fill="#f97316" stroke="#c2410c" stroke-width="2" stroke-linejoin="round"/>
          <path d="M26 28 L23 18 L34 25 Z" fill="#431407"/>
          <path d="M73 44 L77 18 L56 33 Z" fill="#f97316" stroke="#c2410c" stroke-width="2" stroke-linejoin="round"/>
          <path d="M74 28 L77 18 L66 25 Z" fill="#431407"/>
          <!-- Head -->
          <ellipse cx="50" cy="52" rx="24" ry="21" fill="#f97316" stroke="#c2410c" stroke-width="2"/>
          <!-- White Cheek Fur -->
          <path d="M27 56 Q38 56 50 66 Q62 56 73 56 Q68 72 50 73 Q32 72 27 56 Z" fill="#fff7ed"/>
          <ellipse cx="50" cy="57" rx="3.8" ry="2.6" fill="#1e293b"/>
          ${getFaceFeatures(mood, 'fox')}
        </g>
      </svg>
    `;
  }

  function renderPenguin(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <!-- Flippers -->
          <ellipse cx="${up ? '22' : '27'}" cy="${up ? '68' : '81'}" rx="7" ry="13" transform="rotate(${up ? '42' : '20'} ${up ? '22' : '27'} ${up ? '68' : '81'})" fill="#1e3a8a" stroke="#0f172a" stroke-width="2"/>
          <ellipse cx="${up ? '78' : '73'}" cy="${up ? '68' : '81'}" rx="7" ry="13" transform="rotate(${up ? '-42' : '-20'} ${up ? '78' : '73'} ${up ? '68' : '81'})" fill="#1e3a8a" stroke="#0f172a" stroke-width="2"/>
          <!-- Feet -->
          <ellipse cx="38" cy="98" rx="8" ry="4" fill="#f97316" stroke="#9a3412" stroke-width="1.5"/>
          <ellipse cx="62" cy="98" rx="8" ry="4" fill="#f97316" stroke="#9a3412" stroke-width="1.5"/>
          <!-- Body -->
          <ellipse cx="50" cy="81" rx="23" ry="19" fill="#1e3a8a" stroke="#0f172a" stroke-width="2"/>
          <ellipse cx="50" cy="83" rx="15" ry="14" fill="#f8fafc"/>
          <!-- Red Winter Scarf -->
          <rect x="31" y="67" width="38" height="8" rx="4" fill="#ef4444" stroke="#991b1b" stroke-width="1.6"/>
          <path d="M56 74 L63 87 L53 86 Z" fill="#dc2626"/>
          <!-- Head -->
          <circle cx="50" cy="50" r="24" fill="#1e3a8a" stroke="#0f172a" stroke-width="2"/>
          <!-- White Face Mask -->
          <path d="M31 53 C31 41 43 40 50 46 C57 40 69 41 69 53 C69 65 60 70 50 70 C40 70 31 65 31 53 Z" fill="#f8fafc"/>
          <!-- Cheeks -->
          <ellipse cx="35" cy="58" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.8"/>
          <ellipse cx="65" cy="58" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.8"/>
          <!-- Orange Beak -->
          <polygon points="44,56 56,56 50,62" fill="#f59e0b" stroke="#b45309" stroke-width="1.5" stroke-linejoin="round"/>
          ${getFaceFeatures(mood, 'penguin')}
        </g>
      </svg>
    `;
  }

  function renderDragon(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <!-- Wings -->
          <path d="M29 74 L11 ${up ? '52' : '64'} L22 80 Z" fill="#f59e0b" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/>
          <path d="M71 74 L89 ${up ? '52' : '64'} L78 80 Z" fill="#f59e0b" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/>
          <!-- Flame Tail -->
          <path d="M68 88 Q85 88 86 74" fill="none" stroke="#10b981" stroke-width="6" stroke-linecap="round"/>
          <path d="M86 74 Q82 65 88 61 Q92 67 86 74 Z" fill="#f97316"/>
          <!-- Body -->
          <ellipse cx="50" cy="84" rx="22" ry="17" fill="#10b981" stroke="#047857" stroke-width="2"/>
          <ellipse cx="50" cy="86" rx="12" ry="12" fill="#fde68a"/>
          <path d="M40 82 H60 M40 89 H60" stroke="#d97706" stroke-width="1.6" opacity="0.6"/>
          <!-- Paws -->
          <circle cx="${up ? '26' : '35'}" cy="${up ? '70' : '94'}" r="5.5" fill="#34d399" stroke="#047857" stroke-width="1.8"/>
          <circle cx="${up ? '74' : '65'}" cy="${up ? '70' : '94'}" r="5.5" fill="#34d399" stroke="#047857" stroke-width="1.8"/>
          <!-- Little Horns -->
          <path d="M35 34 L28 19 L42 29 Z" fill="#fbbf24" stroke="#b45309" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M65 34 L72 19 L58 29 Z" fill="#fbbf24" stroke="#b45309" stroke-width="1.8" stroke-linejoin="round"/>
          <!-- Head -->
          <ellipse cx="50" cy="52" rx="24" ry="21" fill="#10b981" stroke="#047857" stroke-width="2"/>
          <!-- Snout Crest & Nostrils -->
          <ellipse cx="50" cy="59" rx="12" ry="7" fill="#6ee7b7" opacity="0.7"/>
          <circle cx="46" cy="57" r="1.4" fill="#064e3b"/>
          <circle cx="54" cy="57" r="1.4" fill="#064e3b"/>
          <ellipse cx="33" cy="58" rx="4" ry="2.4" fill="#fda4af" opacity="0.7"/>
          <ellipse cx="67" cy="58" rx="4" ry="2.4" fill="#fda4af" opacity="0.7"/>
          ${getFaceFeatures(mood, 'dragon')}
        </g>
      </svg>
    `;
  }

  function renderUnicorn(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <!-- Pastel Tail -->
          <path d="M70 86 Q88 82 86 67" fill="none" stroke="#f472b6" stroke-width="6.5" stroke-linecap="round"/>
          <!-- Body -->
          <ellipse cx="50" cy="84" rx="21" ry="17" fill="#f8fafc" stroke="#c084fc" stroke-width="2"/>
          <!-- Star Emblem -->
          <polygon points="50,77 52,82 57,82 53,85 55,90 50,87 45,90 47,85 43,82 48,82" fill="#fde047" stroke="#eab308" stroke-width="1"/>
          <!-- Hooves -->
          <circle cx="${up ? '26' : '35'}" cy="${up ? '70' : '94'}" r="5.6" fill="#c084fc" stroke="#7e22ce" stroke-width="1.8"/>
          <circle cx="${up ? '74' : '65'}" cy="${up ? '70' : '94'}" r="5.6" fill="#c084fc" stroke="#7e22ce" stroke-width="1.8"/>
          <!-- Ears -->
          <path d="M31 40 L26 23 L41 32 Z" fill="#f8fafc" stroke="#c084fc" stroke-width="2" stroke-linejoin="round"/>
          <path d="M69 40 L74 23 L59 32 Z" fill="#f8fafc" stroke="#c084fc" stroke-width="2" stroke-linejoin="round"/>
          <!-- Rainbow Mane -->
          <ellipse cx="38" cy="34" rx="8" ry="6" fill="#f472b6"/>
          <ellipse cx="50" cy="31" rx="8" ry="6" fill="#38bdf8"/>
          <ellipse cx="62" cy="34" rx="8" ry="6" fill="#a855f7"/>
          <!-- Golden Spiral Horn -->
          <polygon points="44,30 50,9 56,30" fill="#fde047" stroke="#ca8a04" stroke-width="2" stroke-linejoin="round"/>
          <path d="M46 24 L54 21 M47 18 L52 16" stroke="#ca8a04" stroke-width="1.6"/>
          <!-- Head -->
          <ellipse cx="50" cy="52" rx="23" ry="20" fill="#ffffff" stroke="#c084fc" stroke-width="2"/>
          <ellipse cx="50" cy="60" rx="11" ry="6.5" fill="#fce7f3"/>
          <ellipse cx="34" cy="58" rx="4" ry="2.5" fill="#f9a8d4" opacity="0.85"/>
          <ellipse cx="66" cy="58" rx="4" ry="2.5" fill="#f9a8d4" opacity="0.85"/>
          ${getFaceFeatures(mood, 'unicorn')}
        </g>
      </svg>
    `;
  }

  function renderHamster(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <circle cx="71" cy="89" r="5.5" fill="#fde68a" stroke="#d97706" stroke-width="1.8"/>
          <ellipse cx="50" cy="84" rx="23" ry="17" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
          <ellipse cx="50" cy="86" rx="14" ry="12" fill="#fef3c7"/>
          <circle cx="33" cy="34" r="7.5" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
          <circle cx="33" cy="34" r="4" fill="#fda4af"/>
          <circle cx="67" cy="34" r="7.5" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
          <circle cx="67" cy="34" r="4" fill="#fda4af"/>
          <ellipse cx="50" cy="53" rx="26" ry="22" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
          <!-- Puffy Hamster Cheeks -->
          <ellipse cx="32" cy="59" rx="9" ry="7.5" fill="#fef3c7"/>
          <ellipse cx="68" cy="59" rx="9" ry="7.5" fill="#fef3c7"/>
          <ellipse cx="32" cy="59" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.75"/>
          <ellipse cx="68" cy="59" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.75"/>
          <polygon points="47,56 53,56 50,59.5" fill="#fb7185"/>
          ${!up ? `<ellipse cx="50" cy="83" rx="4.5" ry="6.5" fill="#475569" stroke="#1e293b" stroke-width="1.5"/><line x1="50" y1="77" x2="50" y2="89" stroke="#e2e8f0" stroke-width="1.4"/>` : ''}
          <circle cx="${up ? '25' : '40'}" cy="${up ? '70' : '84'}" r="5.5" fill="#fef3c7" stroke="#b45309" stroke-width="1.8"/>
          <circle cx="${up ? '75' : '60'}" cy="${up ? '70' : '84'}" r="5.5" fill="#fef3c7" stroke="#b45309" stroke-width="1.8"/>
          ${getFaceFeatures(mood, 'hamster')}
        </g>
      </svg>
    `;
  }

  function renderFrog(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <ellipse cx="34" cy="96" rx="9" ry="4.5" fill="#22c55e" stroke="#15803d" stroke-width="1.8"/>
          <ellipse cx="66" cy="96" rx="9" ry="4.5" fill="#22c55e" stroke="#15803d" stroke-width="1.8"/>
          <ellipse cx="50" cy="83" rx="22" ry="17" fill="#4ade80" stroke="#15803d" stroke-width="2"/>
          <ellipse cx="50" cy="85" rx="14" ry="12" fill="#fef9c3"/>
          <!-- Top Frog Eye-Bumps (decorative above eyes) -->
          <circle cx="36" cy="34" r="9.5" fill="#4ade80" stroke="#15803d" stroke-width="2"/>
          <circle cx="64" cy="34" r="9.5" fill="#4ade80" stroke="#15803d" stroke-width="2"/>
          <!-- Cute Leaf Crown -->
          <path d="M44 31 Q50 20 57 30 Q50 34 44 31 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.5"/>
          <!-- Head -->
          <ellipse cx="50" cy="54" rx="26" ry="20" fill="#4ade80" stroke="#15803d" stroke-width="2"/>
          <ellipse cx="32" cy="59" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.8"/>
          <ellipse cx="68" cy="59" rx="4.5" ry="2.8" fill="#fda4af" opacity="0.8"/>
          <circle cx="46" cy="56" r="1.4" fill="#14532d"/>
          <circle cx="54" cy="56" r="1.4" fill="#14532d"/>
          <circle cx="${up ? '24' : '34'}" cy="${up ? '68' : '90'}" r="5.5" fill="#86efac" stroke="#15803d" stroke-width="1.8"/>
          <circle cx="${up ? '76' : '66'}" cy="${up ? '68' : '90'}" r="5.5" fill="#86efac" stroke="#15803d" stroke-width="1.8"/>
          ${getFaceFeatures(mood, 'frog')}
        </g>
      </svg>
    `;
  }

  function renderKoala(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <!-- Big Fluffy Ears -->
          <circle cx="24" cy="44" r="13" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
          <circle cx="24" cy="45" r="7.5" fill="#f1f5f9"/>
          <circle cx="76" cy="44" r="13" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
          <circle cx="76" cy="45" r="7.5" fill="#f1f5f9"/>
          <!-- Eucalyptus Leaf -->
          <path d="M68 27 Q79 20 80 31 Q71 34 68 27 Z" fill="#22c55e" stroke="#15803d" stroke-width="1.5"/>
          <!-- Body -->
          <ellipse cx="50" cy="84" rx="22" ry="17" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
          <ellipse cx="50" cy="86" rx="12" ry="11" fill="#f8fafc"/>
          <circle cx="${up ? '26' : '34'}" cy="${up ? '70' : '94'}" r="5.8" fill="#cbd5e1" stroke="#475569" stroke-width="1.8"/>
          <circle cx="${up ? '74' : '66'}" cy="${up ? '70' : '94'}" r="5.8" fill="#cbd5e1" stroke="#475569" stroke-width="1.8"/>
          <!-- Head -->
          <ellipse cx="50" cy="52" rx="24" ry="21" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
          <ellipse cx="33" cy="58" rx="4" ry="2.5" fill="#fda4af" opacity="0.75"/>
          <ellipse cx="67" cy="58" rx="4" ry="2.5" fill="#fda4af" opacity="0.75"/>
          <!-- Big Koala Oval Nose -->
          <ellipse cx="50" cy="56" rx="5.5" ry="7" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
          <ellipse cx="48.5" cy="53.5" rx="1.6" ry="2.2" fill="#94a3b8" opacity="0.65"/>
          ${getFaceFeatures(mood, 'koala')}
        </g>
      </svg>
    `;
  }

  function renderOwl(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <!-- Wings -->
          <ellipse cx="${up ? '20' : '26'}" cy="${up ? '68' : '81'}" rx="7.5" ry="14" transform="rotate(${up ? '42' : '16'} ${up ? '20' : '26'} ${up ? '68' : '81'})" fill="#92400e" stroke="#451a03" stroke-width="2"/>
          <ellipse cx="${up ? '80' : '74'}" cy="${up ? '68' : '81'}" rx="7.5" ry="14" transform="rotate(${up ? '-42' : '-16'} ${up ? '80' : '74'} ${up ? '68' : '81'})" fill="#92400e" stroke="#451a03" stroke-width="2"/>
          <!-- Feet -->
          <path d="M37 97 L34 101 M39 97 L39 102 M41 97 L44 101" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M59 97 L56 101 M61 97 L61 102 M63 97 L66 101" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/>
          <!-- Body -->
          <ellipse cx="50" cy="81" rx="23" ry="18" fill="#b45309" stroke="#78350f" stroke-width="2"/>
          <ellipse cx="50" cy="84" rx="14" ry="12" fill="#fef3c7"/>
          <path d="M43 81 Q46 84 49 81 M51 81 Q54 84 57 81 M46 88 Q50 91 54 88" fill="none" stroke="#b45309" stroke-width="1.8" stroke-linecap="round"/>
          <!-- Ear Tufts -->
          <path d="M29 39 L23 23 L41 32 Z" fill="#92400e" stroke="#451a03" stroke-width="2" stroke-linejoin="round"/>
          <path d="M71 39 L77 23 L59 32 Z" fill="#92400e" stroke="#451a03" stroke-width="2" stroke-linejoin="round"/>
          <!-- Head & Cream Facial Disc -->
          <ellipse cx="50" cy="51" rx="24" ry="21" fill="#b45309" stroke="#78350f" stroke-width="2"/>
          <circle cx="40" cy="52" r="10.5" fill="#fef3c7"/>
          <circle cx="60" cy="52" r="10.5" fill="#fef3c7"/>
          <!-- Golden Beak -->
          <polygon points="46,56 54,56 50,62" fill="#f59e0b" stroke="#92400e" stroke-width="1.5" stroke-linejoin="round"/>
          ${getFaceFeatures(mood, 'owl')}
        </g>
      </svg>
    `;
  }

  function renderKnight(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <!-- Red Cape -->
          <path d="M30 72 L20 98 L80 98 L70 72 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
          <!-- Silver Armor Body -->
          <rect x="33" y="72" width="34" height="26" rx="8" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
          <polygon points="50,77 52,82 57,82 53,85 55,90 50,87 45,90 47,85 43,82 48,82" fill="#fbbf24" stroke="#b45309" stroke-width="1"/>
          <!-- Gauntlets -->
          <circle cx="${up ? '23' : '31'}" cy="${up ? '66' : '88'}" r="6" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
          <circle cx="${up ? '77' : '69'}" cy="${up ? '66' : '88'}" r="6" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
          <!-- Helmet Plume -->
          <path d="M44 26 Q38 11 54 11 Q65 13 58 26 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
          <!-- Helmet -->
          <circle cx="50" cy="50" r="24" fill="#cbd5e1" stroke="#475569" stroke-width="2.2"/>
          <!-- Open Faceplate -->
          <rect x="31" y="39" width="38" height="28" rx="12" fill="#fde2c4" stroke="#64748b" stroke-width="2"/>
          <ellipse cx="34" cy="58" rx="3.5" ry="2.2" fill="#fda4af" opacity="0.75"/>
          <ellipse cx="66" cy="58" rx="3.5" ry="2.2" fill="#fda4af" opacity="0.75"/>
          ${getFaceFeatures(mood, 'knight')}
        </g>
      </svg>
    `;
  }

  function renderMermaid(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <!-- Flowing Aqua Hair Back -->
          <path d="M23 44 Q18 72 26 84 L74 84 Q82 72 77 44 Z" fill="#06b6d4"/>
          <!-- Shimmering Teal Mermaid Tail -->
          <path d="M38 74 L62 74 Q64 90 50 96 Q36 90 38 74 Z" fill="#14b8a6" stroke="#0f766e" stroke-width="2"/>
          <path d="M50 94 L35 103 L47 99 L50 104 L53 99 L65 103 Z" fill="#2dd4bf" stroke="#0f766e" stroke-width="1.8" stroke-linejoin="round"/>
          <!-- Seashell Top -->
          <circle cx="43" cy="76" r="5.5" fill="#c084fc" stroke="#7e22ce" stroke-width="1.5"/>
          <circle cx="57" cy="76" r="5.5" fill="#c084fc" stroke="#7e22ce" stroke-width="1.5"/>
          <!-- Arms -->
          <path d="${up ? 'M36 74 L21 57' : 'M36 75 L25 85'}" stroke="#fde2c4" stroke-width="5.5" stroke-linecap="round"/>
          <path d="${up ? 'M64 74 L79 57' : 'M64 75 L75 85'}" stroke="#fde2c4" stroke-width="5.5" stroke-linecap="round"/>
          <!-- Head -->
          <circle cx="50" cy="51" r="22" fill="#fde2c4" stroke="#eab38c" stroke-width="2"/>
          <!-- Aqua Bangs & Starfish Hairclip -->
          <path d="M28 48 Q34 25 50 27 Q66 25 72 48 Q61 36 50 38 Q39 36 28 48 Z" fill="#22d3ee"/>
          <circle cx="67" cy="34" r="5" fill="#f472b6" stroke="#be185d" stroke-width="1.5"/>
          <ellipse cx="34" cy="58" rx="4" ry="2.4" fill="#fda4af" opacity="0.75"/>
          <ellipse cx="66" cy="58" rx="4" ry="2.4" fill="#fda4af" opacity="0.75"/>
          ${getFaceFeatures(mood, 'mermaid')}
        </g>
      </svg>
    `;
  }

  function renderRobot(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <!-- Antenna -->
          <line x1="50" y1="27" x2="50" y2="15" stroke="#64748b" stroke-width="3.5" stroke-linecap="round"/>
          <circle cx="50" cy="13" r="4.5" fill="${mood === 'panic' ? '#fb7185' : '#38bdf8'}" stroke="#0284c7" stroke-width="1.5"/>
          <!-- Arms -->
          <path d="${up ? 'M32 76 L18 58' : 'M32 77 L22 90'}" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
          <path d="${up ? 'M68 76 L82 58' : 'M68 77 L78 90'}" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
          <circle cx="${up ? '18' : '22'}" cy="${up ? '58' : '90'}" r="4.5" fill="#38bdf8"/>
          <circle cx="${up ? '82' : '78'}" cy="${up ? '58' : '90'}" r="4.5" fill="#38bdf8"/>
          <!-- Body -->
          <rect x="33" y="73" width="34" height="26" rx="8" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
          <circle cx="50" cy="86" r="6.5" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="2"/>
          <!-- Ear Bolts -->
          <rect x="20" y="46" width="6" height="12" rx="2.5" fill="#38bdf8" stroke="#0369a1" stroke-width="1.5"/>
          <rect x="74" y="46" width="6" height="12" rx="2.5" fill="#38bdf8" stroke="#0369a1" stroke-width="1.5"/>
          <!-- Head Shell & Bright Screen -->
          <rect x="25" y="27" width="50" height="44" rx="14" fill="#cbd5e1" stroke="#475569" stroke-width="2.2"/>
          <rect x="31" y="34" width="38" height="33" rx="9" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.8"/>
          ${getFaceFeatures(mood, 'robot')}
        </g>
      </svg>
    `;
  }

  function renderWizard(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <!-- Blue Starry Robe -->
          <path d="M33 72 L67 72 L75 100 L25 100 Z" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2"/>
          <path d="M45 72 L55 72 L58 100 L42 100 Z" fill="#fde047" opacity="0.8"/>
          <!-- Star Wand -->
          <line x1="${up ? '78' : '74'}" y1="${up ? '62' : '84'}" x2="${up ? '88' : '84'}" y2="${up ? '42' : '64'}" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>
          <polygon points="${up ? '88,36 90,40 94,40 91,43 92,47 88,45 84,47 85,43 82,40 86,40' : '84,58 86,62 90,62 87,65 88,69 84,67 80,69 81,65 78,62 82,62'}" fill="#fde047"/>
          <!-- Hands -->
          <circle cx="${up ? '24' : '31'}" cy="${up ? '62' : '86'}" r="5" fill="#fde2c4" stroke="#eab38c" stroke-width="1.5"/>
          <circle cx="${up ? '78' : '73'}" cy="${up ? '62' : '85'}" r="5" fill="#fde2c4" stroke="#eab38c" stroke-width="1.5"/>
          <!-- Head -->
          <circle cx="50" cy="54" r="21" fill="#fde2c4" stroke="#eab38c" stroke-width="2"/>
          <ellipse cx="35" cy="59" rx="3.8" ry="2.3" fill="#fda4af" opacity="0.75"/>
          <ellipse cx="65" cy="59" rx="3.8" ry="2.3" fill="#fda4af" opacity="0.75"/>
          <!-- Pointed Wizard Hat -->
          <polygon points="32,37 52,8 68,37" fill="#312e81" stroke="#1e1b4b" stroke-width="2" stroke-linejoin="round"/>
          <ellipse cx="50" cy="38" rx="28" ry="6" fill="#4338ca" stroke="#1e1b4b" stroke-width="2"/>
          <rect x="37" y="30" width="26" height="5" rx="2" fill="#fbbf24"/>
          <circle cx="52" cy="22" r="2" fill="#fef08a"/>
          ${getFaceFeatures(mood, 'wizard')}
        </g>
      </svg>
    `;
  }

  function renderPhoenix(mood) {
    const up = mood === 'panic' || mood === 'happy' || mood === 'rescued';
    return `
      <svg class="char-svg mood-${mood}" viewBox="0 0 100 106" xmlns="http://www.w3.org/2000/svg">
        <g class="char-body-group">
          <!-- Flame Tail Plumes -->
          <path d="M40 94 Q34 104 44 104 Q50 100 50 105 Q58 102 60 94 Z" fill="#f97316"/>
          <!-- Fiery Wings -->
          <path d="M29 76 L9 ${up ? '48' : '66'} L24 84 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="2" stroke-linejoin="round"/>
          <path d="M71 76 L91 ${up ? '48' : '66'} L76 84 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="2" stroke-linejoin="round"/>
          <!-- Body -->
          <ellipse cx="50" cy="82" rx="21" ry="17" fill="#f97316" stroke="#c2410c" stroke-width="2"/>
          <ellipse cx="50" cy="84" rx="13" ry="12" fill="#fef08a"/>
          <!-- Flame Head Crest -->
          <path d="M42 32 L38 14 L48 25 L52 10 L56 25 L64 15 L59 32 Z" fill="#facc15" stroke="#ea580c" stroke-width="1.8" stroke-linejoin="round"/>
          <!-- Head & Warm Gold Face -->
          <circle cx="50" cy="52" r="23" fill="#f97316" stroke="#c2410c" stroke-width="2"/>
          <ellipse cx="50" cy="54" rx="18" ry="15" fill="#fef3c7"/>
          <ellipse cx="35" cy="58" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.75"/>
          <ellipse cx="65" cy="58" rx="3.8" ry="2.2" fill="#fda4af" opacity="0.75"/>
          <!-- Golden Beak -->
          <polygon points="46,56 54,56 50,62" fill="#f59e0b" stroke="#92400e" stroke-width="1.5" stroke-linejoin="round"/>
          ${getFaceFeatures(mood, 'phoenix')}
        </g>
      </svg>
    `;
  }

  function render(type, mood = 'calm') {
    switch (type) {
      case 'cat': return renderCat(mood);
      case 'dog': return renderDog(mood);
      case 'bunny': return renderBunny(mood);
      case 'panda': return renderPanda(mood);
      case 'fox': return renderFox(mood);
      case 'penguin': return renderPenguin(mood);
      case 'dragon': return renderDragon(mood);
      case 'unicorn': return renderUnicorn(mood);
      case 'hamster': return renderHamster(mood);
      case 'frog': return renderFrog(mood);
      case 'koala': return renderKoala(mood);
      case 'owl': return renderOwl(mood);
      case 'knight': return renderKnight(mood);
      case 'mermaid': return renderMermaid(mood);
      case 'robot': return renderRobot(mood);
      case 'wizard': return renderWizard(mood);
      case 'phoenix': return renderPhoenix(mood);
      default: return renderPrincess(mood);
    }
  }

  function getLine(type, mood) {
    const list = (META[type] || META.princess).lines[mood] || ['İmdat!'];
    return list[Math.floor(Math.random() * list.length)];
  }

  return { LIST, render, getLine, META };
})();
