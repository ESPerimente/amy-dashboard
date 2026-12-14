<p align="center">
  <img src="images/banner.png" alt="A.M.Y. – Das ultimative Dashboard für Home Assistant" width="100%">
</p>

<p align="center">
  <a href="https://github.com/ESPerimente/amy-dashboard/releases"><img src="https://img.shields.io/github/v/release/ESPerimente/amy-dashboard?color=34E7FF&label=Version&style=for-the-badge" alt="Version"></a>
  <a href="https://hacs.xyz"><img src="https://img.shields.io/badge/HACS-Custom-9B7BFF?style=for-the-badge" alt="HACS Custom"></a>
  <img src="https://img.shields.io/badge/Home%20Assistant-2024.1%2B-41BDF5?style=for-the-badge&logo=home-assistant&logoColor=white" alt="Home Assistant">
  <img src="https://img.shields.io/badge/Lizenz-Nutzung%20ohne%20Ver%C3%A4nderung-555?style=for-the-badge" alt="Lizenz">
</p>

<p align="center"><b>Always Minding Your Home.</b><br>
Ein Vollbild-Dashboard für Home Assistant, bei dem dein Zuhause als lebendiges 3D-Gehirn erscheint.<br>
Du sprichst per Text oder Stimme mit ihm. Kameras, Netzwerk, Energie, Server, Klima und Kalender stecken in einer einzigen Karte.</p>

<p align="center"><a href="#-installation">Installation</a> · <a href="#-funktionen">Funktionen</a> · <a href="#%EF%B8%8F-konfiguration">Konfiguration</a> · <a href="#-faq">FAQ</a> · <a href="#-english">English</a></p>

---

<p align="center"><img src="images/demo.gif" alt="A.M.Y. Demo" width="320"></p>

## ✨ Funktionen

| | |
|---|---|
| 🧠 **3D-Gehirn** | Jedes Gerät ist ein Neuron. Schaltet etwas im Haus, feuert es live – mit Lichtstrahl und Namensschild. Du kannst das Gehirn drehen, danach richtet es sich von selbst wieder aus. Sechs Designs zur Wahl: Gehirn, Kugel, Holo-Kern, Holo Glut, Holo Eis und Holo Nova. |
| ▶️ **Was gerade läuft** | Eine Leiste auf der Startseite zeigt laufende Geräte im Wechsel: Kodi mit Cover und Restzeit, Waschmaschine (z. B. WashData), Airfryer, Konvektor mit Timer, Spülmaschine. Nur sichtbar, wenn wirklich etwas läuft; per Wischen durchblättern. |
| 💭 **Gedankenspur** | Eine Zeile in der Statusleiste zeigt, was A.M.Y. gerade denkt und schaltet. |
| 🗣️ **Assist** | Fragen per Text oder Stimme über **deine** Assist-Pipeline. Agent und Stimme sind genau so, wie du sie in Home Assistant eingestellt hast. Die Antwort klingt direkt auf dem Gerät, von dem du sprichst. |
| 💬 **Chat** | Gesamter Verlauf mit Formatierung, auf allen Geräten gleich. Häufige Fragen werden zu Schnellknöpfen, Fragen nach Temperatur, Feuchte oder Strom bekommen ein 24-Stunden-Diagramm. |
| 🧩 **Neural Core** | Ein Tipp zeigt alle Gerätetypen, gerade aktive Geräte und alles, was nicht erreichbar ist. |
| 💡 **Licht** | Alle Lampen mit Dimmer, alle Szenen, alles aus mit einem Tipp. |
| 🌡️ **Klima** | Thermostate mit +/− und Modi. Temperatur und Luftfeuchte pro Raum, mit Warnung bei Schimmelgefahr. |
| 📅 **Kalender & Müll** | Termine aller Kalender, Wochenübersicht, Termine direkt anlegen. Jede Mülltonne mit Countdown und einer Erinnerung am Vorabend. |
| 📹 **Kameras** | Live-Bild, Vorschaubilder, Alarmanlage, Haustür-Status und eine Ereignis-Zeitleiste des Tages (Bewegung, Tür, Anwesenheit) mit Sprung zur passenden Kamera. |
| 📡 **Netzwerk** | Funkradar mit allen Zigbee- und WLAN-Geräten, animierte Zigbee-Netzkarte (ZHA) und WLAN-Karte. |
| 🔵 **Bluetooth-Radar** | Anwesenheit über **Bermuda** oder **iBeacon**: Raum, Abstand, Signalstärke (dBm) und wer gerade zuhause ist. |
| ⚡ **Energie** | Verbrauch live, Hochrechnung pro Tag, Kosten und Batteriegeräte. |
| 🖥️ **Server** | CPU, RAM, Speicher, Temperatur, Verlauf, NAS, Backups, Add-ons, Zigbee-Koordinator und eine Update-Zentrale zum Installieren per Knopf (auf Wunsch mit Backup). |
| 📱 **Tablet-Ansicht** | Drehst du das Handy, wechselt A.M.Y. automatisch ins Querformat-Layout. |
| 🎛️ **Visueller Editor** | Alles lässt sich anpassen, ganz ohne YAML. |
| 🔒 **Lokal** | Keine Cloud, kein Tracking, keine externen Abhängigkeiten. |

## 📸 Screenshots

<p align="center"><img src="images/overview.png" alt="Übersicht" width="100%"></p>

<table>
<tr>
<td align="center"><img src="images/screen-gehirn.png" width="180"><br><sub>Gehirn &amp; Assist</sub></td>
<td align="center"><img src="images/screen-neural-core.png" width="180"><br><sub>Neural Core</sub></td>
<td align="center"><img src="images/screen-licht.png" width="180"><br><sub>Licht</sub></td>
<td align="center"><img src="images/screen-klima.png" width="180"><br><sub>Klima</sub></td>
</tr>
<tr>
<td align="center"><img src="images/screen-kalender.png" width="180"><br><sub>Kalender &amp; Müll</sub></td>
<td align="center"><img src="images/screen-chat.png" width="180"><br><sub>Chat</sub></td>
<td align="center"><img src="images/screen-kameras.png" width="180"><br><sub>Kameras</sub></td>
<td align="center"><img src="images/screen-netzwerk.png" width="180"><br><sub>Netzwerk</sub></td>
</tr>
<tr>
<td align="center"><img src="images/screen-energie.png" width="180"><br><sub>Energie</sub></td>
<td align="center"><img src="images/screen-server.png" width="180"><br><sub>Server</sub></td>
<td align="center"><img src="images/screen-bluetooth.png" width="180"><br><sub>Bluetooth-Radar</sub></td>
<td align="center" colspan="2"><img src="images/tablet-gehirn.png" width="380"><br><sub>Tablet-Ansicht</sub></td>
</tr>
</table>

### 🎨 Designs für das Gehirn

Sechs Designs, umschaltbar direkt in der Karte: **Neural Core** antippen und oben unter **Form** wählen.

<p align="center"><img src="images/designs.png" alt="Designs" width="100%"></p>

<table>
<tr>
<td align="center"><img src="images/screen-kugel.png" width="180"><br><sub>Kugel</sub></td>
<td align="center"><img src="images/screen-holo-kern.png" width="180"><br><sub>Holo-Kern</sub></td>
<td align="center"><img src="images/screen-holo-glut.png" width="180"><br><sub>Holo Glut</sub></td>
<td align="center"><img src="images/screen-holo-eis.png" width="180"><br><sub>Holo Eis</sub></td>
</tr>
<tr>
<td align="center"><img src="images/screen-holo-nova.png" width="180"><br><sub>Holo Nova</sub></td>
<td align="center" colspan="3"><img src="images/tablet-holo-kern.png" width="560"><br><sub>Holo-Kern in der Tablet-Ansicht</sub></td>
</tr>
</table>

<sub>Alle Screenshots zeigen Demo-Daten.</sub>

## 📦 Installation

### Variante A: HACS (empfohlen)

1. Öffne **HACS** in Home Assistant und tippe oben rechts auf **⋮ → Benutzerdefinierte Repositories**.
2. Repository: `https://github.com/ESPerimente/amy-dashboard`. Typ: **Dashboard**. Dann **Hinzufügen**.
3. Suche nach **A.M.Y. Dashboard** und tippe auf **Herunterladen**.
4. Lade die Seite neu (am Handy: App neu starten).

HACS trägt die Ressource automatisch ein.

### Variante B: Manuell (ohne HACS)

1. Lade `amy-dashboard-card.js` aus dem [neuesten Release](https://github.com/ESPerimente/amy-dashboard/releases) herunter.
2. Lege die Datei nach `/config/www/amy/amy-dashboard-card.js`. Am Handy geht das mit dem **File editor**- oder **Samba**-Add-on.
3. **Einstellungen → Dashboards → ⋮ → Ressourcen → Ressource hinzufügen**
   - URL: `/local/amy/amy-dashboard-card.js`
   - Typ: **JavaScript-Modul**
4. Lade die Seite neu oder starte die App neu.

> 💡 **Update manuell:** Nach einem Update hängst du an die Ressourcen-URL `?v=3.9.2` an, also die neue Versionsnummer. Sonst zeigt der Browser noch die alte Version aus dem Zwischenspeicher. Ob die neue Version läuft, siehst du oben in der Karte.

### Dashboard anlegen

1. **Einstellungen → Dashboards → + Dashboard → Neu von Grund auf**, Name z. B. `A.M.Y.`
2. Dashboard öffnen → **✏️ Bearbeiten** → Ansicht bearbeiten → Ansichtstyp **Panel (1 Karte)**
3. Karte hinzufügen → **A.M.Y. Dashboard**. Oder im YAML-Modus:

```yaml
type: custom:amy-dashboard-card
fullscreen: true
tabs: [brain, chat, cameras, net, energy, server]
info: [calendar, lights, climate, timer, weather, power]
```

Ein vollständiges Beispiel findest du in [`examples/dashboard.yaml`](examples/dashboard.yaml).

### Assist verbinden

A.M.Y. nutzt deine **Assist-Pipeline** unter **Einstellungen → Sprachassistenten**. Welche Geräte A.M.Y. steuern und abfragen darf, legst du dort unter **Freigeben** fest. Eine bestimmte Pipeline wählst du im Editor unter *Sprache & Stimme*.

## ⚙️ Konfiguration

Alles lässt sich im **visuellen Editor** einstellen. Die wichtigsten Optionen für YAML:

| Option | Standard | Beschreibung |
|---|---|---|
| `title` / `subtitle` | `A.M.Y.` / `ALWAYS MINDING YOUR HOME` | Kopfzeile |
| `fullscreen` | `false` | Vollbild-Layout für die Panel-Ansicht |
| `layout` | `auto` | `auto` (Tablet-Ansicht beim Drehen bzw. ab 900 px), `tablet`, `phone` |
| `tabs` | `brain, chat, cameras, net, energy, server` | Bereiche in der unteren Leiste, in dieser Reihenfolge. Zusätzlich möglich: `climate`, `calendar`, `house`, `timer` |
| `default_tab` | erster Bereich | Startbereich |
| `info` | `brain, lights, battery, timer, weather, connection` | Infofelder auf der Startseite: `brain`, `lights`, `climate`, `calendar`, `timer`, `weather`, `power`, `battery`, `connection` |
| `info_entities` | – | Eigene Entitäten als zusätzliche Infofelder. Auch als Objekt mit `name`, `attribute`, `unit`, `text`, `tap_action` |
| `activities` | automatisch | Leiste „Was gerade läuft“: `washer`, `dishwasher`, `airfryer`, `convector` mit `power`, `remaining`, `status`, `switch`, `timer`, `threshold`; `false` schaltet ab |
| `activities_interval` | `6` | Sekunden pro Gerät in der Leiste |
| `cinema` | `true` | Kodi bzw. Mediaplayer mit Cover und Restzeit in der Leiste |
| `background` | `black` | `black` oder `gradient` |
| `trace_chip` | `true` | Gedankenspur als Zeile in der Statusleiste |
| `learn_quick` | `true` | Häufige Fragen als Schnellknöpfe (nur auf dem jeweiligen Gerät gespeichert) |
| `reply_charts` | `true` | 24-Stunden-Diagramm unter passenden Antworten |
| `pipeline_id` | bevorzugte | Assist-Pipeline |
| `speak_on` | `device` | Sprachausgabe: `device`, `speaker`, `both`, `off` |
| `speaker` | – | `media_player` für `speaker`/`both` |
| `clean_replies` | `true` | Antworten glätten: Emojis, Überschriften und Listen werden zu Fließtext |
| `style_hint` | `true` | Hängt an Fragen einen Stilhinweis (locker, kurz, ohne Emojis). `false` schaltet ihn ab, ein Text ersetzt den Standardhinweis. Befehle wie „Licht aus“ bleiben unverändert |
| `quick` | – | Schnellfragen im Chat |
| `chat_history` | `200` | Gespeicherte Nachrichten |
| `hide_header` | `false` | Für Kiosk-Mode ohne HA-Kopfzeile |

<details>
<summary><b>Bereichs-Optionen</b> (aufklappen)</summary>

```yaml
brain:
  max: 180              # max. Geräte-Neuronen
  min_neurons: 256      # Dichte des Gehirns
  domains: [light, switch, sensor, ...]
  exclude: [_signal, _rssi]      # Entitäten ausblenden (Teil der ID)
  trace_exclude: [kamera_buero]  # nicht in der Gedankenspur
  realign_delay: 1200   # Millisekunden bis zum Zurückdrehen
  zoom: 1               # Größe (0.5–1.6)
  shape: brain          # brain, core, holo, holo_glut, holo_eis, holo_nova
cameras:
  cameras: [camera.einfahrt, camera.garten]
  alarm: alarm_control_panel.alarmanlage
  door: { entity: binary_sensor.haustuer, name: Haustür }
  timeline: true        # Ereignis-Zeitleiste
  events:               # optional, sonst automatisch
    - entity: binary_sensor.bewegung_flur
      camera: camera.flur
net:
  zigbee: true
  wifi: true
  radar: true           # Funkradar
  ble: true             # Bluetooth-Radar (Bermuda / iBeacon)
  ble_exclude: []       # Geräte ausblenden (Teil des Namens)
  router_name: WLAN-Router
energy:
  entities: []          # leer = alle Leistungs-Sensoren automatisch
  total_entity: sensor.haus_leistung
  price: 0.35           # €/kWh
  batteries: true
  exclude: []
climate:
  thermostats: []       # leer = alle climate-Entitäten
  sensors: []           # leer = Temperatur/Feuchte automatisch
  outdoor: sensor.aussentemperatur
  exclude: []
calendar:
  calendars: []         # leer = alle Kalender
  waste: []             # leer = Müll-Kalender automatisch erkennen
  days: 14
server:
  interval: 15          # Sekunden
lights:
  entities: []
  scenes: []
  exclude: []
cards:                  # eigene HA-Karten unter einem Bereich
  - type: entities
    entities: [sun.sun]
```
</details>

### Müllabfuhr

Für die Tonnen-Anzeige brauchst du einen Kalender mit den Abfuhrterminen. Empfohlen ist die HACS-Integration **[Waste Collection Schedule](https://github.com/mampfes/hacs_waste_collection_schedule)**, die viele Städte und Entsorger kennt. A.M.Y. erkennt Müll-Kalender am Namen und die Tonnenart am Termintitel: Bio, Gelber Sack, Papier, Rest, Glas, Sonder.

### Bluetooth-Radar

Das Bluetooth-Radar nutzt die HACS-Integration **[Bermuda BLE Trilateration](https://github.com/agittins/bermuda)** oder die eingebaute **iBeacon**-Integration. Als Empfänger dienen z. B. ESP32 mit ESPHome als Bluetooth-Proxy. Fehlt die Signalstärke, aktiviere in Bermuda den passenden Sensor – der Abstand reicht aber schon.

### Was gerade läuft

Geräte werden am Namen erkannt (Wasch…, Spül…, Airfryer, Konvektor). Entscheidend ist die Leistung: Ein eingeschalteter Zwischenstecker mit 0 W gilt nicht als laufend. Restzeit und Programm kommen z. B. von **WashData**. Mit `activities:` legst du Entitäten fest, wenn die Erkennung nicht passt.

### Server-Daten

Für CPU, RAM und Temperatur brauchst du die Integration **System Monitor**. Daten zum Zigbee-Koordinator gibt es für SLZB-Geräte über die Integration **SMLIGHT**.

## ❓ FAQ

<details><summary><b>Die Karte zeigt noch die alte Version.</b></summary>
Nach einem Update musst du den Cache leeren: Browser neu laden bzw. die Companion-App neu starten. Bei manueller Installation hängst du `?v=VERSION` an die Ressourcen-URL. Prüfe außerdem, dass nur <b>eine</b> A.M.Y.-Ressource eingetragen ist.
</details>
<details><summary><b>A.M.Y. kennt meine Geräte nicht.</b></summary>
Gib die Geräte unter Einstellungen → Sprachassistenten → <b>Freigeben</b> für Assist frei.
</details>
<details><summary><b>Das Mikrofon geht in der Companion-App nicht.</b></summary>
Die Android-WebView unterstützt keine Spracherkennung im Browser. Nutze in dem Fall das Mikrofon der Tastatur, das funktioniert überall.
</details>
<details><summary><b>Die Tablet-Ansicht kommt beim Drehen nicht.</b></summary>
Schalte „Automatisch drehen“ am Gerät ein und prüfe in der Companion-App unter Einstellungen, ob dort eine feste Ausrichtung eingestellt ist.
</details>
<details><summary><b>Wie bekomme ich echtes Vollbild ohne HA-Kopfzeile?</b></summary>
Mit <a href="https://github.com/NemesisRE/kiosk-mode">Kiosk Mode</a> (HACS) und <code>hide_header: true</code> in der Karte.
</details>

## 🗺️ Roadmap

- [x] 3D-Gehirn, Assist, Chat, Kameras, Netzwerk, Energie, Server
- [x] Klima, Kalender & Müllabfuhr, Tablet-Ansicht
- [x] Was gerade läuft, Funkradar, Bluetooth-Radar, Ereignis-Zeitleiste, Update-Zentrale
- [ ] Englische Oberfläche

## ☕ Unterstützen

A.M.Y. ist kostenlos. Wenn dir die Karte gefällt, freue ich mich über einen Kaffee: [buymeacoffee.com/esperimente](https://buymeacoffee.com/esperimente). Das hilft mir, weiterzubauen.

## 📄 Lizenz

© 2026 **ESPerimente**. Du darfst A.M.Y. kostenlos **nutzen**. **Verändern, Weiterverbreiten und Verkaufen** sind nicht erlaubt. Die Einzelheiten stehen in der [LICENSE](LICENSE).

A.M.Y. ist ein unabhängiges Projekt und steht in keiner Verbindung zu Home Assistant oder Nabu Casa.

## ❤️ Unterstützen

Gefällt dir A.M.Y.? Dann ⭐ das Repository und folge **ESPerimente** auf YouTube und TikTok für Updates.
Fehler und Ideen bitte als [Issue](https://github.com/ESPerimente/amy-dashboard/issues) melden.

---

## 🇬🇧 English

**A.M.Y. – Always Minding Your Home** is a fullscreen dashboard card for Home Assistant. Your home appears as a live 3D brain (or one of five alternative designs: sphere and four holographic cores): every device is a neuron that fires when it changes. Talk to it by text or voice through your own Assist pipeline. It also covers a "now running" strip (Kodi, washing machine, air fryer, heater), chat history with learned quick buttons and mini charts, cameras with alarm panel and an event timeline, a radio radar for Zigbee/WiFi, a Bluetooth presence radar (Bermuda / iBeacon), an animated Zigbee/WiFi network map, live energy, server stats, climate with thermostats, calendar with waste collection countdown, and an automatic tablet layout when you rotate your phone. Everything is configurable in the visual editor, fully local, with no dependencies.

**Install:** add `https://github.com/ESPerimente/amy-dashboard` as a custom HACS repository (type *Dashboard*), or copy `amy-dashboard-card.js` to `/config/www/amy/` and add `/local/amy/amy-dashboard-card.js` as a *JavaScript module* resource. Then create a dashboard with a *Panel* view and add the card `custom:amy-dashboard-card` with `fullscreen: true`.

The interface is currently in German. **License:** free to use, no modification or redistribution. See [LICENSE](LICENSE). If you like it, you can [buy me a coffee](https://buymeacoffee.com/esperimente).
