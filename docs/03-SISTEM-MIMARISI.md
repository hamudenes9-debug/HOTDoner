# HOT DÖNER — Sistem Mimarisi Şablonu v1.0

> Bu belge, tek mekânlı, 4 oyunculu, sunucu-otoriter bir 2D co-op korku oyununun **teknik omurgasıdır**.
> Motor-bağımsız ilkeler + Godot 4.4 referans uygulaması. Başka motora geçilirse §1'deki ilkeler korunur.

---

## 1. Mimari İlkeleri (motor-bağımsız)

| # | İlke | Gerekçe | İhlal belirtisi |
|---|---|---|---|
| **M1** | **Sunucu otoriter** | Korku oyununda hile, oyunun tamamını yok eder (canlı yayıncılar hedef) | İstemci "öldüm" diyorsa sunucu buna inanıyorsa ihlal |
| **M2** | **Simülasyon deterministik** | Replay, test, anti-cheat, "gece tekrar" | Aynı seed + girdi = farklı sonuç |
| **M3** | **Veri odaklı tasarım** | Tasarımcı kod yazmadan denge kurar | Denge sayıları kod içinde |
| **M4** | **İstemci sadece görsel/duyusal** | Halüsinasyon katmanı **kasıtlı olarak** istemcide | Sunucu halüsinasyon gönderiyorsa ihlal |
| **M5** | **Olay tabanlı, durum senkron** | Bant genişliği + gecikme toleransı | Her karede tüm durum gönderiliyorsa ihlal |
| **M6** | **Her sistem tek sorumlu** | 3–6 kişilik ekip için bakım | Bir dosya 3 sistemi bilir |

---

## 2. Yüksek Seviye Topoloji

```mermaid
flowchart TB
    subgraph Clients["İstemciler (4)"]
        CA["Aşçı<br/>Godot Client"]
        CG["Güvenlik<br/>Godot Client"]
        CK["Kurye<br/>Godot Client"]
        CX["Kasiyer (opt.)<br/>Godot Client"]
    end

    subgraph Edge["Kenar"]
        RT["Relay / TURN<br/>(opsiyonel)"]
    end

    subgraph Server["Dedicated Server (headless Godot)"]
        NET["Net Gateway<br/>ENet/UDP + WebSocket (fallback)"]
        AUTH["Auth & Lobby<br/>davet kodu, rol kilidi"]
        SIM["Simulation Tick 30 Hz<br/>ECS dünya"]
        AI["Director / Anomaly Spawner<br/>30 Hz (kendi tick'i)"]
        HALL["Hallucination Authority<br/>(sunucu onaylı seed)"]
        PERS["Persistence<br/>SQLite → Postgres"]
        OBS["Telemetry / Replay<br/>uyarı: PII yok"]
    end

    subgraph Data["Veri"]
        CFG["design/data/*.json<br/>(versioned)"]
        DB[("DB: hesaplar,<br/>ilerleme, notlar")]
        S3[("Replay dosyaları<br/>(opsiyonel)")]
    end

    CA & CG & CK & CX -->|UDP 30 Hz<br/>snapshot + olaylar| NET
    NET -.->|NAT sorunu| RT
    NET --> AUTH --> SIM
    SIM <--> AI
    SIM --> HALL
    SIM --> PERS --> DB
    SIM --> OBS --> S3
    CFG --> SIM
    CFG --> AI
```

### 2.1 Neden dedicated server?
- Anomali spawn kararı, ipucu gizleme, "kim ne gördü" bilgisi **istemcide olamaz** (duvar hilesi).
- Host-migrasyon karmaşasını ortadan kaldırır (indie ekip için kritik).
- 4 oyunculu, tek mekânlı oyun **çok ucuz**: 1 vCPU / 512 MB RAM ile 8–12 lobi.

### 2.2 Neden 30 Hz?
- 2D, yavaş tempolu, nişan alma yok → 30 Hz simülasyon yeterli.
- Snapshot 10–15 Hz'e düşürülür + istemci interpolasyonu. Bant: **oyuncu başına ~12–25 KB/s**.
- Jumpscare, ritim ve ses olayları **anlık (reliable, sırasız-öncelikli)** gönderilir; bunlar simülasyon tick'ine bağlı değildir.

---

## 3. Katmanlar (Bağımlılık Yönü Tek)

```
┌─────────────────────────────────────────────┐
│ presentation/  (sadece istemci)             │  Godot sahneleri, UI, ses, post-process
├─────────────────────────────────────────────┤
│ net/           (istemci + sunucu)           │  paketleme, snapshot, interpolasyon, tahmin
├─────────────────────────────────────────────┤
│ simulation/    (sadece sunucu)              │  tick, ECS, çarpışma, kaynaklar
├─────────────────────────────────────────────┤
│ content/       (istemci + sunucu)           │  veri yükleyici, şema, doğrulama
├─────────────────────────────────────────────┤
│ core/          (her yerde)                  │  ECS, olay veriyolu, RNG, math, zaman
└─────────────────────────────────────────────┘
```

**Kural:** ok yukarı bakar. `simulation/` asla `presentation/` import etmez. `core/` hiçbir şey import etmez.

---

## 4. Dizin Yapısı (şablon)

```
HOTDoner/
├─ README.md
├─ docs/                         # bu dokümanlar
├─ design/
│  └─ data/                      # TASARIMCI ALANI — kod yok, JSON var
│     ├─ anomalies.sample.json
│     ├─ shift.sample.json
│     ├─ clues.sample.json
│     ├─ upgrades.sample.json
│     ├─ effects.schema.json
│     └─ CHANGELOG.md
├─ game/                         # Godot projesi
│  ├─ project.godot
│  ├─ addons/
│  ├─ scenes/                    # presentation/
│  │  ├─ shop/ shop.tscn
│  │  ├─ street/ street.tscn
│  │  ├─ hud/ (role hud'ları)
│  │  └─ boot.tscn
│  ├─ scripts/
│  │  ├─ core/                   # ecs, event_bus, rng, clock, math
│  │  ├─ content/                # loader, schema_validator, registry
│  │  ├─ simulation/             # systems/, world_state, director
│  │  ├─ net/                    # protocol, serializer, client_gateway, server_gateway
│  │  └─ presentation/           # views, hud, audio, camera, postfx
│  ├─ assets/
│  │  ├─ sprites/ audio/ fonts/ shaders/
│  │  └─ tilesets/
│  └─ tests/                     # gdunit4
│     ├─ unit/
│     ├─ determinism/
│     └─ fairness/
├─ server/
│  ├─ Dockerfile
│  ├─ entrypoint.sh
│  └─ config/{prod,staging}.toml
├─ tools/
│  ├─ datavalidate.ts            # JSON şema doğrulama (CI)
│  ├─ replay_inspect.ts
│  └─ balance_report.ts
├─ .github/workflows/ci.yml
└─ docs/README.md
```

---

## 5. Çekirdek (core/)

### 5.1 ECS (hafif, sadece sunucu simülasyonu için)
Indie ölçek için tam ECS framework **gereksiz**; ama anomali kompozisyonu için veri odaklı bir yaklaşım şart.

```ts
// sözleşme — dil bağımsız
type EntityId = number & { __brand: 'EntityId' };
type Component =
  | { t: 'transform'; x: number; y: number; facing: 0|1|2|3 }
  | { t: 'body'; shell: string; radius: number }
  | { t: 'actor'; role: RoleId; playerId?: string; composure: number }
  | { t: 'anomaly'; behavior: BehaviorId; clues: Clue[]; attackAt: number; countered: boolean }
  | { t: 'resource'; kind: ResourceKind; amount: number }
  | { t: 'state'; flags: Record<string, boolean> };

interface World {
  tick: number;
  rng: DeterministicRng;      // seed + tick → aynı sonuç
  entities: Map<EntityId, Component[]>;
  events: DomainEvent[];       // bu tick'te üretilen
}
```

**Sistem sırası (tek tick):**
```
1. InputSystem        (ağdan gelen komutları uygula)
2. MovementSystem     (çarpışma, kapı/kepenk kilitleri)
3. AnomalySystem      (davranış yasası, ipucu görünürlüğü)
4. DirectorSystem     (spawn/despawn, dalga zamanlaması)
5. InteractionSystem  (servis, doğrulama, kaynak tüketimi)
6. ResourceSystem     (gaz, elektrik, pil, composure)
7. ContractSystem     (teslimat, gece kelimesi, kapı protokolü)
8. OutcomeSystem      (saldırı, hasar, death, fail-state)
9. EventDispatch      (olayları sırala, ağ katmanına ver)
10. PersistenceSystem (5 tick'te bir flush)
```

### 5.2 Determinizm kuralları
- `Math.random` / `randf()` **yasak** (sunucuda). Sadece `DeterministicRng(seed)`.
- Seed = `roomSeed ^ shiftNumber ^ tick`.
- Float karşılaştırmalarında epsilon; kritik kararlar integer (mm / ms / 1/1000 birim).
- Tüm `Set`/`Map` iterasyonu **sıralı** (id'ye göre) — dil bağımlılığı tuzağı.
- Determinizm testi: aynı seed ile 2 kez koş, state hash eşit olmalı (CI'da).

### 5.3 Olay Veriyolu
```ts
type DomainEvent =
  | { e: 'knock'; surface: 'window_c1'|'window_c2'|'door'; pattern: number[]; sourceEntity: EntityId }
  | { e: 'orderPlaced'; customer: EntityId; items: OrderItem[] }
  | { e: 'orderServed'; customer: EntityId; byRole: RoleId }
  | { e: 'suspicionMarked'; customer: EntityId; byPlayer: string; channel: Channel }
  | { e: 'anomalyRevealed'; entity: EntityId; reason: 'light'|'mirror'|'radio'|'teamwork' }
  | { e: 'attack'; target: EntityId; kind: AttackKind }
  | { e: 'resourceChanged'; kind: ResourceKind; delta: number }
  | { e: 'hallucination'; playerId: string; seed: number }   // istemci üretir, sunucu onaylar
  | { e: 'radio'; from: string; channel: number; audioSeed: number; spoofed: boolean }
  | { e: 'shiftPhase'; phase: 'prep'|'service'|'threshold'|'waves'|'dawn'|'report' };
```

Her olay: `tick`, `id` (monoton), `reliable` bayrağı taşır. Olaylar **tick içinde deterministik sırada** üretilir.

---

## 6. Ağ Katmanı (net/)

### 6.1 Protokol seçimi
| Katman | Seçim | Neden |
|---|---|---|
| Taşıma | **ENet (UDP)** birincil | Düşük gecikme, Godot yerleşik; güvenilir+reliable-ordered kanallar |
| Yedek | WebSocket/TCP | Kısıtlı ağlar, web portu (opsiyonel) |
| Seri hale getirme | Binary (bit-pack) | Bant genişliği; JSON sadece debug |
| Şifreleme | DTLS veya oyun-seviyesi HMAC + oturum anahtarı | Basit anti-tamper |
| Kimlik | Anonim cihaz kimliği (Steam/Epic ID opsiyonel) | Gizlilik |

> **Not:** WebRTC ve relay karmaşıklığı v1'de **yok**. Sunucu-otoriter model NAT sorunlarını çözer. Relay yalnızca sunucuya UDP erişimi olmayan istemciler için fallback.

### 6.2 Kanal yapısı (ENet kanalları)
| Kanal | İçerik | Mod |
|---|---|---|
| 0 | Kritik olaylar (attack, phase, order) | Reliable ordered |
| 1 | Snapshot (konum, kaynak, görünürlük) | Unreliable sequenced |
| 2 | Ses (telsiz, proximity) | Unreliable, ayrı bütçe |
| 3 | UI/telemetri (düşük öncelik) | Reliable, throttle |

### 6.3 Snapshot modeli
```
Snapshot{
  tick: u32,
  ack: u32,                  // istemcinin son işlediği tick
  players: [{id, x, y, facing, composure_q}],
  visibleEntities: [{id, kind, x, y, formId, flags}],   // SUNUCU görünürlük filtresi
  resources: {meat, gas, power, radioBattery},
  doors: {shutter: 0|1|2, locks:[...]},
  phase, clockSeconds
}
```
- **Görünürlük filtresi sunucuda:** kurye, dükkanın içini görmez (duvar); güvenlik yalnızca kamera alanlarını görür. Bu, "duvar hilesi"ni mimari olarak imkânsız kılar.
- Snapshot 10–15 Hz; boyut hedefi **< 900 byte**.
- Delta sıkıştırma: son ack'lenen snapshot'a göre bitmask + alan bazlı delta.

### 6.4 İstemci tahmini / interpolasyon
| Nesne | Yöntem |
|---|---|
| Kendi karakter | Client-side prediction + reconcile (30 Hz) |
| Diğer oyuncular | Interpolasyon (100 ms buffer) |
| Anomaliler | **Tahmin yok.** Konum interpolasyonu (150 ms buffer). "Kayma" kasıtlı ve korkutucu. |
| Kapılar/kepenk | Sunucu onaylı, istemci sadece animasyon oynatır (asla iyimser değil — kritik korku anı) |
| Ses | Olay tabanlı, gecikmeye toleranslı; telsiz efekti 150 ms gecikmeyi **gizler** |

### 6.5 Gecikme bütçesi ve hedefler
| Metrik | Hedef | Kabul |
|---|---|---|
| RTT (aynı kıta) | < 70 ms | < 140 ms |
| Tick süresi (CPU) | < 6 ms | < 12 ms |
| Snapshot boyutu | < 900 B | < 1.4 KB |
| Bant / oyuncu | 12–25 KB/s | < 40 KB/s |
| Yeniden bağlanma | 20 sn içinde | 60 sn |
| Sunucu bellek | < 85 MB / lobi | < 150 MB |

### 6.6 Bağlantı kesilmesi
- **Kurye düşerse:** karakter 60 sn "bekleme" durumunda (karanlıkta durur). Dükkan onu kurtarmak için kepengi açmalı → sosyal gerilim.
- **Güvenlik düşerse:** kameralar son açıda donar (resim yok, sadece statik).
- **Sunucu düşerse:** gece geçersiz; ilerleme geri alınır (idempotent rapor yazımı ile).

---

## 7. Simülasyon (simulation/)

### 7.1 Zaman modeli
- Sabit `dt = 1/30 s`. Tüm süreler **ms (integer)** olarak saklanır.
- Oyun içi saat: `shiftStartClock = 23:00`, `1 gerçek saniye = 1 oyun dakikası` (ayarlanabilir; 15 dk gece ≈ 900 sn gerçek).
- 03:00 eşiği = gece süresinin %40'ı.

### 7.2 Kaynak & composure sistemi
```ts
interface ResourceSystemState {
  gas: number;        // 0..100
  power: number;      // 0..100
  meatKg: number;     // 0..12
  radioBattery: number;
  composure: Record<PlayerId, number>;  // 0..100, oyuncuya özel
}
```
Composure **sunucuda** hesaplanır (olay kaynaklı), ama **halüsinasyonun içeriği** istemcide üretilir (`hallucination` olayındaki seed ile). Böylece sunucu gerçekliği bozmaz, istemci "kendi kafasında" kalır.

### 7.3 Yönetmen (Director) — anomali zamanlaması
```ts
interface WavePlan {
  shift: number;
  phases: { atSec: number; wave: WaveId }[];   // ör. 03:00, 03:20, 03:45...
  tensionBudget: number;                        // toplam "korku bütçesi"
  jumpscareAllowance: number;                   // gece başına max 2
}
```
**Yönetmen kuralları:**
1. İki büyük olay arasında **min 90 sn** nefes alma (aksi halde duyarsızlaşma).
2. Aynı anomali davranışı **art arda gelmez**.
3. Oyuncular ustalaştıkça (başarı oranı yüksekse) yönetmen "sahte ipucu oranını" artırır — **zorluk değil, belirsizlik**.
4. Yeni oyuncu tespit edilirse (ilk gece) dalga aralığı +%30.
5. Ekip 1 kişiye düşerse saldırı sıklığı **artmaz** (merhamet kuralı) ama kaynak tüketimi artar.

### 7.4 Doğrulama (sunucu tarafı interaction)
Her etkileşim **zaman + mesafe + durum** üçlüsü ile doğrulanır:
```
serve(customer):
  if distance(chef, customer) > 1.2m → reject('TOO_FAR')
  if !hasMeatStock → reject('NO_STOCK')
  if now - orderPlacedAt < 800ms → reject('TOO_FAST')       // makro engeli
  if customer.anomaly && !revealed → attack()               // tasarım gereği
  else → credit(revenue), emit(orderServed)
```

---

## 8. İçerik Pipeline (content/)

### 8.1 Veri akışı
```
design/data/*.json  →  tools/datavalidate  →  build artifact (content.pck)
        ↑                      ↓
   tasarımcı            hata: CI kırmızı, oyun açılmaz
```

### 8.2 Yükleme sözleşmesi
```ts
interface ContentRegistry {
  anomalies: Map<BehaviorId, AnomalyDef>;
  clues: Map<Channel, ClueRule[]>;
  shifts: Map<number, ShiftDef>;
  upgrades: Map<UpgradeId, UpgradeDef>;
  version: string;         // semver; sunucu-istemci uyumu için
}
```
- **Sunucu ve istemci aynı `content.version` taşımalı.** Fark varsa lobi reddedilir (denge farkı = haksız oyun).
- Şema: JSON Schema (draft-07) + `additionalProperties: false`.
- Eksik alan → **fail fast** (varsayılan değer yok, sessiz hata yasak).

### 8.3 Sıcak yeniden yükleme (sadece geliştirme)
`--dev-reload` bayrağı ile sunucu, `design/data` değişince içeriği yeniden yükler; gece ortasında değil, faz geçişinde.

---

## 9. Kalıcılık ve Hesaplar

```
accounts(id, device_hash, created_at, display_name)
progress(account_id, shift_number, money, upgrades_json, notebook_json, stats_json)
runs(id, room_id, shift, seed, outcome, duration, players_json, replay_path?)
notebook_entries(id, account_id, page_no, text, unlocked_at)
```
- v1: **SQLite** (tek sunucu, dosya). Yatay ölçek gerekirse Postgres.
- Yazma modeli: gece sonunda tek transaction (idempotent `runs.id` ile retry güvenli).
- PII minimum: sadece görünen ad + cihaz hash. Konum, IP saklanmaz (log rotasyonu 7 gün).
- Yedekleme: günlük `VACUUM INTO` + S3 (opsiyonel).

---

## 10. Güvenlik ve Adalet (Anti-Cheat)

| Tehdit | Savunma |
|---|---|
| Duvar hilesi (anomali konumu okuma) | Snapshot görünürlük filtresi sunucuda (§6.3) |
| Anomali ipucunu okuma | İpuçları gönderilmez; **görsel/ses olarak** oynatılır. "Kimlik" alanı istemciye hiç gitmez. |
| Makro / otomatik servis | Girdi zaman damgası + insan tepki süresi alt sınırı (§7.4) |
| Snapshot hızlandırma | Tick doğrulama, `now` sunucudan |
| İçerik enjeksiyonu | `content.version` + imza (HMAC) |
| Replay hilesi / yeniden gönderme | Monoton olay id + nonce |
| Ses taklidi hilesi (gerçek ses kaydırma) | **Bu bir hile değil, mekanik.** Ses bozulması istemcide uygulanır; oyuncu osiloskopla ayırt eder. |

**Adalet ilkesinin teknik karşılığı:** Hiçbir istemci, sunucunun "gerçek" durumunu bilemez. Bu hem anti-cheat hem de tasarım hedefidir ("kanıtlayamıyorum").

---

## 11. Test Stratejisi

| Seviye | Araç | Ne test edilir | CI |
|---|---|---|---|
| Şema | `tools/datavalidate` | Tüm JSON'lar şemaya uyuyor mu, adalet matrisi geçerli mi | ✅ her PR |
| Unit | gdunit4 | Kaynak sistemi, ritim çözümleyici, adalet doğrulayıcı | ✅ her PR |
| Determinizm | gdunit4 + snapshot hash | Aynı seed, 300 tick → aynı hash | ✅ her PR |
| Ağ | headless 2 sunucu | 4 sanal istemci, 5 dk, paket kaybı %5 | ✅ gece |
| Simülasyon (bot) | `tools/sim_bot` | 10.000 gece otomatik: kazanma oranı, ölüm nedeni dağılımı | ✅ haftalık |
| Playtest | 4 kişilik grup | "Haksızdı" hissi, anlaşılırlık | her 2 hafta |

**Bot tabanlı denge raporu** (`tools/balance_report.ts`):
```
gece, ortalama_kazanc, ölüm_oranı, en_sık_ölüm_nedeni, anomali_tespit_oranı, ortalama_gece_süresi
```

---

## 12. CI/CD ve Operasyon

```yaml
# .github/workflows/ci.yml (özet)
on: [pull_request]
jobs:
  validate:
    steps:
      - validate JSON schemas + fairness matrix
      - run gdunit4 (unit + determinism)
      - export headless server (linux)
      - build docker image
  nightly:
    steps:
      - netcode soak test (packet loss/latency)
      - 1.000 gece bot simülasyonu + regression diff
```

**Dağıtım:**
- Dedicated server: Docker, tek bölge ile başla (EU/Frankfurt), TR oyuncular için **Istanbul bölgesi** ekle (RTT hedefi).
- Sürümleme: `game 1.2.3` + `content 1.2.0` ayrı; içerik güncellemesi istemci güncellemesi gerektirmesin (mümkünse).
- Rollback: mavi/yeşil sunucu havuzu; uyumsuz istemci sürümü uyarı verir ama oynamaya devam edebilir (yalnızca özel lobide).

---

## 13. Performans Bütçeleri (hedef donanım: GTX 1050 / i5-8. nesil, 8 GB)

| Alan | Bütçe |
|---|---|
| CPU kare süresi (istemci) | < 8 ms |
| Draw call | < 120 |
| Doku belleği | < 180 MB |
| Ses kanalları | 24 eşzamanlı, 6 reverb |
| Sunucu CPU (lobi) | < %25 tek çekirdek |
| Yükleme (dükkan sahnesi) | < 3 sn |

---

## 14. Teknik Riskler

| Risk | Olasılık | Etki | Azaltma |
|---|---|---|---|
| Godot headless sunucuda fizik tutarsızlığı | Orta | Yüksek | Simülasyonu 2D özel AABB ile yaz, Godot physics'e bağımlı olma |
| Snapshot filtresinin sızıntısı | Düşük | Çok yüksek | Görünürlük birim testi + otomatik sızıntı taraması (snapshot'ta "hidden" bayrağı olan entity olmamalı) |
| Ses gecikmesi (VoIP + oyun sesi) | Orta | Orta | Telsiz efekti ile gizle; VoIP'i ayrı süreç |
| İçerik sürüm uyuşmazlığı | Orta | Orta | Lobi reddi + net hata mesajı |
| Determinizm kaybı (float/iteration) | Orta | Yüksek | Integer ms, sıralı iterasyon, CI hash testi |
| Tek bölge ile TR oyuncu gecikmesi | Yüksek | Orta | Istanbul bölgesi + RTT göstergesi |

---

## 15. Karar Kayıtları (ADR şablonu)

```md
### ADR-001 · Sunucu-otoriter dedicated server
Durum: Kabul
Bağlam: 4 kişilik co-op, hile riski yüksek, host-migrasyon karmaşık.
Karar: Godot headless dedicated server, 30 Hz, UDP/ENet.
Sonuçlar: (+) hile direnci, (+) basit ekip zihni. (−) sunucu maliyeti, (−) offline mod yok (v1).
Alternatifler: P2P host, Unity Netcode, Steam Datagram Relay.
```

---

## 16. Geliştirme Yol Haritası (teknik)

| Aşama | Süre | Çıktı | Çıkış kriteri |
|---|---|---|---|
| **T0 · Prototip** | 3 hafta | Yerel 1 oyuncu aşçı + 1 anomali | "Sipariş ver, doğrula, servis et" döngüsü çalışıyor |
| **T1 · Netcode dikey dilim** | 4 hafta | 2 oyuncu (aşçı+güvenlik), 1 gece, 2 anomali | 5 dk kesintisiz, RTT < 140 ms |
| **T2 · Roller tamam** | 5 hafta | 3 rol, 6 anomali, yönetmen, Gece Defteri | Bot simülasyonu 1.000 gece, hata < %1 |
| **T3 · Meta & ekonomi** | 4 hafta | 5 gece, yükseltmeler, kalıcılık | Playtest'te 3. geceye ulaşma > %45 |
| **T4 · Cila** | 5 hafta | Sanat, ses, post-process, erişilebilirlik | KPI'lar §14'te (GDD) karşılanıyor |
| **T5 · Yayın** | 3 hafta | Steam sayfası, demo, sunucu ölçek testi | 200 eşzamanlı lobi yük testi |

---

## 17. Açık Sorular (TBD — ekip doldurmalı)

- [ ] Sesli sohbet: oyun içi mi, Steam Voice mı, harici (Discord) mi? *(öneri: harici, v1)*
- [ ] Offline/bot modu v1'de olacak mı? *(öneri: hayır — co-op tasarımın kalbi)*
- [ ] İstemci tarafı halüsinasyon, hile ile kapatılabilir mi? *(öneri: evet, ama oyuncu kendini cezalandırır — korku kaybı)*
- [ ] Replay paylaşımı (klip) v1'de mi? *(öneri: hayır)*
- [ ] Konsol sertifikasyonu için hangi özellikler kesilmeli?
- [ ] Sunucu maliyeti modeli: oyuncu sayısı × lobi / saat TBD
