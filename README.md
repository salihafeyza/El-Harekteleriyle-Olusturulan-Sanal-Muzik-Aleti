# 🎹 Pakava – El Hareketleriyle Oluşturulan Sanal Müzik Aleti

Pakava, kamera karşısında yapılan el hareketlerini algılayarak farklı müzik notalarını çalan temassız bir sanal müzik aletidir.

Bu proje, görüntü işleme ve web teknolojilerini bir araya getirerek el hareketleriyle müzik oluşturulmasını sağlamak amacıyla geliştirilmiştir.

## ✨ Özellikler

- Kamera aracılığıyla gerçek zamanlı el takibi
- İki elin farklı görevler için kullanılması
- El hareketleriyle 7 farklı nota çalma
- Müzik başlatma ve durdurma kontrolü
- Farklı ses türleri arasında geçiş yapabilme
- Ses seviyesini ayarlayabilme
- Çalınan notayı arayüz üzerinden görüntüleme
- Mobil cihazlarla uyumlu arayüz

## 🎼 Nasıl Çalışır?

Pakava'da iki el farklı amaçlarla kullanılır:

**Sağ el – Müzik kontrolü**
- 🖐️ Açık avuç: Müziği başlatır.
- ✊ Yumruk: Müziği durdurur.

**Sol el – Nota kontrolü**

| El hareketi | Nota |
|---|---|
| ✌️ | DO |
| 👍 | RE |
| 🖐️ | Mİ |
| ✊ | FA |
| 🤘 | SOL |
| ☝️ | LA |
| 👌 | Sİ |

Sistem, kamera görüntüsünden el noktalarını algılar ve yapılan hareketi ilgili notayla eşleştirir. Sesler tarayıcı üzerinden oluşturulur.

## 🛠️ Kullanılan Teknolojiler

- Python
- Flask
- HTML
- CSS
- JavaScript
- MediaPipe
- Web Audio API

## 🚀 Kurulum

Projeyi bilgisayarına klonla:

```bash
git clone https://github.com/salihafeyza/El-Harekteleriyle-Olusturulan-Sanal-Muzik-Aleti.git
```

Proje klasörüne gir:

```bash
cd El-Harekteleriyle-Olusturulan-Sanal-Muzik-Aleti
```

Sanal ortam oluştur:

```bash
python -m venv .venv
```

Sanal ortamı etkinleştir (Windows):

```bash
.venv\Scripts\activate
```

Gerekli kütüphaneleri yükle:

```bash
pip install Flask mediapipe opencv-python numpy
```

Uygulamayı çalıştır:

```bash
python app.py
```

Tarayıcıdan aşağıdaki adrese git:

```text
http://127.0.0.1:5000
```

Kameranın çalışabilmesi için tarayıcıdan kamera erişimine izin verilmelidir.

## 📌 Geliştirme Amacı

Bu proje kapsamında yapay zeka yardımıyla el hareketlerinin algılanması, gerçek zamanlı görüntü işleme, web arayüzü geliştirme ve tarayıcı üzerinden ses üretimi konularında uygulamalı deneyim kazanılması hedeflenmiştir.


Pakava'yı denemek için: https://pakava.onrender.com/
