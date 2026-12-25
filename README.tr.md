# Optik Oku

[English](README.md)

Cevap kâğıdını yazdırın, öğrenciler karalasın, telefonla fotoğrafını çekin; puanlar hazır.
Optik okuyucu cihazı, üyelik, kurulum ve sunucu gerekmez. Fotoğraflar cihazınızdan çıkmaz.

**[Hemen kullan](https://z00mggwp.github.io/optik-oku/)** · [örnekle dene](https://z00mggwp.github.io/optik-oku/#ornek)

![Örnek sonuç tablosu](docs/ekran.png)

## Neler yapar

- Türkçe ve İngilizce arayüz
- 1-40 soruluk, 4 ya da 5 şıklı cevap kâğıdı basar
- Eğik, dönük ya da baş aşağı çekilmiş fotoğrafı düzeltip okur
- Çift işareti, silik işareti ve aynı numaranın iki kez okunmasını sarıyla gösterir; elle düzeltebilirsiniz
- Kâğıttaki ad kutusunun görüntüsünü tabloda gösterir; sınıf listesi verirseniz adı numaradan doldurur
- Yanlış götürme (3 ya da 4 yanlış 1 doğru) ve iptal soru desteği
- Excel dosyası indirir; [Sınav Analizi](https://z00mggwp.github.io/sinav-analizi/) için soru puanlarını kopyalar

## Kullanım

1. Soru, şık ve numara hanesi sayısını seçip cevap kâğıdını yazdırın.
2. Cevap anahtarını yazın.
3. Her kâğıdı tepeden, dört siyah kare görünecek şekilde çekin ve fotoğrafları seçin.
4. Sarı satırları kâğıttan kontrol edin.

## Sınırlar

- Yalnızca bu sayfanın bastığı kâğıdı okur; başka optik formları okumaz.
- Okuyucu bilgisayarda üretilmiş eğik, gölgeli ve bulanık görüntülerle sınandı. **Gerçek kâğıt ve telefonla henüz
  yaygın olarak denenmedi**; ilk kullanımda birkaç kâğıdı elle karşılaştırın.
- Buruşuk ya da kıvrık kâğıtta okuma bozulabilir.
- HEIC gibi tarayıcının açamadığı resimler için JPEG kullanın.

## Geliştirme

Depoyu indirip `index.html` dosyasını açmanız yeterli. Bağımlılık yoktur; Node 22 ve üstü ile `npm test`.

## Lisans

MIT
