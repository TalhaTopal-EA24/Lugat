LÜGAT — OSMANLI TÜRKÇESİ ÖĞRENME SİTESİ

İÇERİK
- index.html: Arayüz
- script.js: Öğrenme kartları, arşiv, arama, kategori/harf filtreleri, mini sınav ve yerel ilerleme kaydı
- data/words.json: 282 maddelik başlangıç veri kümesi

ÇALIŞTIRMA
Bu sürüm statik bir web sitesidir. data/words.json dosyası fetch ile yüklendiği için index.html dosyasına çift tıklamak yerine klasörü bir yerel web sunucusuyla açın.
Örnek: VS Code > Live Server > Open with Live Server.

VERİ DURUMU
Bu sürüm 282 başlangıç maddesi içerir; Osmanlı Türkçesinin tüm kelimelerini içerdiği iddia edilmez. Kelime verileri site içinde yerel JSON dosyası olarak bulunur; kullanıcı siteyi kullanırken harici sözlük sitelerine bağlanmaz. Yeni veri kümeleri lisans ve kalite kontrolünden sonra data/words.json biçimine dönüştürülerek eklenebilir.

GENİŞLETME İÇİN İNCELENECEK KAYNAKLAR
1) Anadil Ottoman Turkish Wordlist (Hugging Face): 66.109 Osmanlıca-Türkçe çift, 28.060 benzersiz Osmanlıca biçim bildirilmiştir. Veri seti kartında açık lisans belirtilmediği için yeniden dağıtım/kullanım izni ayrıca doğrulanmalıdır.
2) Kaikki Ottoman Turkish: 8.848 farklı kelime biçimi ve makine okunabilir sözlük verisi bildirir; Wiktionary lisans koşulları ve atıf yükümlülükleri korunmalıdır.
3) Ottoman Lexicons: 158.000+ kelime ve tarihî sözlük maddesi bildiren dijital proje; toplu veri aktarımı için ayrıca izin/erişim koşulları doğrulanmalıdır.

Kaynak bağlantıları:
https://huggingface.co/datasets/Anadilorg/Anadil_Ottoman_Wordlist
https://kaikki.org/dictionary/Ottoman%20Turkish/
https://www.ottomanlexicons.com/

Not: 282 maddelik başlangıç veri kümesi bir demo/ilk çalışma koleksiyonudur. Her maddenin akademik olarak doğrulandığı veya tüm tarihî varyantları kapsadığı iddia edilmez.
