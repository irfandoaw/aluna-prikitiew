export const HPL = new Date('2027-03-04T00:00:00+07:00')

export const DEFAULT_MESSAGES = [
  'Tarik napas pelan... hembuskan. Kamu hebat, sayang.',
  'Setiap kontraksi membawa kita lebih dekat ketemu dedek.',
  'Aku bangga banget sama kamu. Pelan-pelan saja.',
  'Badanmu tahu caranya. Percaya sama dirimu.',
  'Walau jauh, hatiku ada di sampingmu sekarang.',
  'Satu kontraksi selesai. Istirahat dulu, minum sedikit.',
  'Kamu nggak sendirian. Kita hadapi bareng-bareng.',
  'Rileks bahu, lemaskan rahang, napas panjang.',
  'Sebentar lagi kita peluk dedek. Kamu kuat banget.',
  'Aku sayang kamu. Terima kasih sudah berjuang untuk kita.',
]

export const DEFAULT_BAG: Record<string, string[]> = {
  'Dokumen': ['KTP istri & suami', 'Kartu Keluarga', 'Kartu BPJS / asuransi', 'Buku KIA (buku pink)', 'Hasil USG & lab terakhir', 'Surat rujukan (jika ada)'],
  'Untuk Ibu': ['Baju kancing depan / daster 3–4', 'Bra menyusui 2–3', 'Celana dalam 5', 'Pembalut nifas 1–2 bungkus', 'Kain/sarung 2', 'Gurita / korset', 'Kaos kaki & sandal', 'Handuk & alat mandi', 'Botol minum bersedotan', 'Camilan & kurma/madu'],
  'Untuk Bayi': ['Baju bayi 3–4 set', 'Bedong 3–4', 'Popok newborn 1 bungkus', 'Topi, sarung tangan & kaki 2 set', 'Selimut bayi', 'Baju pulang bayi'],
  'Lainnya': ['Powerbank (terisi penuh)', 'Kabel charger panjang', 'Uang tunai pecahan kecil', 'Kantong plastik baju kotor', 'Bantal kecil'],
}

// week: [emoji, name, kg, cm]
export const BABY: Record<number, [string, string, number, number]> = {
  27: ['🥦', 'kembang kol', 1.0, 36], 28: ['🍆', 'terong', 1.1, 37], 29: ['🎃', 'labu kecil', 1.2, 38],
  30: ['🥬', 'kubis', 1.3, 40], 31: ['🥥', 'kelapa', 1.5, 41], 32: ['🥔', 'bengkuang besar', 1.7, 42],
  33: ['🍍', 'nanas', 1.9, 44], 34: ['🍈', 'melon', 2.1, 45], 35: ['🍈', 'melon madu', 2.4, 46],
  36: ['🥭', 'mangga jumbo', 2.6, 47], 37: ['🥬', 'seikat sawi', 2.9, 49], 38: ['🧅', 'daun bawang prei', 3.1, 50],
  39: ['🍉', 'semangka kecil', 3.3, 51], 40: ['🎃', 'labu kuning', 3.5, 51],
}

export const DANGERS = ['Ketuban pecah', 'Perdarahan', 'Gerak janin berkurang'] as const

export function pregnancy() {
  const days = Math.ceil((HPL.getTime() - Date.now()) / 86_400_000)
  const ga = 280 - days
  return { days, week: Math.floor(ga / 7), day: ga % 7, progress: Math.min(1, Math.max(0, ga / 280)) }
}

// Short, general tips per week (TM3). Not medical advice; always follow the doctor/midwife.
export const TIPS: Record<number, [string, string, string][]> = {
  27: [['👣', 'Hitung gerak janin', 'Saat dedek aktif, rasakan minimal 10 gerakan dalam 2 jam.'], ['🛌', 'Tidur miring kiri', 'Posisi ini membantu aliran darah ke dedek.'], ['🩺', 'Kontrol lebih sering', 'Di trimester 3 biasanya kontrol tiap 2 minggu.']],
  28: [['👣', 'Hitung gerak janin', 'Saat dedek aktif, rasakan minimal 10 gerakan dalam 2 jam.'], ['🛌', 'Tidur miring kiri', 'Posisi ini membantu aliran darah ke dedek.'], ['🩺', 'Kontrol lebih sering', 'Di trimester 3 biasanya kontrol tiap 2 minggu.']],
  29: [['🥬', 'Zat besi + vitamin C', 'Daging, telur, sayur hijau, lalu buah jeruk agar zat besi terserap.'], ['🚶‍♀️', 'Jalan santai', '20–30 menit sehari kalau dokter mengizinkan.'], ['⚠️', 'Bengkak mendadak?', 'Bengkak tiba-tiba di wajah/tangan atau sakit kepala hebat: segera periksa.']],
  30: [['🌊', 'Kontraksi palsu', 'Braxton Hicks tidak teratur dan hilang saat ganti posisi atau istirahat.'], ['🧳', 'Mulai cicil tas RS', 'Dokumen dulu: KTP, KK, BPJS, buku KIA.'], ['🌬️', 'Latihan napas', 'Tarik 4 hitungan, hembus 6 hitungan. Ulangi 5x.']],
  31: [['🫁', 'Sesak itu wajar', 'Rahim makin tinggi. Duduk tegak dan tidur dengan bantal tambahan.'], ['💧', 'Tetap minum cukup', 'Sering pipis itu wajar, jangan kurangi minum.'], ['🧘‍♀️', 'Senam hamil', 'Tanyakan ke bidan gerakan yang aman.']],
  32: [['🔄', 'Posisi dedek', 'Tanyakan ke dokter apakah kepala sudah di bawah.'], ['🚨', 'Kenali tanda bahaya', 'Perdarahan, ketuban pecah, gerak berkurang: langsung ke RS.'], ['🏥', 'Cek alur RS', 'Tanyakan alur IGD bersalin dan BPJS di KMNC.']],
  33: [['🗺️', 'Uji rute ke RS', 'Coba jalannya siang dan malam, catat waktu tempuh.'], ['📱', 'Isi kontak Aluna', 'Pastikan nomor mertua, bidan, dan IGD sudah tersimpan.'], ['🛁', 'Cuci baju bayi', 'Pakai deterjen lembut, jemur sampai kering.']],
  34: [['🧪', 'Latihan pakai Aluna', 'Coba Mode Latihan dari awal sampai tombol darurat.'], ['😴', 'Istirahat cukup', 'Tidur siang singkat sangat membantu.'], ['📝', 'Rencana persalinan', 'Bicarakan pendamping, IMD, dan pilihan pereda nyeri dengan bidan.']],
  35: [['🧳', 'Tas RS siap', 'Target: tas lengkap minggu ini.'], ['🩺', 'Kontrol tiap minggu', 'Mulai minggu 36 biasanya kontrol jadi seminggu sekali.'], ['👵', 'Kabari mertua', 'Sepakati siapa yang antar dan naik apa.']],
  36: [['🚪', 'Tas di dekat pintu', 'Biar tinggal angkat saat waktunya.'], ['⬇️', 'Dedek turun', 'Napas terasa lebih lega, tapi lebih sering pipis.'], ['🔋', 'HP selalu terisi', 'Isi baterai tiap malam, powerbank masuk tas.']],
  37: [['🎉', 'Sudah cukup bulan', 'Dedek boleh lahir kapan saja mulai sekarang.'], ['⏱️', 'Tanda persalinan', 'Kontraksi teratur makin kuat, lendir bercampur darah, atau ketuban pecah.'], ['💗', 'Tetap tenang', 'Pakai tombol besar Aluna, sisanya biar app yang hitung.']],
  38: [['🍚', 'Makan teratur', 'Butuh tenaga untuk persalinan. Camilan sehat di dekatmu.'], ['🚶‍♀️', 'Tetap aktif ringan', 'Jalan pelan di rumah boleh, jangan dipaksakan.'], ['🤔', 'Ragu? Ke RS saja', 'Lebih baik diperiksa daripada menunggu.']],
  39: [['👣', 'Tetap pantau gerak', 'Kalau gerak dedek berkurang, segera ke RS.'], ['🛌', 'Simpan tenaga', 'Tidur kapan pun bisa.'], ['📞', 'Mertua standby', 'Pastikan mertua mudah dihubungi siang-malam.']],
  40: [['📅', 'HPL hanya perkiraan', 'Banyak bayi lahir sebelum atau sesudah HPL.'], ['🩺', 'Ikuti jadwal dokter', 'Dokter akan memantau kalau lewat HPL.'], ['🚨', 'Tetap waspada', 'Tanda bahaya tetap berarti langsung ke RS.']],
}
