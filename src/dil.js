/* Arayüz ve cevap kâğıdı metinleri. */
(function (root) {
  'use strict';

  const METINLER = {
    tr: {
      baslikSayfa: 'Optik Oku — telefonla sınav okuma',
      giris: 'Cevap kâğıdını yazdırın, öğrenciler karalasın, telefonla fotoğrafını çekin; puanlar hazır. Fotoğraflar cihazınızdan çıkmaz.',
      ornek: 'Örnekle dene',
      kagit: '1. Cevap kâğıdı', baslik: 'Başlık', baslikOrnek: '6/A Matematik 1. yazılı', soru: 'Soru', sik: 'Şık', hane: 'Numara hanesi', yazdir: 'Cevap kâğıdını yazdır',
      yazdirNot: 'Yazdırırken "sayfaya sığdır" açık olsun. Bu üç ayar, fotoğraf okurken de aynı olmalı.',
      anahtarBaslik: '2. Cevap anahtarı', anahtar: 'Doğru cevaplar', anahtarOrnek: 'ABCDA BCDAB … (iptal soru: X)',
      goturen: 'Yanlış götürür mü', goturmez: 'Hayır', goturen4: '4 yanlış 1 doğru', goturen3: '3 yanlış 1 doğru',
      liste: 'Sınıf listesi (isteğe bağlı)', listeNot: 'Her satıra numara ve ad yazın ya da Excel\'den iki sütunu yapıştırın; okunan numaraya göre ad doldurulur.',
      fotolar: '3. Fotoğraflar', fotoNot: 'Kâğıdı düz bir yere koyun, dört köşedeki siyah kareler görünecek şekilde tepeden çekin. Birden çok fotoğraf seçebilirsiniz.',
      fotoSec: 'Fotoğraf seç ya da çek', sonuclar: '4. Sonuçlar', excel: 'Excel indir', kopyala: 'Sınav Analizi için kopyala', sil: 'Sonuçları sil', tamam: 'Tamam',
      analizNot: 'Kopyaladığınız satırları Sınav Analizi sayfasına yapıştırıp soru soru rapor alabilirsiniz.',
      altNot: 'Not vermeden önce sarı işaretli satırları kâğıttan kontrol edin.', kaynak: 'Kaynak kodu (MIT)',
      okunuyor: 'Okunuyor: {0} / {1}', bitti: 'Bitti.', bicim: 'Bu resim biçimi açılamadı (JPEG ya da PNG deneyin).',
      bulunamadi: 'Formun dört köşesindeki siyah kareler bulunamadı. Kâğıdın tamamı görünsün, düz ve aydınlık bir yerde yeniden çekin.',
      gecersizHarf: 'Cevap anahtarında "{0}" olamaz ({1} ya da iptal için X).', anahtarSayi: 'Cevap anahtarında {0} cevap var, sınavda {1} soru var.',
      anahtarYaz: 'Puanları görmek için cevap anahtarını yazın.', soruFarkli: 'Soru sayısı, okunan kâğıtlardan farklı. Ayarı geri alın ya da sonuçları silip yeniden okutun.',
      ozet: '{0} kâğıt · ortalama {1}', kagittakiAd: 'Kâğıttaki ad', numara: 'Numara', adSoyad: 'Ad soyad', d: 'D', y: 'Y', b: 'B', puan: 'Puan',
      adKutusu: 'Ad kutusu', kontrol: 'Kontrol', satirSil: 'Sil', tekrar: 'Bu numara birden çok kâğıtta var', saklanmadi: 'Görüntü saklanmadı; kâğıttan kontrol edin.',
      bos: 'boş', cift: 'çift', kopyalandi: 'Kopyalandı', kopyalanamadi: 'Kopyalanamadı', silSoru: 'Okunan bütün kâğıtlar silinsin mi?', ornekSoru: 'Girdiğiniz bilgilerin yerine örnek gelecek. Devam edilsin mi?',
      sayfaAdi: 'Sonuçlar', dogru: 'Doğru', yanlis: 'Yanlış', bosSutun: 'Boş', net: 'Net', dosya: 'sinav-sonuclari.xlsx',
      formBaslik: 'Sınav cevap kâğıdı', formNot: 'Kurşun kalemle yuvarlağın içini tamamen karalayın.', formNo: 'Okul numarası', formNoNot: 'Sağa yaslayın, baştaki boşlukları 0 kodlayın.', formAd: 'Ad soyad', formCevap: 'Cevaplar',
      ornekBaslik: 'Örnek sınav', ornekAdlar: ['Ayşe Örnek', 'Bora Örnek', 'Ceren Örnek'],
    },
    en: {
      baslikSayfa: 'Optik Oku — grade bubble sheets with your phone',
      giris: 'Print an answer sheet, let students fill it in, photograph it with your phone and get the scores. Photos never leave your device.',
      ornek: 'Try with sample data',
      kagit: '1. Answer sheet', baslik: 'Title', baslikOrnek: 'Math quiz, class 6A', soru: 'Questions', sik: 'Choices', hane: 'ID digits', yazdir: 'Print answer sheet',
      yazdirNot: 'Keep "fit to page" on when printing. These three settings must be the same when you read the photos.',
      anahtarBaslik: '2. Answer key', anahtar: 'Correct answers', anahtarOrnek: 'ABCDA BCDAB … (void question: X)',
      goturen: 'Negative marking', goturmez: 'None', goturen4: '4 wrong cancel 1 right', goturen3: '3 wrong cancel 1 right',
      liste: 'Class list (optional)', listeNot: 'One ID and name per line, or paste two columns from a spreadsheet. Names are filled in from the ID that is read.',
      fotolar: '3. Photos', fotoNot: 'Lay the sheet flat and shoot from above with all four black corner squares visible. You can select several photos.',
      fotoSec: 'Choose or take photos', sonuclar: '4. Results', excel: 'Download Excel', kopyala: 'Copy points per question', sil: 'Delete results', tamam: 'OK',
      analizNot: 'The copied rows (ID, name, points per question) paste straight into a spreadsheet.',
      altNot: 'Check the rows marked yellow against the paper before you record grades.', kaynak: 'Source code (MIT)',
      okunuyor: 'Reading: {0} / {1}', bitti: 'Done.', bicim: 'This image format could not be opened (try JPEG or PNG).',
      bulunamadi: 'Could not find the four black corner squares. Make sure the whole sheet is visible and take the photo again on a flat, well-lit surface.',
      gecersizHarf: '"{0}" is not allowed in the answer key (use {1}, or X for a void question).', anahtarSayi: 'The answer key has {0} answers but the exam has {1} questions.',
      anahtarYaz: 'Type the answer key to see scores.', soruFarkli: 'The number of questions differs from the sheets already read. Change it back, or delete the results and read them again.',
      ozet: '{0} sheets · average {1}', kagittakiAd: 'Name on sheet', numara: 'ID', adSoyad: 'Name', d: '✓', y: '✗', b: 'Blank', puan: 'Score',
      adKutusu: 'Name box', kontrol: 'Review', satirSil: 'Delete', tekrar: 'This ID appears on more than one sheet', saklanmadi: 'The image was not kept; check the paper.',
      bos: 'blank', cift: 'double', kopyalandi: 'Copied', kopyalanamadi: 'Could not copy', silSoru: 'Delete all sheets that were read?', ornekSoru: 'Sample data will replace what you entered. Continue?',
      sayfaAdi: 'Results', dogru: 'Right', yanlis: 'Wrong', bosSutun: 'Blank', net: 'Net', dosya: 'exam-results.xlsx',
      formBaslik: 'Answer sheet', formNot: 'Fill the circle completely with a pencil.', formNo: 'Student ID', formNoNot: 'Right-align; fill 0 for leading spaces.', formAd: 'Name', formCevap: 'Answers',
      ornekBaslik: 'Sample quiz', ornekAdlar: ['Alice Sample', 'Bob Sample', 'Carol Sample'],
    },
  };

  const metin = (dil, anahtar, ...degerler) => String((METINLER[dil] || METINLER.tr)[anahtar]).replace(/\{(\d)\}/g, (_, i) => degerler[i]);

  const api = { METINLER, metin };
  if (typeof module !== 'undefined') module.exports = api;
  else (root.OO = root.OO || {}).dil = api;
})(this);
