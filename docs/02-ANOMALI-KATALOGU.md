# HOT DÖNER — Anomali Kataloğu v1.0

Bu belge, anomali sisteminin **tam katalog şablonudur**. Her anomali; gövde, davranış, ipucu seti, cevap penceresi, ceza ve Gece Defteri sayfası ile tanımlanır.

> **Veri odaklılık:** Buradaki tablolar insan-okunur referanstır. Gerçek değerler `design/data/anomalies.sample.json` içinde tutulur; oyun bu dosyayı okur.

---

## 0. Sözlük

| Terim | Tanım |
|---|---|
| **Gövde (Shell)** | Anomalinin görsel kabuğu: insan, kedi, şekilsiz, siluet. |
| **Davranış (Behavior)** | Zaman/oyuncu durumuna bağlı hareket yasası. |
| **İpucu Kanalı** | Gölge, Yansıma, Ses, Temas, Kamera, Sensör, Ritim. |
| **Kanıt Ağırlığı (Weight)** | İpucunun güvenilirliği: 1 = sezgi, 2 = güçlü şüphe, 3 = kanıt. |
| **Cevap Penceresi** | Tespit edildikten sonra saldırıya kadar geçen minimum süre. |
| **Composure Hasarı** | Oyuncunun soğukkanlılığına etkisi. |
| **Spawn Ağırlığı** | Havuzdan seçilme olasılığı (geceye göre). |
| **Sayaç (Counter)** | Anomaliyi etkisiz kılan oyuncu eylemi. |

---

## 1. Anomali Üreticisi (Kompozit Model)

```
spawn(gece, rol_baskisi, onceki_olaylar):
  1. DAVRANIŞ seç  ← gece havuzundan, son 2 olayla aynı olmasın
  2. GÖVDE seç     ← davranış uyumlu kabuklar (kedi davranışı insan gövdesiyle de olur — daha kötü)
  3. İPUCU SETİ ata ← en az 2 kanal, en az 1 kanal "sabit ışıkta okunabilir"
  4. CEZA ata
  5. GİRİŞ NOKTASI seç (C1 / C2 / arka kapı / sokak / telsiz / kamera-içi)
  6. ADALET DOĞRULA (§5) — geçmezse 1'den tekrar (max 5 deneme)
  7. spawn et, Gece Defteri'ne olay kaydı düş
```

**Kompozisyon örneği:** `Durağan + kedi gövdesi + [Ses: nefes yok, Gölge: fazla kuyruk] + Ceza: composure` → "dükkan kedisi" gibi görünen, ama nefes almayan, kuyruğu 2 tane olan şey. Oyuncu "kedi" diye sever, sonra fark eder.

---

## 2. Anomali Kataloğu

### A-01 · DURAK (The Still)
| Alan | Değer |
|---|---|
| **Sınıf** | Temel / gözlem |
| **Gövde** | İnsan (ayakta, tezgaha dönük) veya kedi |
| **Davranış** | Tamamen donar. Göz kırpmaz, nefes almaz, yutkunmaz. Sen bakmıyorken **çok yavaş** yaklaşır (görüş konisi dışında 0.4 m/sn). |
| **İpucu 1 (Gölge, W3)** | Duvardaki gölgesi **nefes ile inip kalkmaz**; normal insanınki kalkar. |
| **İpucu 2 (Yansıma, W3)** | Vitrin camında yansıması **yok**. |
| **İpucu 3 (Ses, W2)** | Konuşurken nefes alma sesi yok; cümle sonunda hava çekişi duyulmaz. |
| **Cevap penceresi** | 8 sn (yaklaşma hızına bağlı; 3 m'de 4 sn) |
| **Sayaç (Counter)** | Işığı yüzüne 3 sn tut → donar ve **geri çekilir**. Döner ocağının önüne geçmesini engelle. |
| **Ceza** | Temas: composure −40, 6 sn kontrol kaybı (ekran kararır, sadece ses). Öldürmez. |
| **Gece** | 1+ |
| **Spawn ağırlığı** | 10 (G1) → 6 (G5) |
| **Gece Defteri** | *"Nefes almayan müşteriye servis yapma. Gölgesine bak. Yansımasına bak. Biri sana bakmıyorsa, sen ona bakma."* |

---

### A-02 · TIKLATAN (The Knocker) — Cam Tıklatıcı
| Alan | Değer |
|---|---|
| **Sınıf** | Temel / ritim |
| **Gövde** | Sadece el ve gölge (gövde görünmez veya camın dışında karanlıkta) |
| **Davranış** | Vitrin camına **ritmik** vurur. 20–90 sn arayla 2–6 vuruşluk desen. Sabırsızlanınca tempo artar. |
| **İpucu 1 (Ritim, W3)** | Desen Gece Defteri'ndeki "Tıkırtı Kanunu" tablosuna uyar; anomali desenleri **düzensiz veya 4'lü** gruplardadır. |
| **İpucu 2 (Gölge, W2)** | Camda vuruş anında gölge **vuruştan 0.2 sn önce** hareket eder (el, sesten önce gelir). |
| **İpucu 3 (Ses, W1)** | Vuruş sesi camdan değil, **içeriden** (arka duvardan) gelir; stereo konumu yanlış. |
| **Cevap penceresi** | 3 vuruşluk desen; yanlış cevap sonrası 5 sn |
| **Sayaç (Counter)** | Doğru desenle cevap ver (kurye kimlik doğrulaması) **veya** kepengi indir (kaynak harcar). |
| **Ceza** | Yanlış cevap → kepenk hasarı (3 yanlış = kepenk kırılır, dükkan savunmasız). Cevapsızlık → 6 desen sonra cam çatlar. |
| **Gece** | 1+ |
| **Spawn ağırlığı** | 9 → 5 |
| **Gece Defteri** | *"Kapıyı çalan herkes içeri girmek istemez. Bazıları sadece senin cevap vermeni ister."* |

> **Tasarım notu:** Bu anomali, kuryenin gerçek kapı protokolü ile **aynı kanalı** kullanır. Bu yüzden takımın gece kelimesi ve vuruş deseni üzerinde anlaşması zorunludur. Yanlış anlaşılma = oyunun en iyi anı.

---

### A-03 · TAKLİTÇİ (Mimic)
| Alan | Değer |
|---|---|
| **Sınıf** | Çekirdek / sosyal |
| **Gövde** | İnsan — normal, sıradan, "herhangi bir müşteri" |
| **Davranış** | Tam bir müşteri gibi davranır: sipariş verir, bekler, para uzatır. **Tek bir detay** yanlıştır. Sabır göstergesi yoktur (sonsuz bekler). |
| **İpucu 1 (Gölge, W2)** | Gölgesi var ama **tezgahın gölgesiyle birleşmiyor**. |
| **İpucu 2 (Temas, W3)** | Uzattığı banknot **buz gibi**; ya da 5 yerine 6 parmak. |
| **İpucu 3 (Ses, W2)** | Siparişini **kelimesi kelimesine iki kez** tekrar eder (aynı tonlama ile). |
| **İpucu 4 (Yansıma, W3)** | Bıçak yüzeyindeki yansıması **kapıya bakıyor**, oysa kendisi tezgaha bakıyor. |
| **Cevap penceresi** | 12 sn (ilk ipucu göründükten sonra) |
| **Sayaç (Counter)** | 3 kanalı işaretle → "kapalıyız" de → anomali sessizce ayrılır ama **dışarıda bekler**. Işıkla yüzüne bakmak onu **hızlandırır**. |
| **Ceza** | Servis edilirse: 4 sn sonra tezgahın üstünden atlar → yakın saldırı, composure −50, Aşçı yaralanır (10 sn yavaş). |
| **Gece** | 2+ |
| **Spawn ağırlığı** | 8 → 12 (gece ilerledikçe artar) |
| **Gece Defteri** | *"İyi bir müşteri siparişini bir kez söyler. Neden iki kez söylesin? Sen duymadın diye mi, yoksa senin duyduğunu bilmediği için mi?"* |

---

### A-04 · KAYAN (The Shifter) — Şekil Değiştiren
| Alan | Değer |
|---|---|
| **Sınıf** | İleri / kamera |
| **Gövde** | Kamera açısına göre değişir: C1'de uzun, C2'de kısa, içeride "normal" |
| **Davranış** | Dükkanın etrafında dolaşır, her kamerada farklı görünür. Aynı anda 2 kamerada **asla** aynı formda görünmez. İçeri girmek için kapı/pencere arar. |
| **İpucu 1 (Kamera, W3)** | İki kamerayı aynı anda izle → form farkı. **Tek kamera yeterli değil** (tasarımın kalbi). |
| **İpucu 2 (Gölge, W2)** | Gölgesi kameradaki formuyla uyuşmaz (gölge "gerçek" formu). |
| **İpucu 3 (Sensör, W1)** | Hareket sensörü bazen **iki ayrı noktada** aynı anda tetiklenir. |
| **Cevap penceresi** | 15 sn (kapıya ulaşana kadar) |
| **Sayaç (Counter)** | Kepenk kapat + tüm ışıkları aç (2 saniyelik "ışık patlaması" onu sabitler) → sonra Güvenlik 2 kamera ile formu doğrular. |
| **Ceza** | İçeri girerse **kılık değiştirir**: ekip arkadaşlarından biri gibi görünür (sadece isim etiketi bulanık). 10 sn sonra saldırır. |
| **Gece** | 3+ |
| **Spawn ağırlığı** | 0 → 7 |
| **Gece Defteri** | *"Bir kamerada gördüğün şey, diğerinde gördüğün şey değildir. İkisini aynı anda gör. Bunu yapamıyorsan, güvenlik odasında iki kişi olmalı."* |

---

### A-05 · SES (The Echo) — Ses Taklidi
| Alan | Değer |
|---|---|
| **Sınıf** | İleri / iletişim |
| **Gövde** | Yok (ses) — nadiren bir siluet gölgesi |
| **Davranış** | Telsizde **tanıdık bir ses** olarak konuşur (takım arkadaşı, önceki vardiya, kendi sesin). Kurye'yi yanlış adrese veya yanlış kapıya yönlendirir. |
| **İpucu 1 (Ses, W3)** | Dalga formu **ters sarım** artefaktı (osiloskop UI'ında görünür). Nefes alma yok. |
| **İpucu 2 (Ritim, W2)** | Konuşma ritmi, gerçek kişinin **0.3 sn** gerisinden gelir (gecikme). |
| **İpucu 3 (Bağlam, W3)** | Gece kelimesini **bilmez** veya yanlış söyler. |
| **Cevap penceresi** | 20 sn |
| **Sayaç (Counter)** | Gece kelimesini sor → yanlışsa kanalı değiştir (kanal 2) → anomali kanal 2'ye **geçemez**. |
| **Ceza** | Kurye yanlış kapıya giderse → dışarıda pusu, composure −35; ya da dükkan kapısını yanlış kişiye açtırır. |
| **Gece** | 4+ |
| **Spawn ağırlığı** | 0 → 6 |
| **Gece Defteri** | *"Telsizde sesin kim olduğunu bilmiyorsan, asla cevap verme. Sadece gece kelimesini söyle ve sus."* |

---

### A-06 · SÜRÜ (The Crowd) — Kalabalık
| Alan | Değer |
|---|---|
| **Sınıf** | İleri / baskı |
| **Gövde** | 5–7 siluet, "tek bir müşteri" gibi davranır (bir kişi konuşur, diğerleri sessiz) |
| **Davranış** | Yavaşça camlara ve kapıya yığılır. Işık kapalıysa hızlanır. İçeri girerse alan kaplar (hareket kısıtlaması). |
| **İpucu 1 (Gölge, W3)** | Vitrindeki **gölge sayısı** kişi sayısından fazla (5 kişi, 7 gölge). |
| **İpucu 2 (Ses, W2)** | Ayak sesi **senkron değil**; 2 ayak sesi duyulurken 5 kişi var. |
| **İpucu 3 (Kamera, W2)** | Isı/termal yükseltmesi varsa tek bir "kütle" görünür. |
| **Cevap penceresi** | 25 sn (yavaş) |
| **Sayaç (Counter)** | Kapıyı **hiç açmama** + kepenk + ışık açık. Kurye'yi **içeri almadan** bekle (kapı protokolü sıkı). |
| **Ceza** | İçeri girerse: kasa boşalır, itibar −1, 60 sn "kalabalık" durumu (aşçı hareket edemez). |
| **Gece** | 4+ |
| **Spawn ağırlığı** | 0 → 5 |
| **Gece Defteri** | *"Kalabalık geldiğinde ışığı aç. Kalabalık ışıktan hoşlanmaz. Ama kalabalık, ışığın açık olduğunu da öğrenir."* |

---

## 3. Kompozit Varyantlar (prosedürel örnekler)

| Varyant | Kompozisyon | Neden iyi |
|---|---|---|
| **"Kedi"** | A-01 Durağan + kedi gövdesi + [Ses: nefes yok, Gölge: 2 kuyruk] | Oyuncu sever, sonra fark eder → duygusal ihanet |
| **"Kurye"** | A-05 Ses + A-03 gövde (kurye kılığı) | Dışarıdaki kurye mi, dönen kurye mi? |
| **"Yedinci"** | Herhangi + lore: 7. müşteri | Oyuncular gecelerce tartışır |
| **"Boş Tezgah"** | A-01 + görünmez gövde (sadece gölge) | Gölge var, kimse yok |
| **"İki Aşçı"** | A-04 + A-03 | Aşçı içeri girer ve kendini tezgahta görür |

---

## 4. Anomali → İpucu Matrisi (tasarım doğrulama tablosu)

| Anomali | Gölge | Yansıma | Ses | Temas | Kamera | Sensör | Ritim |
|---|---|---|---|---|---|---|---|
| A-01 Durağan | ●●● | ●●● | ●● | – | – | – | – |
| A-02 Tıklatan | ●● | – | ● | – | – | – | ●●● |
| A-03 Taklitçi | ●● | ●●● | ●● | ●●● | – | – | – |
| A-04 Kayan | ●● | – | – | – | ●●● | ● | – |
| A-05 Ses | – | – | ●●● | – | – | – | ●● |
| A-06 Sürü | ●●● | – | ●● | – | ●● | – | – |

**Kural:** her satırda en az 2 kanal ≥ ●● ve en az 1 kanal ●●● olmalı. Bu matris CI'da otomatik test edilir (bkz. `04-URETIM-PLANI.md` §5).

---

## 5. Adalet Doğrulayıcı (kod sözleşmesi)

```ts
// design/data uyumlu sözleşme — sunucu spawn öncesi çağırır
type Channel = 'shadow'|'reflection'|'sound'|'touch'|'camera'|'sensor'|'rhythm';
type Clue = { channel: Channel; weight: 1|2|3; readableInLight: boolean; };

interface AnomalySpawn {
  id: string; behavior: BehaviorId; shell: ShellId;
  clues: Clue[]; entry: EntryPoint; attackDelayMs: number;
  createdAt: number;
}

function validateFairness(a: AnomalySpawn): { ok: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const strong = a.clues.filter(c => c.weight >= 2);
  if (new Set(strong.map(c => c.channel)).size < 2) reasons.push('NEED_2_CHANNELS');
  if (!a.clues.some(c => c.weight === 3 && c.readableInLight)) reasons.push('NEED_LIGHT_READABLE_PROOF');
  if (a.attackDelayMs < 4000) reasons.push('NO_ANSWER_WINDOW');
  return { ok: reasons.length === 0, reasons };
}
```

---

## 6. Anomali Şablonu (yeni anomali eklemek için boş form)

```md
### A-XX · İSİM (English name)
| Alan | Değer |
|---|---|
| Sınıf | Temel / Çekirdek / İleri / Kompozit |
| Gövde | |
| Davranış | |
| İpucu 1 (kanal, W) | |
| İpucu 2 (kanal, W) | |
| İpucu 3 (kanal, W) | |
| Cevap penceresi | |
| Sayaç (Counter) | |
| Ceza | |
| Gece | |
| Spawn ağırlığı | |
| Gece Defteri | |
| Ses imzası | |
| Tasarım riski | |
```
