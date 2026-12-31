export const storyConfig = {
  title: 'OUR STORY UNDER THE STARS',
  subtitle: 'New Year 2027',
  year: 2027,
  defaultName: 'Kamu',
  tagline: 'Setiap bintang menyimpan cerita tentang kita.',
  musicSrc: '',
  holdDuration: 1800,
  scenes: {
    firstStar: 'THE FIRST STAR',
    memories: 'THREE LITTLE MEMORIES',
    constellation: 'OUR CONSTELLATION',
    letter: 'A MESSAGE FROM MY HEART',
    question: 'THE NEW YEAR QUESTION',
  },
  holdScene: {
    greeting: 'Hai, {tita}...',
    lineOne: 'Ada sesuatu yang ingin aku kasih ke kamu.',
    lineTwo: 'Di malam pergantian tahun ini.',
    instruction: 'Tekan dan tahan bintang ini',
    hint: 'Beberapa cerita memang perlu dibuka perlahan.',
    accessibleLabel: 'Tekan dan tahan bintang selama sekitar dua detik untuk membuka cerita',
  },
  memoriesScene: {
    title: 'Setiap bintang punya cerita.',
    subtitle: 'Dan malam ini, aku mau kamu melihat tiga di antaranya.',
    instruction: 'Sentuh setiap bintang untuk membuka kenangan kecil kita.',
    count: '{opened} dari 3 kenangan terbuka',
    allOpened: 'Semua bintang sudah terbuka.',
    continueHint: 'Sekarang, mari satukan cerita kita.',
    continueButton: 'Satukan cerita kita',
    closeButton: 'Tutup kenangan',
    openMemoryLabel: 'Buka kenangan {number}: {title}',
  },
  memories: [
    {
      id: 1,
      number: '01',
      label: 'THE BEGINNING',
      title: 'Awal yang sederhana',
      text: 'Aku nggak pernah tahu kalau pertemuan sederhana bisa menjadi sesuatu yang begitu berarti. Dari hal-hal kecil, perlahan ada cerita yang ingin terus aku ingat.',
    },
    {
      id: 2,
      number: '02',
      label: 'THE LITTLE THINGS',
      title: 'Hal kecil tentang kamu',
      text: 'Mungkin kamu nggak sadar, tapi ada hal-hal kecil tentang kamu yang membuat hari terasa berbeda. Sesederhana sebuah obrolan, perhatian, atau kehadiranmu.',
    },
    {
      id: 3,
      number: '03',
      label: 'SOMETHING TO KEEP',
      title: 'Sesuatu yang ingin aku jaga',
      text: 'Dari semua cerita yang pernah datang, ada bagian tentang kamu yang ingin aku simpan lebih lama. Bukan karena semuanya selalu sempurna, tapi karena cerita ini terasa berarti.',
    },
  ],
  constellation: {
    lineOne: 'Ternyata, dari semua bintang yang kulihat...',
    lineTwo: 'Ada satu cerita yang selalu ingin aku temukan.',
    lineThree: 'Cerita tentang kita.',
    caption: 'Our little universe • 2027',
    note: 'Beberapa bintang mungkin terlihat jauh, tapi tetap berada di langit yang sama.',
    continueButton: 'Lanjut ke pesan untukmu',
    backButton: 'Kembali ke tiga kenangan',
    accessibleLabel: 'Konstelasi bintang berbentuk hati dengan nama {name}',
  },
  letter: {
    eyebrow: 'A little letter for you',
    title: 'Untuk {name}',
    subtitle: 'Ada beberapa hal yang ingin aku sampaikan sebelum kita membuka halaman baru.',
    message: `Terima kasih karena sudah menjadi bagian dari cerita yang aku jalani.

Mungkin selama ini aku nggak selalu bisa menyampaikan semuanya dengan sempurna. Tapi ada banyak hal yang sebenarnya ingin aku bilang ke kamu.

Kehadiranmu membuat beberapa hari terasa lebih hangat. Obrolan sederhana terasa lebih berarti, dan hal-hal kecil menjadi sesuatu yang ingin aku ingat.

Aku nggak tahu seperti apa perjalanan kita nanti. Aku juga nggak ingin menjanjikan sesuatu yang terlalu besar hanya karena malam ini pergantian tahun.

Tapi kalau boleh berharap, aku ingin tahun 2027 menjadi kesempatan untuk menciptakan lebih banyak cerita baik bersama kamu.

Nggak harus selalu sempurna.
Nggak harus selalu indah.
Yang penting kita bisa saling menghargai, saling mengerti, dan menikmati setiap prosesnya.

Selamat Tahun Baru 2027, {name}.

Terima kasih sudah hadir dalam cerita ini.`,
    skipButton: 'Lewati animasi teks',
    continueButton: 'Ada satu pertanyaan lagi...',
    backButton: 'Kembali ke konstelasi',
  },
  question: {
    title: 'Happy New Year',
    greeting: '{name}, ada satu hal yang ingin aku tanyakan...',
    prompt: 'Mau lewati 2027 bareng aku?',
    yesButton: 'Mau',
    veryYesButton: 'Mau banget',
    responses: {
      mau: {
        title: 'Kalau begitu, mari kita mulai halaman baru di tahun 2027.',
        text: 'Pelan-pelan, tapi semoga penuh cerita baik.',
      },
      mauBanget: {
        title: 'Kalau begitu, ayo kita buat 2027 menjadi cerita yang lebih indah.',
        text: 'Aku senang kamu memilih untuk berjalan bersama.',
      },
    },
    closingTitle: 'Selamat Tahun Baru 2027, {name}.',
    closingText: 'Semoga semesta mempertemukan kita dengan banyak kebahagiaan.',
    closingSignature: 'Thank you for being part of my story.',
    closingNote: 'With love, into 2027.',
    replayButton: 'Ulangi cerita kita',
  },
  navigation: {
    back: 'Kembali ke scene sebelumnya',
    musicOn: 'Jeda musik',
    musicOff: 'Putar musik',
    progress: 'Scene {current} dari 5',
  },
}
