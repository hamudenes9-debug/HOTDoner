# HOT DÖNER — Gece Vardiyası
## Oyun Tasarım Dokümanı (GDD) v1.0

> **Logline:** Saat 03:00'ten sonra dışarıda kimse kalmaz. Gelenler müşteri değildir.
> Gece vardiyasındaki dört kişilik bir dönerci ekibi, şafağa kadar hem dükkanı hem birbirini hayatta tutmaya çalışır.

| Alan | Değer |
|---|---|
| Çalışma adı | **HOT DÖNER: Gece Vardiyası** |
| Tür | 2D online co-op psikolojik korku / hayatta kalma / hafif simülasyon |
| Oyuncu | 1–4 (asimetrik rol dağılımı), zorunlu değil ama teşvik edilen sesli iletişim |
| Oturum | 15–22 dk / gece, 3–5 gece = 1 "hafta" (seans) |
| Kamera | Sabit açılı 2D yan kesit + kesme (cutaway) kamera; kurye dışarıda takip kamerası |
| Sanat | Retro piksel, 320×180 iç çözünürlük, 4× ölçek; CRT/VHS son işlem |
| Platform | PC (Windows/Linux) öncelikli, Steam; konsol sonrası |
| Motor önerisi | **Godot 4.4** (headless dedicated server) — bkz. `03-SISTEM-MIMARISI.md` |
| Fiyat modeli | Tek seferlik satın alma, kozmetik DLC yok. Indie kapsam. |
| Hedef süre | 25–40 saat "tam çözüm" + sonsuz mod |

---

## 1. Vizyon ve Tasarım Sütunları

### 1.1 Tek cümlelik vizyon
Oyuncuya "gerçekten gece vardiyasında çalışıyormuş" hissini veren, **sıkıcılığın korkuya dönüştüğü** bir oyun: ilk iki saat normal müşteri servisi yaparsın, sonra normalin ne olduğunu unuttuğun için her şeyden şüphelenirsin.

### 1.2 Dört tasarım sütunu (her karar bunlardan birine dayanmalı)

| # | Sütun | Anlamı | Tasarım testi |
|---|---|---|---|
| **S1** | **Sıkıcılık = yakıt** | Korku, boşluktan doğar. 23:00–03:00 arası kasıtlı olarak rutin, sessiz ve biraz tekdüzedir. | "Bu bölüm oyuncuyu sıkıyor mu? İyi. Ama 90 saniyede bir küçük bir yanlışlık var mı?" |
| **S2** | **Hiçbir rol tek başına emin olamaz** | Bilgi asimetrisi zorunlu işbirliği üretir. Aşçı gölgeyi görür, Güvenlik kamerayı, Kurye sokağı. | "Bu anomaliyi bir oyuncu tek başına %100 çözebiliyor mu? Çözebiliyorsa tasarım bozuk." |
| **S3** | **Kural öğrenilir, korku ezberlenir** | Anomaliler rastgele değil, **öğrenilebilir kurallara** uyar (Gece Defteri). Oyuncu ustalaşır ama kurallar geceler arası kayar. | "Oyuncu 3. gecede 1. geceden daha bilgili mi? Evet. Daha rahat mı? Hayır." |
| **S4** | **Adalet garantisi** | Her anomali en az **2 bağımsız ipucu** ile %100 tespit edilebilir. Korku belirsizlikten gelir, haksızlıktan değil. | "Ölen oyuncu 'bu hileydi' diyebilir mi? Diyememeli." |

### 1.3 Referanslar ve ton
- **Ton:** *Papers, Please*'ın bürokratik dikkati + *Content Warning / Lethal Company*'nin co-op panik komedisi + Türk gece hayatının somut detayları (telsiz cızırtısı, naylon poşet hışırtısı, uzakta ezan, sokak kedisi, bozuk madeni para).
- **Görsel referans:** VHS/CRT, tek floresan, vitrin camındaki yansıma, döner ocağının turuncu ışığı.
- **Moodboard:** <https://youtu.be/pkj5I-zo_pM> (gece vardiyası / tek mekân gerilimi — ton referansı; içerik birebir kopyalanmaz, yalnızca ışık-sessizlik-anı ses ritmi ilham alınır).

### 1.4 Korku felsefesi: "Kırmızı bayrak değil, sarı bayrak"
Jumpscare bütçesi: **gece başına en fazla 2**. Gerilim, *yanlış olan ama kanıtlayamadığın* şeyden gelir:
- Müşteri siparişini kelimesi kelimesine iki kez tekrar eder.
- Adam kapıdan girdi ama zil çalmadı.
- Vitrinde 3 kişi var, gölge 2 tane.
- Döner ocağına bakan adamın yansıması hâlâ kapıya bakıyor.

---

## 2. Çekirdek Döngü

### 2.1 Gece akışı (bir maç)

```mermaid
flowchart LR
    A["23:00<br/>HAZIRLIK"] --> B["23:00–03:00<br/>NORMAL SERVİS<br/>(sıkıcı ritim)"]
    B --> C["03:00<br/>EŞİK<br/>(kural kartı)"]
    C --> D["03:00–05:30<br/>ANOMALİ DALGALARI<br/>6–10 olay"]
    D --> E["05:30–06:00<br/>ŞAFAK<br/>son sınav + kasa"]
    E --> F["GECE RAPORU"]
    D -.->|"kepenk kırılır / ekip tükenir"| G["BAŞARISIZ<br/>(retry veya kayıp gece)"]
```

| Aşama | Süre | Amaç | Oyuncu hissi |
|---|---|---|---|
| **Hazırlık** | 90 sn | Stok, gaz, jeneratör, kamera testi, gece kelimesi seçimi, rol dağılımı | "Kontrol bende" |
| **Normal servis** | 6–8 dk | 12–20 gerçek müşteri; ritim, para, mekanik öğrenimi | "Rutin, güvenli, biraz sıkıcı" |
| **Eşik (03:00)** | 20 sn | Dünya kuralları değişir; saat sesi, ışıklar, dışarıdaki siluetler kaybolur | "Bir şey oldu" |
| **Anomali dalgaları** | 9–12 dk | 6–10 olay; her biri tespit → karar → sonuç | "Kanıtlayamıyorum ama biliyorum" |
| **Şafak** | 60–90 sn | Son "temizlik kontrolü", kasa sayımı, kayıp sayımı | "Bitti mi? Bitmedi" |
| **Gece raporu** | 45 sn | Para, kira, itibar, ertesi gece ipucu (Gece Defteri sayfası) | "Bir daha" |

### 2.2 Meta döngü (geceler arası)

```
Gece Raporu → Kira öde / ödeyemezsen borç → Yükseltme satın al
   → Gece Defteri'ne 1 kural sayfası eklenir → Sonraki gece (zorluk +1, kural havuzu genişler)
```

- **Kira:** her 3 gecede bir ₺ büyük ödeme. Ödenmezse dükkan "ipotek" durumuna düşer, 1 gece tolerans.
- **Yükseltmeler:** daha iyi kamera (karanlık görüşü), ikinci döner ocağı, kepenk takviyesi, daha uzun süre giden fener, "soğukkanlılık" ilacı, telsiz yükseltici.
- **Gece Defteri:** Lore + mekanik kural kitabı. Her gece sonunda 1 sayfa açılır. **Kritik:** oyuncunun "anomali türünü" öğrendiği yer burasıdır; öğrenme eğrisi buradan yönetilir.
- **Kalıcı ölüm yok, kalıcı iz var:** Ölen oyuncu geceyi "kayıp" olarak bitirir; ertesi gece dükkanda onun için bir sandalye boş kalır (küçük bir hikâye izi). Tam ekip kaybı = gece tekrar (kural havuzu korunur).

### 2.3 Zorluk eğrisi (hedef)

| Gece | Anomali türü | Yeni kural | İpucu görünürlüğü | Amaç |
|---|---|---|---|---|
| 1 | 2 tür (Durağan, Cam Tıklatıcı) | 3 | %100 (belirgin) | Güven inşası: "öğrenilebilir" |
| 2 | + Taklitçi | 5 | %85 | İlk yanlış pozitif |
| 3 | + Şekil Değiştiren | 8 | %70 | Kamera güvenilmezliği |
| 4 | + Ses Taklidi | 11 | %60 | Radyo güvenilmezliği |
| 5 | Tümü + kompozit | 14 | %50 | "Ustalık sınavı" |
| 6+ | Prosedürel kompozit | +2 / gece | %45 taban | Sonsuz mod, puan tablosu |

> **Şablon notu:** Bu tablo ilk oynanabilir sürüm için hedeftir; playtest sonrası sayılar `design/data/shift.sample.json` üzerinden ayarlanır, kod içine gömülmez (bkz. veri odaklı tasarım).

---

## 3. Mekân: "Dönerci" (Level Tasarımı)

### 3.1 Kat planı (tek ekran, kesitsiz okunabilirlik için)

```
                        ▓▓▓ SOKAK (kurye bölgesi, karanlık) ▓▓▓
   ┌────────────────────────────────────────────────────────────────┐
   │  [CAM1 Vitrin C1]        [KAPI]        [CAM2 Vitrin C2]        │
   │ ┌───────────┐  ┌──────────────┐   ┌──────────────────────┐     │
   │ │ TEZGAH    │  │  DÖNER OCAĞI │   │  MASA 1   MASA 2     │     │
   │ │ (Aşçı)    │  │  (turuncu    │   │  MASA 3   MASA 4     │     │
   │ │           │  │   ışık kayn.)│   │                      │     │
   │ └───────────┘  └──────────────┘   └──────────────────────┘     │
   │ ┌───────────┐  ┌──────────────┐   ┌──────────────────────┐     │
   │ │ MUTFAK    │  │ BULAŞIK/Su   │   │  KASA (₺/itibar)     │     │
   │ │ (ocak,    │  │ (gürültü     │   │  [CAM3]              │     │
   │ │  ekmek)   │  │  kaynağı)    │   │                      │     │
   │ └───────────┘  └──────────────┘   └──────────────────────┘     │
   │        [ARKA KAPI]        [MERDİVEN → GÜVENLİK ODASI]           │
   └────────────────────────────────────────────────────────────────┘
                     ▲ jeneratör / sigorta paneli (bodrum)
```

### 3.2 Bölgeler ve oynanış rolleri

| Bölge | Sorumlu | Risk | Ödül |
|---|---|---|---|
| **Tezgah + Döner Ocağı** | Aşçı | Anomali ile yüz yüze; ipucu okuma | Sipariş tamamlama, hız |
| **Vitrin Camları (C1/C2)** | Güvenlik + Aşçı | Cam tıklatma, kırılma | Gözlem kanalı |
| **Kasa** | Aşçı / Kurye | Sahte para, sayım hatası | Para, itibar |
| **Mutfak + Sigorta Paneli** | Aşçı | Elektrik kesintisi, karanlık | Kaynak yönetimi |
| **Güvenlik Odası** | Güvenlik | Ekran yorgunluğu, kamera körlüğü | Global bilgi |
| **Sokak (2 blok yarıçap)** | Kurye | Ölüm, kaybolma | En yüksek gelir, en iyi ipucu |
| **Arka Kapı / Bodrum** | Herkes | "Kim açtı?" | Kaçış yolu |

### 3.3 Mekânın kuralları (tasarım kısıtları)
1. **Tek çıkış = sokak.** Dükkan bir kutu; kaçış yok, sadece yönetim var.
2. **Kepenk 3 kademeli:** açık / yarı (dışarı görünür, giriş kapalı) / kapalı (kör). Kurye dışarıdayken kapatmak onu ölüme terk etmek demektir → **oyunun en ahlaki kararı.**
3. **Ayna yok, yansıma var.** Sadece vitrin camı, bıçak yüzeyi, döner ocağının paslı paneli yansıtır. Yansıma güvenilmez bir ipucu kanalıdır.
4. **Işık = bilgi.** Karanlıkta gölge okunamaz. Ama ışık anomaliyi çeker. Sürekli ödünleşim.

---

## 4. Roller (Asimetrik Co-op)

### 4.1 Rol matrisi

| Rol | Konum | Ana kaynak | Ana bilgi kanalı | Ölüm şekli |
|---|---|---|---|---|
| **Aşçı** | İçeride, tezgahta sabit | Et, gaz, ekmek | Yüz yüze gözlem (gölge, ses, eller) | Müşteri kılığındaki anomali saldırısı |
| **Güvenlik** | Güvenlik odası, kameralar | Elektrik, kepenk | Kamera + sensör + telsiz | Odaya giren şey |
| **Kurye** | Dışarıda, sokakta | Motor/yakıt, fener, pil | Fiziksel gözlem, sokak izleri | Dışarıda takip / yanlış kapı |
| **Kasiyer** *(opsiyonel 4. slot)* | Kasa, giriş | Para, itibar | Müşteri profili, para | Kalabalık kontrolü kaybı |

> **Tasarım kararı:** Kanonik ekip 3 rol + isteğe bağlı 4. Oyuncu için "Kasiyer". 4. slot yoksa Kasa işini Aşçı üstlenir (aşçı yüklenir → gerilim artar). Bu, 3 kişilik ve 4 kişilik oyunun farklı hissetmesini sağlar.

### 4.2 Aşçı — "Sipariş Protokolü"
**Görev:** döner kes, ekmek hazırla, ocağı yak, müşteriye doğru siparişi ver.
**Zorluk:** müşterinin gerçek mi anomali mi olduğunu **kanıtlamak**, sadece hissetmek değil.

Doğrulama 4 kanal (her kanal tek başına yeterli değil):

| # | Kanal | Nasıl bakılır | Doğru müşteri | Anomali belirtisi |
|---|---|---|---|---|
| 1 | **Gölge** | Döner ocağının arkasındaki duvar | Gölge hareketle senkron | Gölge yok / gecikmeli / fazla uzuv |
| 2 | **Yansıma** | Vitrin camı, bıçak yüzeyi | Yansıma senkron | Yansımada başka yöne bakıyor / yansıma yok |
| 3 | **Ses** | Sipariş tekrarı, nefes, ağız senkronu | Doğal tonlama, bir kez söyler | Cümleyi birebir tekrar eder, nefes almaz, ağız senkronu kayar |
| 4 | **Temas** | Para, poşet, ekmek uzatma | Sıcak/soğuk normal, 5 parmak | Fazla parmak, buz gibi banknot, poşeti tutamıyor |

**Karar seçenekleri (her biri farklı sonuç):**

| Karar | Gerçek müşteri | Anomali |
|---|---|---|
| **Servis et** | +₺, +itibar, memnuniyet | Saldırı riski (yakın mesafe), dükkan içi kaos |
| **Servis etme / "kapalıyız"** | −itibar, şikayet (+1/3) | Anomali sessizce ayrılır, **dışarıda bekler** |
| **Oyalama** ("5 dakika") | −sabır; sabır biterse şikayet | Anomali sabırsızlanır → erken saldırı veya gerçek yüzünü gösterir |
| **Güvenlik'ten teyit iste** | Teyit gelene kadar müşteri bekler | Bekleyen anomali **izlendiğini anlar** ve davranışını değiştirir |
| **Kepenk indir / tahliye** | Gece geliri −%20 | Anomali uzaklaşır, ama kurye dışarıda kalabilir |

> **Altın kural:** Hiçbir kanıt tek başına %100 değildir. 3 kanıt = "kanıtlanmış". 2 kanıt = "kuvvetli şüphe". 1 kanıt = "sezgi". Oyuncu **sezgisiyle** hareket edebilir; oyun bunu cezalandırmaz ama kaydeder (Gece Defteri'nde "sezgi kayıtları" istatistiği).

### 4.3 Güvenlik Görevlisi — "Göz"
**Görev:** 4 dış kamera, 1 iç kamera, sensör paneli, kepenk/kilit, jeneratör.
**Kaynaklar:** elektrik (kamera başına tüketim), kamera "kör nokta" süresi (kamera dönerken 0.8 sn kör).
**Bilgi tipleri:**
- **Canlı görüntü:** grenli, gece görüşü yeşil; anomali bazen kamerada *görünmez* (Şekil Değiştiren), bazen *sadece* kamerada görünür (Gölge Yürüyen).
- **Sensör:** kapı manyetik, cam titreşim, hareket. Sensör **yalan söyleyebilir** (Ses Taklidi, halüsinasyon).
- **Telsiz:** kurye ile iletişim; ses taklidi anomalisi bu kanalı ele geçirebilir.

**Karar seçenekleri:** kapı kilidi, kepenk kademesi, kamera yönlendirme, jeneratör, "dışarı çıkıp bakma" (riskli, aşçıyı yalnız bırakır).
**Zorluk:** aynı anda 3 kanalı izlemek → dikkat ekonomisi. UI'da **dikkat sayacı** (sürekli aynı kameraya bakmak = "tünelleşme", diğer kameralarda olay kaçırma).

### 4.4 Kurye — "Dışarıdaki"
**Görev:** online siparişleri 2 blok yarıçapta teslim et; malzeme getir; dönerken dükkanın "temiz" olduğunu doğrula.
**Dış mekanizmalar:**
- **Takip kamerası** (top-down-ish side scroll, karanlık, fener konisi).
- **Geri dönüş yolu değişir:** aynı sokak, her seferinde farklı (prosedürel, 3 varyant birleşimi).
- **Kapı protokolü:** dükkan kapısına gelince **gece kelimesini** telsizle söylemeli (her gece Aşçı seçer, ör. "soğan"). Yanlış/eksik → kapı açılmaz, arkanda bir şey vardır.
- **Tıklatma dili:** kapıya vurma deseni kimliği doğrular (bkz. §5.3).
- **Fener pili / motor yakıtı:** kaynak yönetimi; biterse karanlıkta yürürsün.
- **"Üzerinde bir şey var mı?"** döndüğünde içeri girmeden önce kendini kontrol eder (kısa mini kontrol): pantolon paçası, omuz, ense. Anomali bazen kuryeyi "işaretler" → içeri girerse dükkana girer.

**Ödül/risk:** dış teslimat en yüksek gelir (₺ ve itibar), aynı zamanda tek ölüm kanalı. Kurye dışarıdayken dükkan 2 kişiye düşer.

### 4.5 Kasiyer (opsiyonel 4. slot) — "Yüz"
**Görev:** kapıyı açma yetkisi, para doğrulama, kalabalık yönetimi, itibar.
- Dükkana giren herkesi **"karşılama"** ile süzer (3 saniyelik bakış diyaloğu; ipucu verir).
- **Kapıyı açan kişi** odur → oyunun en büyük gücü ve en büyük hatası onda.
- 4 oyuncuyla: kepenk, kamera, kapı, tezgah aynı anda yönetilir → kaos artar, panik komedisi yükselir.

---

## 5. Anomali Sistemi (özet — tam katalog `02-ANOMALI-KATALOGU.md`)

### 5.1 Temel ilke: Anomali = Gövde + Davranış + İpucu Seti + Ceza
Her anomali, 4 modülden **kompozit** olarak üretilir. Bu, sonsuz çeşitlilik + öğrenilebilir kural dengesini sağlar.

```
Anomali = GÖVDE (görsel kabuk: insan/kedi/şekilsiz)
        + DAVRANIŞ (durur, takip eder, taklit eder, çoğalır)
        + İPUCU SETİ (hangi kanallarda hangi yanlışlık görünür)
        + CEZA (saldırı, kaos, kaynak kaybı, halüsinasyon)
```

### 5.2 Temel anomali davranışları (v1 kapsamı)

| Tür | Davranış | Ana ipucu | Zayıflık / cevap | Ceza |
|---|---|---|---|---|
| **Durağan** (The Still) | Donar, göz kırpmaz; bakmadığında hareket eder | Hareket yok, nefes yok | Işıkla yüzüne bak, gözlemle | Temas: composure −%40 |
| **Taklitçi** (Mimic) | Gerçek insan gibi davranır, tek bir detay yanlış | Gölge/yansıma/temas | 3 kanıt → servis etme | Yakın saldırı |
| **Cam Tıklatıcı** | Ritmik tıklatır, desenle konuşur | Desen | Doğru desenle cevap / kepenk | Kepenk hasarı, cam kırılması |
| **Şekil Değiştiren** | Kamera değişince form değişir | Kamera farkı | Aynı anda 2 kamera + iç gözlem | Dükkan içine sızma |
| **Ses Taklidi** | Telsizde tanıdık ses | Ses artefaktı (dalga formu) | Gece kelimesi / kanal değiştir | Yanlış kapı açma |
| **Sürü** (kalabalık) | Tek kişi gibi gelen, aslında 5 siluet | Gölge sayısı, ayak sesi | Kapıyı hiç açmama | Kalabalık baskını |

### 5.3 Cam tıklatma: "Tıkırtı Kanunu"
Anomaliler camlara tıklatır. Tıklatma bir **dildir**; oyuncu Gece Defteri'nden öğrenir:

| Desen | Anlam | Doğru cevap |
|---|---|---|
| `3–3–2` | Kurye döndü (kimlik doğrulama) | Kapıyı aç |
| `2–2` | Gerçek müşteri, sabırsız | Kepenk yarı, kapıyı aç |
| `4–4–4` veya düzensiz | Anomali | **Cevap verme**, kepenk indir |
| `kendi desenini tekrarla` | Taklit (senin desenini geri yansıtıyor) | Kanal değiştir, ışığı kapat |
| `1 uzun, 3 kısa` | "İçeride biri var" (lore: eski çalışan) | Telsizle teyit, gece kelimesi |

**Kural:** cevap vermek = dikkat çekmek. Doğru desenle cevap anomalileri uzaklaştırır; yanlış cevap **kepengi hedef yapar**. Sessizlik her zaman güvenli değildir — bazı anomaliler sessizlikten beslenir (Sürü).

### 5.4 Halüsinasyon katmanı (composure sistemi)
- Her oyuncunun **Soğukkanlılık (Composure)** değeri 0–100.
- Korku olayları düşürür: jumpscare (−25), kanıtlanmış anomaliye yakın durmak (−10/sn), karanlıkta kalmak (−2/sn), ekip arkadaşının ölümü (−30), uzun süre yalnız kalmak (−5/dk).
- **Düşük composure = oyuncuya özel sahte ipuçları.** Vitrinde olmayan bir siluet, telsizde duyulmayan bir fısıltı, kamerada sahte bir figür. Bu sahte veriler **sunucu tarafından gerçek sayılmaz** ama oyuncunun kararlarını etkiler → takım arkadaşını "anomali" sanıp kepengi indirebilirsin.
- Toparlanma: sıcak çay (mutfak), döner ocağının yanında durmak, ekip arkadaşıyla konuşmak (yakınlık sesi +%3/sn), ışık.
- **Tasarım notu:** Halüsinasyon istemcide üretilir, sunucu durumunu değiştirmez. Bu, hile yapmayı engellemez ama **hilenin anlamını** azaltır; ayrıca oyuncuya "kendi kafan seni kandırıyor" hissini verir.

### 5.5 Adalet Kuralı (kod düzeyinde kısıt)
Her spawn edilen anomali için üretici şunları garanti eder:
1. En az **2 farklı kanalda** ipucu (örn. gölge + ses).
2. İpuçlarından en az biri **sabit bir ışıkta** okunabilir (tamamen karanlıkta çözümsüz kalmaz).
3. Anomali, **cevap penceresi** olmadan saldırmaz (min. 4 sn gözlem süresi).
4. Aynı gece içinde **aynı ipucu kombinasyonu** en fazla 2 kez kullanılır (ezber kırıcı).

---

## 6. Kaynak ve Hayatta Kalma Sistemleri

| Sistem | Değer | Azalma | Yenilenme | Etkisi |
|---|---|---|---|---|
| **Et stoğu** | 0–12 kg | her döner −1 | Kurye getirir | Biterse servis yok → itibar |
| **Gaz** | 0–100 | ocak açıkken −3/sn | tüp değiştirme (30 sn, Aşçı) | Biterse döner yok, karanlık |
| **Elektrik** | 0–100 | kamera −1/sn, kepenk −5, ışık −2/sn | jeneratör (Güvenlik) / sigorta | Biterse kamera+ışık yok, **körlük** |
| **Composure** | 0–100 (oyuncu başına) | olaylara göre | çay, ışık, arkadaş | Halüsinasyon |
| **Fener pili** | 0–100 | −1/sn | yedek pil | Karanlıkta görüş |
| **Telsiz pili** | 0–100 | −0.5/sn konuşurken | şarj | Kurye ile iletişim |
| **İtibar / Şikayet** | 0–3 şikayet | yanlış reddedilen müşteri | memnun müşteri | 3 şikayet = gece başarısız |
| **Para (₺)** | ₺ | kira, malzeme, ceza | servis, teslimat | Meta ilerleme |

**Kritik ödünleşim örneği:** Güvenlik jeneratörü çalıştırmak için bodruma inerse kameralar 40 sn kör kalır → Aşçı tek başına kalır → bu 40 saniye oyunun en korkutucu anı olmalıdır.

---

## 7. Ekonomi ve İlerleme

### 7.1 Gelir tablosu (gece başına hedef)

| Kaynak | Ortalama | Risk |
|---|---|---|
| Normal servis (12–20 müşteri) | ₺180–260 | Düşük |
| Dış teslimat (4–7 sipariş) | ₺200–320 | Yüksek (Kurye) |
| "Sessiz gece" bonusu (hiç saldırı olmadan 06:00) | ₺150 | Çok yüksek |
| Anomali kanıtlama bonusu (her doğru tespit) | ₺25 | Orta |
| **Giderler** | Kira (3 günde bir ₺600), malzeme, tüp, pil, ceza | — |

### 7.2 Yükseltme ağacı (v1, 3 dal)
```
GÖZ  (Güvenlik)  : Kamera+ → Termal → Kör nokta azaltma → Kayıt (rewind 3 sn)
EL   (Aşçı)      : Daha hızlı kesim → İkinci ocak → Sessiz aspiratör → "Temiz bıçak" (yansıma netliği)
YOL  (Kurye)     : Fener+ → Motor → Büyük çanta → "İkinci gece kelimesi"
ORTAK            : Kepenk takviyesi, jeneratör, çay ocağı (composure), sandalye (lore)
```
**Kural:** her yükseltme bir şeyi **kötüleştirir** (örn. termal kamera: anomalileri daha iyi görürsün ama elektrik tüketimi 2×). Indie kapsamı için 18–24 düğüm yeterli.

---

## 8. Sanat Yönetimi

| Öğe | Karar |
|---|---|
| İç çözünürlük | 320×180, tamsayı ölçek (4×/5×) |
| Palet | 24 renk, soğuk dış / sıcak iç kontrastı. Dış: `#0B0E14`, `#1B2430`, `#2E3B4E`. İç: `#F2A03D` (döner), `#C2410C`, `#F5E6C8` (ekmek), `#6B4B2A` |
| Işık | Tek "sıcak" nokta (döner ocağı) + floresan. Gölgeler **elle** boyanır, dinamik ışık minimum |
| Animasyon | 8–12 fps, kasıtlı "donma" kareleri (anomali durağanlığı animate edilmez, **hiç hareket etmemesi** animasyondur) |
| Post-process | Tarama çizgisi, hafif kromatik sapma, VHS gren (composure düştükçe artar), 4:3 letterbox opsiyonu |
| Karakter | 16×32 px, 4 yön; anomali gövdesi normal gövdenin **1 piksel kaydırılmış** hâli (subliminal) |
| UI | Daktilo fontu, tezgah etiketi estetiği (fiyat tabelası), ₺ yerine "TL" |

**Subtle korku kuralı:** Anomali tasarımlarında **asla** abartılı uzuv/kan yok (v1). Yanlışlık 1–2 pikselde, animasyonda, seste olmalı. Kan v1'de sadece ekran kenarında (vinyet) görünür.

---

## 9. Ses Tasarımı (korkunun %60'ı burada)

| Katman | İçerik |
|---|---|
| **Diegetic sürekli** | Döner ocağının motoru (ritmik, ~48 Hz), buzdolabı, floresan uğultusu, uzak trafik |
| **Ritim enstrümanı** | Döner ocağının sesi **metronom** görevi görür; korku anında yavaşlar/durur (diegetic zaman işareti) |
| **Dış ses** | Rüzgâr, uzak köpek, cam tıklatması (3 katmanlı: gerçek/anomali/halüsinasyon) |
| **Telsiz** | 300–3400 Hz bantlı, taşıyıcı cızırtı; konuşma sırasında bile kesinti |
| **Müzik** | Neredeyse yok. Sadece 03:00 eşik anında tek bir uzun drone. Jumpscare'de müzik değil **sessizlik** kullanılır |
| **Sessizlik tasarımı** | Her jumpscare öncesi 1.5 sn **tam sessizlik** (tüm diegetic sesler kesilir) — oyuncu bunu öğrenir ve sessizlik korkutucu olur |

**Ses taklidi anomalisi:** telsizde tanıdık bir ses (takım arkadaşının sesi), ama dalga formunda **ters sarım** artefaktı. Oyuncuya UI'da küçük bir osiloskop gösterilir: gerçek insan sesi düzgün, taklit ses ters sarmalı.

---

## 10. UI / UX

### 10.1 Rol başına HUD (minimal, diegetic)
- **Aşçı:** sipariş fişi (fiziksel kâğıt), kanıt defteri (4 kanal kutucuğu), ocak göstergesi.
- **Güvenlik:** 6 kamera penceresi (fisheye), sensör paneli, kepenk kademesi, dikkat sayacı.
- **Kurye:** fener konisi, teslimat listesi, gece kelimesi (kâğıtta), kapı protokolü ikonu.
- **Ortak:** saat (03:00 vurgusu), para, ekip durumu (kalp değil—**"nefes" göstergesi**).

### 10.2 UX kuralları
1. **Hiçbir tehlike için kırmızı ok / işaret yok.** Öğrenme, gözlemle olur.
2. **Kanıt defteri otomatik doldurulmaz** — oyuncu tıklayarak işaretler (yanlış işaretleyebilir).
3. **Ekip durumu paylaşılır ama composure paylaşılmaz** (her oyuncu kendi kafasının içinde).
4. **Ölüm ekranı yok.** Ölen oyuncu "karanlık" moduna geçer: sadece sesleri duyar ve 1 kelime/sn telsizle konuşabilir (ölü oyuncu hortumu — gerçek müşteriyle karıştırılabilir!).
5. Renk körlüğü: ipuçları renk **değil** hareket/ses ile verilir (erişilebilirlik).

### 10.3 Erişilebilirlik
- Ekran sarsıntısı, flaş yoğunluğu %0, tarama çizgisi kapatma
- Jumpscare öncesi 0.5 sn görsel uyarı (opsiyonel, "nazik mod")
- Altyazı: tüm diegetic sesler için yön+uzaklık etiketi
- Tuş yeniden atama, tam gamepad, tek elle oynama modu
- **Korku yoğunluğu kaydırıcısı** (halüsinasyon sıklığı ve jumpscare sayısı) — zorluk değil, erişilebilirlik

---

## 11. Çok Oynayıcı ve Sosyal Tasarım

| Konu | Karar |
|---|---|
| Lobi | 4 kişi, davet kodu, rol seçimi (çakışma yok), "hazır" |
| Ses | Yakınlık sesi (3D), telsiz kanalı (Güvenlik↔Kurye), ölü kanalı |
| Katılma | Oyun ortasında katılım yok (izleyici olarak girer, sonraki gece oynar) |
| Ayrılma | Rol boş kalır → o rolün işi **otomatikleşmez**, yük paylaşılır (gerilim artar) |
| Yeni oyuncu | "Çırak" modu: ipuçları %20 daha görünür (sadece kendi ekranında) |
| Toksisite | Sesli iletişim opsiyonel, ping sistemi (4 işaret), küfür filtresi yok ama "sustur/gizle" var |
| Eşleştirme | Özel lobi öncelikli; rastgele eşleştirme gecikmeli (indie ölçeği) |

**Sosyal korku mekaniği:** Takım arkadaşın seni kandırabilir mi? Hayır — ama **halüsinasyon** kandırabilir, **ses taklidi** kandırabilir. Oyuncular güvenmeyi öğrenir, sonra güvenemez olur. Bu, oyunun duygusal çekirdeğidir.

---

## 12. Anlatı ve Lore (minimal, çevresel)

- Dükkanın adı **"HOT DÖNER — 7/24"**; tabelada bir harf yanıp söner (`H_T DÖN_R`).
- Gece Defteri: önceki gece vardiyalarından kalan el yazısı notlar. Sahibi hiç görünmez.
- 03:00 kuralı: "Şehir 03:00'te nefes almayı bırakır. O saatten sonra gelen, aç olan değildir."
- Efsane: **"Yedinci Müşteri"** — her gecede tam 7. müşteri gerçektir, diğerleri değildir. (Asla doğrulanmaz; oyuncular tartışır.)
- Anlatı **açıklanmaz**. 5. geceden sonra Gece Defteri'nde sayfalar boşalır → oyuncu kendi notlarını yazar (oyun içi not defteri özelliği).

---

## 13. Kapsam, Kesme Listesi ve Riskler

### 13.1 v1 kapsamı (kesin sınır)
- 1 mekân (dönerci + 2 blok sokak, 3 varyant)
- 6 anomali türü + kompozit üretici
- 3 (+1) rol
- 5 gece kampanyası + sonsuz mod
- 18–24 yükseltme
- TR/EN lokalizasyon, 4 kişi online

### 13.2 Kesme listesi (zaman darsa ilk gidecekler)
1. Kasiyer rolü (4. slot)
2. İkinci mahalle/sokak teması
3. Ses taklidi anomalisinin osiloskop UI'ı (yerine sadece ses bozulması)
4. Kayıt/rewind yükseltmesi
5. Ölü oyuncu telsiz kanalı (yerine sadece izleme)
6. Konsol portu

### 13.3 Riskler

| Risk | Etki | Azaltma |
|---|---|---|
| "Sıkıcı" algısı (S1 sütunu) | Yüksek | Demo/steam sayfasında 03:00 eşiğini öne çıkar; ilk gecede eşiği 4 dk'ya indir |
| Aşçı rolü çok zor/yorucu | Yüksek | Kanıt sistemini 4→3 kanala indirgeme seçeneği; oyalama mekaniği ile zaman kazanma |
| Anomali tekrarı (prosedürel yorgunluk) | Orta | İpucu kombinasyonu havuzu + "aynı kombinasyon max 2" kuralı |
| Netcode ile minigame hilesi | Orta | Sunucu otoriter doğrulama, giriş zaman damgası |
| Halüsinasyonun "haksız" hissettirmesi | Yüksek | Sahte ipuçları **her zaman** gerçek ipucundan daha az net; oyuncu tarafından reddedilebilir |
| Sesli iletişim zorunluluğu (indie kitlesi) | Orta | Ping sistemi + kısa metin emote |

---

## 14. Başarı Kriterleri (KPI)

| Metrik | Hedef |
|---|---|
| İlk gece tamamlama oranı | > %75 |
| 3. geceye ulaşma (D1 retention proxy) | > %45 |
| Ortalama oturum | 40–70 dk |
| "Haksızdı" hissi (anket) | < %15 |
| Co-op lobi doluluk (3+ oyuncu) | > %60 |
| Tekrar oynama (5+ gece) | > %35 |

---

## 15. Ekler

- **Anomali kataloğu:** `02-ANOMALI-KATALOGU.md`
- **Sistem mimarisi & netcode:** `03-SISTEM-MIMARISI.md`
- **Üretim planı, test, şablonlar:** `04-URETIM-PLANI.md`
- **Veri şemaları:** `design/data/*.json`
- **Kontrol listeleri:** `04-URETIM-PLANI.md` §6

> Şablon kullanımı: `TBD` ve `[ ]` işaretleri doldurulacak alanlardır. Sayısal değerler `design/data` altındaki JSON'larda tutulur; dokümandaki sayılar **hedef**, kod ise **gerçek** kaynaktır.
