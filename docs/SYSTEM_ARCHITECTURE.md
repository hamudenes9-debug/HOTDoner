# HOTDoner — Sistem Mimarisi ve Teknik Tasarım Şablonu

> **Durum:** Önerilen başlangıç mimarisi; motor/altyapı seçimi kesinleşmemiştir.
> **Amaç:** 1–3 kişilik, küçük oturumlu çevrimiçi 2D co-op oyunu için uygulanabilir sınırlar ve ekipçe doldurulabilir teknik şablon sağlamak.
> **Önemli:** Aşağıdaki bileşen isimleri teknoloji seçimi değildir; gerçek motor/servis seçimi `TBD` alanlarında kaydedilmelidir.

---

## 1. Sistem bağlamı

```text
[Oyuncu 1: Kurye] ─┐
[Oyuncu 2: Aşçı]   ├── İstemci uygulaması ── güvenli oturum/relay ── Oyun otoritesi
[Oyuncu 3: Güvenlik]┘                          │                         │
                                               ├── lobi/kimlik servisi   ├── maç durum makinesi
                                               ├── telemetri (izinli)    ├── olay/anomali yöneticisi
                                               └── ses/voice (opsiyonel) └── sipariş/rol/kapı sistemleri
```

### Önerilen küçük ölçek mimari
- **Oda sahibi otoritesi (listen server) + relay** ile hızlı indie MVP mümkündür; oda sahibi oyundan çıkınca oturum devri veya kontrollü bitiş gerekir.
- **Dedicated server** daha güçlü otorite ve güvenlik sağlar; işletim maliyeti ve dağıtım karmaşıklığı daha yüksektir.
- Her iki modelde de oyun kurallarının sahibi tek bir otorite olmalıdır. Görsel tahmin istemcide yapılabilir; hasar, anomali evresi, sipariş sonucu, kaynak ve maç saati otorite tarafından onaylanır.
- Seçim, `ADR-001` (mimari karar kaydı) ile gecikme, maliyet, platform ve hile toleransı açısından doğrulanmalıdır.

---

## 2. Sorumluluk sınırları

### İstemci
- Görüntü/ses, animasyon, yerel input, HUD, istemci tarafı öngörü ve geri sarma/yumuşak düzeltme.
- Oyun kurallarını belirleyen state'i tek başına yazamaz.
- Oyuncu girdisini niyet olarak yollar: `Interact(target, action)`, `Move(vector)`, `UseStation(stationId, action)`.
- İstemciye gelen veriyi doğrular; sürüm uyumsuzluğunda odaya girişe izin vermez.

### Oyun otoritesi (host veya dedicated)
- Maç saati, oyuncu/rol/pozisyon, sipariş, etkileşim doğrulaması, kapı/kepenk, kaynak, anomali ve sonuç durumlarının tek yazarıdır.
- Olay zamanlamasını ve RNG seed'ini yönetir. Seed ve olay günlüğü testte kullanılabilir; canlı istemciye gizli gelecek olayları sızdırmaz.
- Her eylemde oyuncu varlığı, mesafe, rol yetkisi, eylem cooldown'ı, hedef durumu ve maç fazını doğrular.
- Otorite dışı/eskimiş paketleri reddeder; hata sebebini kullanıcıya güvenli, anlaşılır biçimde bildirir.

### Lobi/oturum servisi
- Oda keşfi, davet/kod, oyuncu kimliği takma adı, sürüm eşleşmesi, ready ve bağlantı yaşam döngüsü.
- Oyun simülasyonunu yönetmez. Kişisel veri en aza indirilir; hesap/voice tercihi ayrı ele alınır.

### Harici servisler (opsiyonel)
- Relay/NAT geçişi, sesli sohbet, hata raporlama/telemetri. Her servis için sağlayıcı, veri kategorisi, saklama süresi, izin ve kapatma yolu kaydedilir.

---

## 3. Önerilen katmanlı modüller

| Modül | Sorumluluk | Otorite | Dış bağımlılık |
|---|---|---|---|
| `Session/Lobby` | Oda kur/katıl, ready, oyuncu bağlantısı | Lobi servisi | Platform/relay |
| `MatchFlow` | Kurulum, vardiya, sonuç ve tahliye fazları | Oyun otoritesi | Hiçbiri |
| `Clock` | Oyun saati ve 03:00 faz geçişi | Oyun otoritesi | Hiçbiri |
| `Roles` | Rol ataması, istasyon erişimi/yetkileri | Oyun otoritesi | Hiçbiri |
| `Player` | Hareket, durum, etkileşim menzili | Oyun otoritesi (konum) | Fizik motoru |
| `Orders` | Fiş, üretim adımları, teslimat, süre | Oyun otoritesi | Hiçbiri |
| `Kitchen` | Malzeme, hazırlık, ocak/ısı ve istasyonlar | Oyun otoritesi | Hiçbiri |
| `Security` | Kamera, kapı, kepenk ve güç tüketimi | Oyun otoritesi | Hiçbiri |
| `AnomalyDirector` | Tekil olay seçimi, ipuçları, evre ve sonuç | Oyun otoritesi | Seed'li RNG |
| `Interaction` | Yetki, mesafe, durum ve tekrar kontrolü | Oyun otoritesi | Hiçbiri |
| `Comms` | Ping/telsiz, takım sinyalleri, altyazı olayları | Hibrit | Voice servisi opsiyonel |
| `Presentation` | Sprite, ışık, ses, UI, kamera efekti | İstemci | Asset sistemi |
| `Persistence` | Ayarlar, kozmetik ve (varsa) istatistik | Servis/istemci | Depolama servisi |
| `Telemetry` | Rızalı, kişisel verisiz olay sayaçları | İstemci/servis | Analitik opsiyonel |

Modüller birbirlerinin iç verisini doğrudan değiştirmez; komut/event arayüzleriyle iletişim kurar. Ortak tipler küçük ve sürümlü tutulur.

---

## 4. Oyun durum modeli

### Maç durum makinesi

```text
LOBBY → BRIEFING → SHIFT_EARLY → SHIFT_LATE → SHIFT_CRISIS → RESOLUTION → RESULTS
  └──────────────────────────── disconnect/abort ────────────────────────────┘
```

- `SHIFT_EARLY → SHIFT_LATE`: Sunucu oyun saati 03:00'a ulaştığında; tek otoriter geçiş.
- `SHIFT_LATE → SHIFT_CRISIS`: Tehdit/işletme koşulu kriz eşiğini aşınca.
- `SHIFT_CRISIS → SHIFT_LATE`: Tehdit çözüldüğünde ve takım kurtulunca.
- Her aktif durumdan `RESOLUTION`: başarı, yenilgi, kontrollü erken çıkış veya host kaybı politikasına göre.
- Her geçişte `matchId`, `phase`, `phaseStartedAt`, `serverTick`, `reasonCode` kaydedilir.

### Oyuncu durumları
`ACTIVE`, `DOWNED`, `RESCUING`, `SAFE`, `DISCONNECTED`, `SPECTATING` (varsa). Rol değişimi sadece lobby/briefing'de; maç ortasında istisna tasarlanırsa açıkça belgelenir.

### Anomali durum makinesi

```text
DORMANT → APPROACHING → OBSERVABLE → SUSPECTED → ESCALATING → RESOLVED / ATTACK / RETREAT
```

- `OBSERVABLE` en az bir algılanabilir ipucu üretmelidir.
- `SUSPECTED` oyuncuların iç düşüncesi değildir; yalnızca sunucu olay işareti/oyun sistemi durumudur.
- `ESCALATING` aşamasında ses/görsel uyarı ve tepki süresi bulunur.
- Sonuç, belirli karşı hamleler ve zaman penceresiyle doğrulanır.
- Bir anomali olayı bitmeden aynı anda yeni bir yüksek yoğunluklu olay başlatmama kuralı varsayılan olmalıdır; tasarım bunu bilinçli olarak aşabilir.

### Durum değişmezleri
1. Bir maç için tek otoriter `serverTick` ve oyun saati vardır.
2. Aynı komut aynı `commandId` ile tekrar gelirse ikinci kez uygulanmaz (idempotency).
3. Her etkileşim, güncel faz/rol/mesafe/target state'e göre otoritede doğrulanır.
4. İstemciye açıklanmamış gizli anomali etiketi veya gelecek olay tohumu gönderilmez.
5. Sonuçlandıktan sonra maç durumu yazma kabul etmez; sonuç paketleri tekrar gönderilebilir.

---

## 5. Veri modeli taslağı

Gerçek motor dilinin tiplerine uyarlayın. Ağ üstünde büyük nesne grafiği yerine küçük, sürümlü mesajlar kullanın.

```text
MatchState {
  schemaVersion: uint16
  matchId: UUID
  phase: MatchPhase
  serverTick: uint32
  gameTimeSeconds: uint32
  difficultyProfileId: string
  players: PlayerPublicState[]
  orders: OrderPublicState[]
  stations: StationPublicState[]
  doors: DoorPublicState[]
  anomalyPublicStates: AnomalyPublicState[]
  teamResources: TeamResourceState
}

PlayerPublicState {
  playerId: PlayerId
  role: RoleId
  position: QuantizedVector2
  movementState: MovementState
  survivalState: SurvivalState
  lastInputSequence: uint32
  connectionState: ConnectionState
}

OrderPublicState {
  orderId: uint32
  status: OrderStatus
  recipeId: string
  destinationId: string
  remainingSeconds: uint16
  assignedPlayerId?: PlayerId
}
```

**Sunucuya özel veri** (`hiddenAnomalyTraits`, spawn planı, RNG state, kişisel eşleme vb.) hiçbir zaman `MatchState` istemci snapshot'ına dahil edilmez. Oyuncu aksiyonuyla öğrenilen bilgi, ayrı `PerceptionEvent` veya istemciye özel görünürlük filtresiyle gönderilir.

### Veri disiplini
- Oyun içi içerik (rol, tarif, anomali profili, zamanlama) mümkünse veri odaklı konfigürasyondur.
- Konfigürasyonlara `contentVersion` verilir ve maç başında sürüm sabitlenir.
- Oyuncu adı/kimlik dışında kişisel veri saklama en aza indirilir; IP/token log'lanmaz.
- Save dosyası biçimi ve migrasyon politikası: `[doldur]`.

---

## 6. Ağ protokolü ve akışlar

### Önerilen iletişim modeli
- Küçük maçta otoriteye istemci girdileri ve olay temelli state delta gönderimi.
- Sık değişen hareket için sıkıştırılmış/kuantize edilmiş snapshot; kapı, sipariş, anomali evresi için güvenilir ve sıralı event.
- Kritik olaylarda sunucu zaman damgası kullanılır; istemci zamanı yalnızca tahmin içindir.
- Voice chat gerekiyorsa oyun simülasyon paketlerinden ayrı kanalda taşınır ve tercihe bağlıdır.

### Mesaj türleri (şablon)
| Yön | Mesaj | Güvenilirlik | Örnek doğrulama |
|---|---|---|---|
| İstemci→otorite | `InputCommand` | Hareket: sıralı/tekrarlı; etkileşim: güvenilir | sıra no, hız/menzil, rol |
| İstemci→otorite | `InteractCommand` | Güvenilir, idempotent | hedef var mı, mesafe, faz, cooldown |
| İstemci→otorite | `Ready/RoleRequest` | Güvenilir | lobby durumu ve rol çakışması |
| Otorite→tümü | `MatchSnapshot/Delta` | Uygun taşıma; son snapshot telafisi | şema/sürüm, tick |
| Otorite→tümü | `GameplayEvent` | Güvenilir/sıralı | eventId, serverTick |
| Otorite→tek oyuncu | `PerceptionEvent` | Güvenilir veya öncelikli | alıcı görünürlüğü |
| Her iki yön | `Heartbeat/Ack` | Hafif, periyodik | timeout ve RTT hesabı |

### Komut mesajı örneği

```json
{
  "schemaVersion": 1,
  "commandId": "session-scoped-unique-id",
  "clientSequence": 184,
  "clientTick": 9130,
  "type": "interact",
  "targetId": "service-window-01",
  "actionId": "serve_order",
  "payload": { "orderId": 27 }
}
```

`clientTick` güvenilir zaman değildir. Sunucu oyuncu yetkisini ve `targetId`'nin geçerli olduğunu kendi state'i üzerinden denetler. Üretimde ID biçimi, maksimum payload, rate limit ve şema doğrulaması belirlenmelidir.

### Gecikme ve kopma politikası
- Hareket: istemci tarafı öngörü + sunucu düzeltmesi; teleportun/ani hızın toleransı belirlenir.
- Etkileşim: sonuç yalnızca otorite onayından sonra kesinleşir; UI bekleme/başarısızlık durumu gösterir.
- Paket kaybı: kritik event tekrar/pencere mekanizması, snapshot'larla state uzlaşması.
- Timeout: `[örn. heartbeat aralığı ve tolerans]` playtest ve hedef platforma göre kararlaştırılır.
- Reconnect: oturum kimliği güvenli kanaldan doğrulanır, oyuncu son onaylı state'e geri alınır; rolü işgal edilmişse bekleme/seyirci/yeniden atama politikası uygulanır.
- Host ayrılması: `[host migration / kontrollü sonuç / dedicated server]` kararı ADR ile sabitlenir.
- RTT eşiği ve kullanıcı uyarısı: `[doldur]`; yüksek RTT'de saldırı süresi oyuncu için haksızca kısaltılmaz.

---

## 7. Olaylar ve arayüz sözleşmeleri

### Örnek event kataloğu
`MatchStarted`, `PhaseChanged`, `OrderCreated`, `OrderPrepared`, `OrderDelivered`, `OrderExpired`, `PlayerDowned`, `PlayerRescued`, `CameraInterferenceStarted`, `WindowTapHeard`, `AnomalyObserved`, `DoorStateChanged`, `ShutterStateChanged`, `ResourceChanged`, `AnomalyResolved`, `MatchEnded`.

Her event şu alanları taşır:
- `eventId` ve `schemaVersion`
- `matchId`, `serverTick`, `occurredAtServerTime`
- `eventType`, `actorId?`, `targetId?`
- `visibility`: `all`, `team`, `player:<id>`, `serverOnly`
- minimal, türlenmiş `payload`

### Önemli servis arayüzleri (pseudocode)

```text
IInteractionService.TryExecute(actorId, command) -> Accepted | Rejected(reasonCode)
IOrderService.CreateOrder(seedContext) -> OrderId
IOrderService.TryAdvance(orderId, stationId, actionId, actorId) -> OrderResult
IAnomalyDirector.StartNextEvent(context) -> AnomalyId?
IAnomalyDirector.SubmitCountermeasure(actorId, anomalyId, actionId) -> CountermeasureResult
ISecurityService.SetDoorState(actorId, doorId, desiredState) -> DoorResult
IMatchFlowService.TryTransition(expectedPhase, newPhase, reason) -> TransitionResult
```

Bu arayüzler istemci tarafından doğrudan çağrılan uzak prosedürler değildir; otorite içinde uygulanır ve ağ komutları bunlara doğrulamadan sonra yönlendirilir.

---

## 8. Güvenlik ve hile toleransı

- İstemci `isAnomalyResolved`, `orderDelivered`, `playerSafe`, kaynak veya hasar sonucunu bildiremez; yalnızca eylem niyeti gönderir.
- Sunucuda mesafe, hız, etkileşim frekansı, rol/istasyon, cooldown ve faz kontrolü.
- Paket boyutu, eylem başına hız limiti, tekrar saldırıları ve sıra numaraları kontrol edilir.
- Oda kodları rastgele/tahmin edilmesi zor ve kısa ömürlü olmalıdır; lobby servisinde rate limit.
- İçerik/script ve şema sürümü doğrulanır. Otoriteye dışarıdan gelen veriler hiçbir zaman yürütülebilir kod değildir.
- Kişisel bilgi veya açık oturum token'ı log'a yazılmaz. Crash raporlamada kullanıcı onayı/anonimleştirme yapılır.
- Küçük co-op oyunda anti-cheat kapsamı hedeflenen tehdide göre ölçülür; ilk MVP'de sağlam sunucu doğrulaması, pahalı anti-cheat'ten önce gelir.

---

## 9. Performans, içerik ve kaynak yönetimi

### Bütçe şablonu
| Ölçüt | Hedef | Ölçüm yöntemi |
|---|---|---|
| Simülasyon tick | `[örn. 20–30 Hz]` | Profiling |
| Görüntü | `[30/60 FPS]` | Hedef donanımda test |
| RTT destek aralığı | `[ ]` | Ağ emülasyonu |
| Maç başı bant genişliği | `[ ]` | Paket ölçümü |
| Bellek/asset bütçesi | `[ ]` | Paket/profiler |
| Aynı anda aktif anomali | `[1 varsayılan]` | Oyun tasarım kuralı |

- İçerik yükleme alanları/atlaslar küçük ve sürümlüdür.
- Işık, shader ve parazit efektlerinde düşük donanım alternatifi.
- Sabit/periyodik full state yerine delta ve olay; gerektiğinde periyodik authoritative snapshot.
- Performans regresyon eşiği ve minimum cihaz listesi: `[doldur]`.

---

## 10. Gözlemlenebilirlik ve hata ayıklama

### Geliştirici araçları
- Tekrar üretilebilir RNG seed'i ve anomali senaryosu seçici.
- Oyun saati/maç fazını ayarlama ve olay tetikleme test paneli.
- Ağ gecikmesi, paket kaybı ve disconnect emülasyonu.
- Rol görüş alanı ve event görünürlüğü overlay'i.
- Her eylem için `commandId → validation → eventId` iz zinciri.

### Log/telemetri
- Yapılandırılmış, kişisel verisiz loglar; `matchId`, `serverTick`, modül, reason code.
- Telemetri yalnızca ürün politikasına göre, gerekli rıza ve opt-out ile.
- Voice sohbet içeriği varsayılan olarak kaydedilmez.
- Hata raporlarında sürüm, platform, son güvenli oyun olayları; kişisel bilgi ve gizli olay planı filtrelenir.

---

## 11. Test stratejisi

### Birim testleri
- Sipariş geçişleri, mutfak istasyonu, kaynak ve kapı/kepenk kuralları.
- `03:00` faz sınırı ve oyun saati taşmaları.
- Anomali evreleri, ipuçlarının görünürlüğü ve karşı hamle doğrulaması.
- İdempotent komut ve geçersiz hedef/rol/faz reddi.

### Entegrasyon testleri
- İki/üç istemci oda kur/katıl → roller → vardiya → sipariş → anomali → sonuç.
- Gecikme/kayıp/yeniden sıralanmış paket altında state uzlaşması.
- Oyuncu/host ayrılması ve reconnect politikası.
- Şema sürüm uyuşmazlığı, dolu oda, geçersiz davet ve kapanan servis.

### İçerik/oynanış testleri
- Kör testte oyuncuların ipucu ve karşı hamleyi anlayıp anlamadığı.
- Sadece altyazı/görsel ipucuyla oynanabilirlik.
- 1, 2 ve 3 oyuncu rol yükü ve bekleme süresi.
- Her anomali için doğru teşhis, yanlış pozitif ve kaçınılmaz hasar ölçümü.

### Örnek kabul senaryosu
**Given** üç oyuncu aktif vardiyada ve güvenlik kamerası çalışır durumda, **when** sunucu cam tıklatma olayını başlatır, **then** olayın görünür ipuçları rol/konum izinlerine göre dağıtılır; güvenlik kapı komutunu gönderdiğinde sunucu yetki ve zaman penceresini doğrular; bütün istemciler onaylı kapı durumunu aynı `eventId` ve sıra içinde görür; tekrar gönderilen aynı komut ikinci kez etkide bulunmaz.

---

## 12. Dağıtım, sürümleme ve yapılandırma

- Oyun sürümü, ağ protokolü sürümü ve içerik sürümü ayrı tutulur.
- Uyumsuz protokol sürümü net kullanıcı mesajıyla reddedilir; sürüm eşleşmesi lobby'de yapılır.
- Ortamlar: `local`, `test`, `staging`, `production` (gerçek servis hedeflerine göre).
- Build numarası ve crash sembolleri izlenebilir şekilde eşleştirilir.
- Özellik bayrakları, maç başladıktan sonra senkronize edilmeli ve maç boyunca sabit kalmalıdır.
- Gizli anahtarlar/servis kimlik bilgileri kaynak koduna konmaz; dağıtım sistemi secret store kullanır.

---

## 13. Uygulama planı (dikey dilim)

1. **Tek oyunculu gri kutu:** Dükkân tilemap'i, hareket/etkileşim, saat, kapı ve kamera.
2. **Otoriter simülasyon prototipi:** Oyun fazları, sipariş ve basit cam tıklatma olayı; replay edilebilir seed.
3. **İki istemci ağ prototipi:** Oda/relay, rol state'i, etkileşim komutları ve state uzlaşması.
4. **Üç rol dikey dilimi:** Her rol bir anlamlı karar verir ve aynı olayı farklı bilgiyle gözlemler.
5. **Bir tam vardiya:** Erken/geç faz, iki-üç anomali, başarı/yenilgi, reconnect ve sonuç ekranı.
6. **Playtest ve sertleştirme:** Erişilebilirlik, ağ emülasyonu, telemetri/rıza, performans ve hata raporlama.

Her aşama sonunda ölçülebilir çıkış kriteri ve açık risk kaydı oluşturulmalıdır. Görsel cilaya, ağ protokolü ve rol döngüsü doğrulanmadan büyük yatırım yapılmamalıdır.

---

## 14. Mimari karar kayıtları (ADR) şablonu

Her önemli teknoloji veya davranış kararı için kopyala:

```markdown
# ADR-NNN: [Karar başlığı]
- Durum: Önerildi | Kabul edildi | Reddedildi | Değiştirildi
- Tarih:
- Sahip:

## Bağlam
Hangi ürün/teknik problem çözülüyor? Kısıtlar neler?

## Seçenekler
1. [Seçenek A]
2. [Seçenek B]
3. [Seçenek C]

## Karar
Seçilen yaklaşım ve kapsamı.

## Sonuçlar
- Olumlu:
- Olumsuz/bedel:
- Güvenlik/operasyon etkisi:

## Doğrulama
Prototip, ölçüm, test ve yeniden değerlendirme koşulu.
```

### İlk ADR'ler
- `ADR-001`: Motor, taşıma ve sunucu modeli.
- `ADR-002`: Oda sahibi otoritesi, host migration veya dedicated server.
- `ADR-003`: 1–2 oyuncu rol çözümü.
- `ADR-004`: Voice chat sağlayıcısı mı, yalnızca oyun içi telsiz/ping mi?
- `ADR-005`: Kalıcı ilerleme/veri saklama kapsamı.

---

## 15. Teknik çalışma kartı şablonu

```markdown
## [Modül/özellik adı]
- Amaç:
- Sahip:
- Kapsam / kapsam dışı:
- Otorite: İstemci | Oyun otoritesi | Lobi/servis
- Girdiler / çıktılar:
- Durum ve değişmezler:
- Ağ mesajları / event'ler:
- Hata ve kopma davranışı:
- Güvenlik doğrulamaları:
- Performans hedefi:
- Erişilebilirlik/içerik gereksinimi:
- Testler ve kabul kriteri:
- Bağımlılıklar:
- Açık kararlar:
```

---

## 16. Mimari karar günlüğü

| Tarih | Karar/öneri | Durum | Gerekçe |
|---|---|---|---|
| 2026-12-05 | Tek maç otoritesi; istemciler eylem niyeti gönderir, kritik sonuçları otorite doğrular. | Önerildi | Co-op tutarlılığı ve hile/tekrar dayanıklılığı |
| 2026-12-05 | Oda sahibi otoritesi ve dedicated server arasında seçim yapılmadı. | Açık | Motor, platform, maliyet ve host ayrılması politikası belirsiz |
| 2026-12-05 | 03:00 sonrası anomali planı sunucu tarafında tutulur; oyuncu algısı ayrı filtrelenir. | Önerildi | Bilgi asimetrisi ve gizli gelecek bilgisini koruma |
