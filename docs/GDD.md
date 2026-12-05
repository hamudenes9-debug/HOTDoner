# HOTDoner — Game Design Document (GDD)

> **Belge türü:** Yaşayan tasarım belgesi / indie ölçekli başlangıç baz çizgisi
> **Durum:** Taslak v0.1
> **Tür:** 2D çevrimiçi co-op psikolojik korku ve hayatta kalma
> **Platform hedefi:** Önce PC (Windows/Linux), kontrolcü ve klavye-fare
> **Oyuncu sayısı:** 1–3 (tek oyuncuda bot/rol birleştirme kararı prototipte doğrulanacak)
> **Oturum uzunluğu:** 20–35 dakika (hedef)
> **Görsel yaklaşım:** Retro/piksel 2D, sınırlı palet, ışık ve gölgeyle gerilim
> **Dil:** Türkçe öncelikli; metinler yerelleştirmeye hazır tutulur

Bu belge, verilen konsepti oynanabilir ve üretilebilir bir tasarım baz çizgisine dönüştürür. Sayısal değerler ilk prototip içindir; test sonuçlarına göre ayarlanmalıdır. Referans olarak anılan video için burada bağımsız içerik doğrulaması yapılmamıştır; cam tıklatma davranışı kullanıcının tarif ettiği konsept girdisi olarak ele alınmıştır.

---

## 1. Vizyon ve tasarım sütunları

### Tek cümlelik vaat
Gece vardiyasında küçük bir dönerciyi işletirken üç kişilik ekip olarak siparişleri yetiştir, birbirini kameralar ve telsizle uyar, insan gibi görünen tekinsiz anomalileri doğru teşhis et ve sabaha kadar hayatta kal.

### Oyuncu fantezisi
“Bu küçük dükkânı ve birbirimizi kontrol altında tutabiliriz” duygusunun, gece ilerledikçe “dışarıdaki kuralları artık bilmiyoruz” hissine dönüşmesi.

### Tasarım sütunları
1. **Bilgi asimetrisi:** Kurye dışarıyı, güvenlik kameraları, aşçı tezgâhı/servis penceresini görür. Hiçbir rol tek başına tüm resmi göremez.
2. **Gerilim, ucuz sıçratmadan önce gelir:** Ses, ritim, tekrar, gecikme ve şüpheli davranışla oyuncu kendi kararından kuşku duyar.
3. **Her eylemin bedeli vardır:** Siparişe odaklanmak, kamerayı bırakmak; kepengi kapatmak, görüş ve teslimatı kesmek; yanlış sipariş, tehlikeyi içeri davet etmek gibi anlamlı ödünleşimler yaratır.
4. **Anomali bireyseldir:** 03:00 sonrasında kalabalık dalgaları değil, tek tek ve ayırt edilebilir fakat yanıltıcı varlıklar gelir.
5. **Co-op koordinasyonu oynanışın kendisidir:** Ping, telsiz, rol görevleri ve paylaşılmış kaynaklar; yalnızca aynı ekranda bulunmaktan daha fazlasını gerektirir.
6. **Öğrenilebilir adalet:** Tehlike belirtileri geriye dönük olarak anlaşılır olmalı; başarısızlık rastgele veya ağ gecikmesine bağlı hissettirmemelidir.

### Kapsam dışı (ilk sürüm)
- Açık dünya, PvP, kalıcı MMO ilerlemesi.
- Gerçek marka/işletme taklitleri ve gerçek dünyaya yönelik hassas içerik.
- Sonsuz prosedürel içerik garantisi.
- İlk sürümde oyuncuların birbirine zarar verebildiği sistem.

---

## 2. Kurgu, mekân ve atmosfer

### Mekân
Şehrin gece geç saatlerde tenhalaşan bir sokağında, küçük bir Türk dönerci: dar servis alanı, mutfak, soğuk depo, müşteri bölümü, ön cam, kapı, kepenk, dış kamera açıları ve kısa bir sokak teslimat rotası. Mekân dikey/yatay katmanlı 2D tilemap olarak okunaklı kalır.

### Zaman ve dünya kuralı
- Vardiya akşam başlar; oyun içi saat baskı ve olay temposunu belirler.
- **03:00 sonrası dışarıda sıradan müşteriler kalmaz.** Bu saatten sonra dışarıdaki gelişler bireysel anomalilerdir. Normal sipariş akışı ile anomali karşılaşmaları arasındaki geçiş oyuncuya ses, ışık ve davranış yoluyla hissettirilir.
- Saat tek başına kesin teşhis değildir: 03:00 sonrası her gelenin aynı taktikle saldırması beklenmez; oyuncular belirtileri yorumlar.
- Zaman akışı pause/lag ile değişmez. Sunucu otoriter oyun saati kullanır.

### Ton
Boğucu, gündelik ve tanıdık ayrıntılarla tekinsizleşen; kaba gore yerine psikolojik gerilim ve ima. Dükkan içinin sıcak sarısı ile dışarının soğuk mavi/yeşil paleti karşıtlık kurar. Piksel sanatında okunabilir silüetler ve animasyon pozları önemlidir.

### Ses yönü
Buzdolabı uğultusu, aspiratör, döner ocağı, floresan vızıltısı, sokak rüzgârı ve uzaktaki trafik taban ses katmanlarıdır. Tıklatma; camın farklı noktalarında ve farklı aralıklarla duyulabilir. Bazı olaylar bilerek sessiz veya görsel ipucuyla gelir. Ses ipuçları stereo yön hissi verir; altyazı/ikon alternatifi bulunur.

---

## 3. Oyuncu rolleri

Roller, aynı maçta üç ayrı uzmanlık hissi oluşturur. Rol yetenekleri avantaj sağlar ancak başarısızlığın tek bir oyuncuya yüklenmesini önlemek için temel etkileşimler takımca kurtarılabilir olmalıdır.

### Kurye — “Dışarıdaki göz”
**Ana görev:** Hazır siparişleri belirlenmiş teslimat noktalarına taşımak, sokağı gözlemek ve ekibe ilk uyarıyı vermek.

- Başlangıç konumu: dükkân; sipariş tesliminde kısa sokak rotasına çıkar.
- Eylemler: sipariş al/bırak, teslimat noktalarını kontrol et, çevreyi incele, telsiz/ping ile yön ve davranış bildir.
- Tehdit: görüş alanı sınırlı, dönüş yolu kapanabilir, sipariş taşırken hareket kısıtlanabilir.
- Takım katkısı: dışarıdaki anomalinin konumu ve gözlenen belirtisini en erken raporlar.
- Tasarım koruması: kurye dışarıda kalırken diğer oyuncuların yapabileceği bir acil durum/geri çağırma etkileşimi bulunur; uzun süre kontrolsüz bekletilmez.

### Aşçı — “İçerideki karar verici”
**Ana görev:** Döneri kesmek, ekmek ve malzemeleri hazırlamak, ocağı yönetmek ve servis penceresindeki müşterinin siparişini doğrulamak.

- Eylemler: malzeme hazırla, pişirme/ısıyı yönet, sipariş fişini oku, doğru kombinasyonu servis et, sipariş reddet/geri çekil.
- Tehdit: üretim baskısı yüzünden servis penceresindeki müşteri kılığındaki anomalinin işaretini kaçırabilir.
- Takım katkısı: servis kararını verir; şüpheli sipariş için güvenlikten kamera teyidi veya kuryeden bilgi ister.
- Yanlış karar sonucu: uygun olmayan sipariş/yanlış davranış saldırı eşiğini yükseltebilir; her hata anında ölümcül saldırı değildir. Oyuncuya geri çekilme ve kurtarma penceresi tanınır.

### Güvenlik görevlisi — “Gözetim ve savunma”
**Ana görev:** Dış kameraları izlemek, kapı ve kepenkleri yönetmek, ekibi yönlendirmek.

- Eylemler: kamera kanalları arasında geçiş, yakınlaştırma/ışığı açma (sınırlı kaynak), kapı kilitleme, kepengi indir/kaldır, ping/uyarı.
- Tehdit: kamera görüntüsü parazit, gecikme veya kör nokta nedeniyle eksik olabilir; sürekli monitöre bakmak dükkân içindeki sesleri kaçırır.
- Takım katkısı: farklı açıları karşılaştırır, güvenli zaman penceresi bildirir ve savunmayı doğru anda ayarlar.
- Savunma bedeli: kepenk kapalıyken sipariş/kaçış rotası kısıtlanır; kapı açmak risk taşır.

### Rol dağılımı ve esneklik
- Lobi, roller için oyuncu seçimi ve rastgele atama sunar; oyuncu onayı olmadan maç ortasında rol değiştirilmez.
- 1–2 oyunculu oturumlar için seçenekler: (A) eksik rol istasyonunu dönüşümlü erişilebilir yapmak veya (B) kolaylaştırılmış rol botu. Hangisinin MVP’ye gireceği prototip kararıdır.
- Oyuncular ayrılırsa oyun durmaz: rol geçici olarak devredilir, eylemler güvenli varsayılan moda geçer veya oturum tahliye/erken bitirme seçeneği sunar.

---

## 4. Temel oynanış döngüsü

1. **Vardiyayı başlat:** Oda kur, rol seç, kısa güvenlik/işletme kontrol listesini tamamla.
2. **İşlet:** Siparişi al; aşçı hazırlar; kurye teslim eder; güvenlik kamera ve kapıları yönetir.
3. **Gözlemle:** Normal müşterinin ritmi ve davranışı öğrenilir. İpuçları; görünüşten çok davranış, zamanlama, gölge, sipariş ayrıntısı, ses veya kameradaki tutarsızlık olabilir.
4. **Şüpheyi paylaş:** Oyuncular telsiz/ping ile “ne gördüm” ve “nerede gördüm” bilgisini bildirir. Bilgi otomatik olarak tüm ekrana açılmaz.
5. **Karar ver:** Servis et, beklet, reddet, kamerayla doğrula, kapıyı kapat veya güvenli alana çekil.
6. **Sonuç ve toparlanma:** Tehdit savuşturulursa kaynak/itibar kaybı veya kısa nefes aralığı; yanlış karar verilirse kriz fazı ve takım kurtarma fırsatı.
7. **Vardiyayı tamamla:** Sabaha kadar dayan ve hedefleri karşıla ya da ekip tamamen kaybedilmeden kontrollü tahliye koşuluna ulaş.

### Maç akışı (hedef)
- **Kurulum:** 1–2 dakika
- **Erken vardiya:** Normal müşteri ve iş akışı, temel etkileşim öğretimi
- **Geçiş:** 03:00 yaklaşırken ufak tutarsızlıklar ve ilk işaretler
- **03:00 sonrası:** Tekil anomali olayları, artan baskı ama deterministik olmayan aralıklar
- **Kapanış:** Sabaha ulaşma, tahliye/son karşılaşma, sonuç ekranı ve takım özeti

Ritim sabit bir “her X dakikada saldırı” şablonuna dönüşmemelidir. Olay sistemi yoğunluğu yönetir; aralarda gerilim düşüşü ve üretim için alan bırakır.

---

## 5. Sipariş, mutfak ve işletme sistemleri

### Sipariş hattı
Siparişler sınırlı sayıda malzeme kombinasyonundan oluşturulur. Fiş; ürün, malzeme, teslimat hedefi ve zaman penceresini taşır. Geç kalmanın cezası doğrudan ölüm değil; gelir/itibar veya gece sonu değerlendirmesinde etkidir.

**Önerilen veri alanları:** `orderId`, `createdAt`, `deadlineAt`, `items[]`, `destinationId`, `status`, `suspicionTags[]` (sunucu tarafında), `assignedCourierId`.

### Mutfak eylemleri
Kesme, ekmek hazırlama, ocağı yakma, pişirme ve paketleme ayrı ama kısa etkileşimlerdir. Görsel geri bildirim (ısı rengi, duman, animasyon), ses ve basit durum simgeleriyle okunur. Yanlış sıralama zaman kaybettirir; riskli tehlike tetikleyicileri yalnızca açıkça öğretilebilir ipuçlarından oluşur.

### Malzeme ve bakım
- Başlangıçta sınırlı gaz/elektrik, mutfak malzemesi ve kamera gücü bulunur.
- Kaynak azlığı karar üretmeli, rutin mikro-yönetim yükü oluşturmamalıdır.
- Arıza (sigorta, kamera paraziti, kapı sıkışması) küçük, anlaşılır mini görevlerle giderilir.
- Her maçta tüm arızalar oluşmaz; rastgelelik rol yükünü adil tutacak sınırlarla yönetilir.

---

## 6. Anomali ve hayatta kalma sistemi

### Anomali ilkeleri
- Varlıklar blok halinde değil, tekil olaylar olarak gelir.
- Her arketipin en az iki ipucu ve bir karşı ipucu vardır; hiçbir tek ipucu her durumda mutlak kanıt olmaz.
- Tehditler görünüş, hareket, ritim, yansıma, ses, sipariş davranışı veya kamera tutarsızlığıyla işaret verir.
- Aynı arketip tekrar görünse de olay sırası/konumu/ipuçları değişebilir; oyuncu “ezber” yerine gözlem yapar.
- Tehdidin çözümü oynanış içinde tutarlı ve önceden öğrenilebilir olmalıdır.

### Anomali arketipleri (başlangıç havuzu)
1. **Cam Tıklatıcısı:** Ön camın belirli noktalarına düzensiz tıklatır. Tıklama aralığı ve gölgenin camdaki yansıması ipucu taşır. Güvenlik kamera açısını değiştirerek teyit eder; pencereye yaklaşmak tehlikeyi artırabilir.
2. **Donup Kalan:** Servis penceresi veya sokakta insan gibi durur; uzun süre hiç doğal ağırlık/nefes değişimi göstermez. Kamerada başka, doğrudan bakışta başka pozda bulunabilir.
3. **Yanlış Ritim:** Yürüyüş, kapı tıklaması veya sipariş verme ritmi tekrar eder; ekip bunu çevresel sesle karşılaştırabilir.
4. **Şekil Değiştiren:** Silüet/ayrıntı kısa bakışlarda tutarlı görünmez. Oyuncu tek bir görüntüye güvenmek yerine farklı kamera/oyuncu bakışını kıyaslar.
5. **Müşteri Kılığı:** Menüde olmayan kombinasyonu ister veya sipariş fişiyle davranışındaki tutarsızlığı belli eder. Aşçı doğrulama ve ekip teyidi isteyebilir.

Bunlar içerik taslağıdır; her birinin animasyon, ses, ipucu, karşı hamle, başarısızlık sonucu ve test senaryosu üretim kartında ayrıca tanımlanmalıdır.

### Tıklatma ve şüphe protokolü
1. Tıklatma sesi konumlandırılır ve pencerede görsel/ışık tepkisi olabilir.
2. Oyuncular en az bir gözlem yoluyla (kamera, camı uzaktan kontrol etme, dış gözlem) teyit arar.
3. Güvenlik kapı/kepenk kararını verir; aşçı servis penceresini kullanmayı durdurabilir; kurye varlık dışarıdaysa yaklaşma/geri dönme seçer.
4. Doğru karşılık tehdidi uzaklaştırır veya geciktirir; yanlış/aceleci eylem tehdidin ilerlemesini sağlar.
5. Tehdit başarısızlığa yol açsa da takımın toparlanabileceği kısa bir kriz penceresi ve anlaşılır uyarı bulunur.

### Tehlike ve yenilgi
- Bireysel tehlike durumları: `Güvende → Şüpheli → Hedef Alındı → Kriz → Kurtarıldı/Kayıp`.
- Takım yenilgisi: tüm oyuncular kurtarılamaz durumdaysa, ana savunma/işletme hedefi çökerse veya tahliye penceresi kaçırılırsa.
- Kesin eşikler ve can sayısı prototipte test edilir. Ani ölüm, ilk karşılaşmada varsayılan değildir.
- Yenilgi sonrası kısa bir “ne oldu?” özeti, görülen ipucu ve yapılan eylem zincirini (spoiler seviyesi ayarlanabilir) gösterir.

---

## 7. İlerleme ve başarı

### Maç içi ilerleme
- Sipariş performansı, kaynak koruma, ekip koordinasyonu ve hayatta kalma; vardiya sonu puanına katkı verir.
- Başarı koşulu yalnızca maksimum gelir değildir; güvenli sipariş, ekip üyelerinin hayatta kalması ve doğru anomali kararları dengelenir.
- Kozmetik/işletme dekoru açılabilir; güç avantajı veren kalıcı yükseltmeler co-op adaletini bozmamalıdır.

### Vardiya sonuçları
Sonuç ekranı: vardiya süresi, teslim edilen siparişler, şüpheli olaylar, ekip kurtarmaları, kaynak kullanımı, son durum ve kişisel/ekip katkısı. Oyuncuların birbirini suçlamasını teşvik eden bireysel “en kötü oyuncu” sıralaması yoktur.

---

## 8. Kullanıcı arayüzü ve erişilebilirlik

- Rol bazlı HUD: görev, aktif sipariş, etkileşim ipucu, ekip durumu, oyun içi saat.
- Telsiz/ping: hızlı yön ve durum çağrıları; klavye kısayolu ve gamepad eşlemesi.
- Kamera ekranı: net kanal etiketi, zaman damgası/gerçek canlılık göstergesi; parazit görsel bilgiyi tamamen okunamaz yapmaz.
- Altyazı ve ses olayı yazıları: `[camdan üç kez tık sesi — sol taraf]` gibi yön/olay bilgisi.
- Renk körlüğü seçenekleri; kritik durumlar yalnızca renkle kodlanmaz.
- Titreşim, ekran sarsıntısı, flaş yoğunluğu ve ani ses şiddeti ayarı.
- Korku yoğunluğu seçenekleri (ör. ani görsel sıçrama azaltma), bağımsız ses kanalları ve yeniden atanabilir kontroller.
- Metin ölçeği, kontrast, okunabilir piksel fontu; kamera/parazit efektleri azaltma seçeneği.
- Erişilebilirlik ayarları ağ durumunu veya oyun kurallarını değiştirmez.

---

## 9. Kontroller (ilk öneri)

| Eylem | Klavye/fare | Kontrolcü |
|---|---|---|
| Hareket | WASD | Sol çubuk |
| Etkileşim / onay | E / fare tıklaması | Güney tuşu |
| Telsiz/ping | Q / tekerlek seçimi | Omuz tuşu + yön |
| Koş/yavaş yürü | Shift | Sol çubuk basma / tetik |
| Rol istasyonu / kamera | Tab veya etkileşim | Görünüm/menü tuşu |
| Ekip menüsü / ayarlar | Esc | Menü tuşu |

Kontrol şeması kullanıcı tarafından yeniden atanabilir ve rol eylemleri bağlam menüsünde tutarlı kalır.

---

## 10. İçerik ve üretim kapsamı (ilk oynanabilir sürüm)

### MVP’de bulunması gerekenler
- Tek dükkân haritası ve kısa, okunaklı bir sokak rotası.
- Üç rol istasyonu, online oda kurma/katılma ve yeniden bağlanma temel akışı.
- 03:00 zaman geçişi; temel sipariş hattı ve vardiya sonu.
- En az üç farklı davranışsal anomali (cam tıklatma dahil), en az iki karşı hamle.
- Kameralar, kapı ve kepenk durumları; telsiz/ping.
- Temel ses/ışık, altyazı, erişilebilirlikte kritik seçenekler.
- Başarı/yenilgi ekranı, olay günlüğü ve ağ hata bildirimleri.

### Sonraki sürüm adayları
- Alternatif dükkân düzenleri, daha fazla anomali arketipi, zorluk/özel gece modları, kozmetik, tekrar izleme veya olay raporu.
- Yeni içerik eklemeden önce mevcut arketiplerin anlaşılabilirliği ve rol dengesini ölç.

### İçerik üretim kartı şablonu
Her yeni anomali için doldur:
- **Ad / tasarım amacı:**
- **İlk görüldüğü faz:**
- **İpuçları (en az 2):**
- **Karşı ipuçları / yanlış pozitifler:**
- **Rol bazında gözlem yolları:**
- **Doğru takım karşılığı:**
- **Yanlış karşılık ve uyarı basamakları:**
- **Başarılı çözüm / başarısızlık sonucu:**
- **Animasyon, ses, VFX ve altyazı listesi:**
- **Ağda yetkili durum / replikasyon:**
- **Erişilebilirlik alternatifi:**
- **Test senaryosu ve kabul ölçütü:**

---

## 11. Başarı ölçütleri ve playtest

### Tasarım soruları
- Oyuncular rolünün ne iş yaptığını ilk birkaç dakikada anlıyor mu?
- 03:00 sonrası değişim anlaşılır fakat tamamen öngörülebilir değil mi?
- Takımlar anomaliyi tek oyuncunun rastgele kararına değil, kanıta dayalı iletişime göre çözebiliyor mu?
- Tıklatma ve diğer ses ipuçları kulaklık dışı/altyazıyla da anlaşılır mı?
- Her rolün aktif karar yoğunluğu benzer mi; uzun süre pasif bekleme oluyor mu?
- Başarısızlıktan sonra oyuncu hangi davranışın sonucu doğurduğunu anlıyor mu?

### Telemetri (gizlilik ve rıza gözetilerek)
Oda terk etme, rol başına aktif etkileşim, sipariş tamamlanma süresi, anomali başına teşhis oranı, yanlış karar anı, kriz kurtarma oranı, yeniden bağlanma başarısı, ses ipucu algısı. Sohbet/voice içeriği varsayılan olarak kaydedilmez.

### Kabul ölçütleri (başlangıç hedefi)
- Normal ağ koşullarında etkileşimler tutarlı görünür; istemci görsel tahmini sunucu sonucu ile düzeltilir.
- Önemli olaylar farklı rol bakışlarından test edilebilir ve test tekrarında yeniden üretilebilir.
- Yeni oyuncular kısa öğreticiyle temel vardiya döngüsünü tamamlayabilir.
- Ağ kopması, istemci kapanması ve oda sahibinin ayrılması tanımlı bir sonuca bağlanır.

---

## 12. Riskler ve varsayımlar

| Risk/varsayım | Etki | Azaltma |
|---|---|---|
| Rol dağılımı çevrimiçi 3 kişiye bağımlı | Küçük lobiler oynanamaz olabilir | 1–2 kişi modunu erken prototiple; tasarım kararı kaydına bağla |
| Ses ipuçları bazı oyunculara erişilemez | Adaletsiz teşhis | Altyazı/yön göstergesi, görsel alternatif ve ses ayarı |
| Rastgelelik haksız hissettirir | Güven kaybı | Sunucu olay kuralları, ipucu garantileri, test seed'i ve olay günlüğü |
| Güvenlik rolü pasifleşir | Rol dengesi bozulur | Kamera/kapı kararlarına zamanlı ama adil görev; başka kritik acil işler |
| Korku ile iş simülasyonu arasında tempo çatışır | Aşırı rutin veya yorucu baskı | Olay yoğunluğu eğrisi ve nefes araları playtest'i |
| Ağ otoritesi gecikme hissi yaratır | Co-op güveni azalır | İstemci tahmini, yumuşak düzeltme; kritik sonuçları sunucu doğrular |
| Anomali ipucu çok belirsiz ya da çok açık | Şans oyunu veya ezber | Telemetri, kör playtest, ipucu/karşı ipucu matrisi |

---

## 13. Açık kararlar

Aşağıdakiler ürün kararı olarak prototip testinden sonra doldurulmalıdır:
- Motor ve ağ kütüphanesi: `[Godot/Unity/diğer]`
- Platform ve mağaza hedefi: `[ ]`
- Oda/relay sağlayıcısı ve sunucu modeli: `[ ]`
- 1–2 oyunculu rol çözümü: `[ ]`
- Hedef oturum süresi ve oyun içi dakika/saniye oranı: `[ ]`
- Yenilgi/kurtarma eşikleri: `[ ]`
- Metin/ses yerelleştirme kapsamı: `[ ]`
- Fiyatlandırma/dağıtım ve kozmetik yaklaşımı: `[ ]`

---

## 14. Tasarım kararı günlüğü

| Tarih | Karar | Gerekçe / kanıt | Yeniden gözden geçirme koşulu |
|---|---|---|---|
| 2026-12-05 | İlk konseptte 03:00 sonrası bireysel anomaliler kullanılır; kalabalık dalga yoktur. | Kullanıcı gereksinimi ve psikolojik korku hedefi. | Playtest okunabilirlik/tempo sorunları gösterirse |
| 2026-12-05 | Cam tıklatma anomali adaylarından biridir; tüm takıma çok aşamalı gözlem/karar sunar. | Kullanıcı gereksinimi. | Tıklatma tek doğru yanıtlı veya adaletsiz hissedilirse |

---

## 15. Sürüm notları

- **v0.1 — 2026-12-05:** Konsept, roller, temel döngü, anomali taslağı, MVP ve test baz çizgisi oluşturuldu.
