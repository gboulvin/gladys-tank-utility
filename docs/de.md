# Tank Utility

Tank-Utility-Integration für Gladys Assistant: der Füllstand Ihrer Propantanks, gelesen aus der Tank-Utility-Cloud.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Tank Utility** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container startet: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und geben Sie Benutzername (E-Mail) und Passwort Ihres Tank-Utility-Kontos ein. Optional stellen Sie die Schwelle für niedrigen Füllstand (Standard 20 %) und das Aktualisierungsintervall ein (Standard eine Stunde; die Sensoren melden einige Male pro Tag). Speichern Sie und nutzen Sie **Verbindung testen**: Die Integration nennt die Zahl der gefundenen Tanks.

## Verwendung

Öffnen Sie den Tab **Erkennung** und fügen Sie Ihre Tanks hinzu: Jeder hat einen **Füllstand** (%) und eine **Temperatur** (die Cloud liefert °F, Gladys rechnet um). Der Verlauf wird für Diagramme gespeichert. Die Integration braucht das Internet: Sie nutzt nur die Tank-Utility-Cloud.

## Szenen und Dashboards

- **Auslöser „Tankfüllstand niedrig“**: wird einmal ausgelöst, wenn ein Tank unter die Schwelle fällt (nicht bei jeder Aktualisierung und nicht beim ersten Lesen nach einem Neustart). Variablen: Füllstand, Tankname. Filterbar nach Tank.
- **Aktion „Tankfüllstände aktualisieren“**: liest die Cloud sofort. Ausgaben: Anzahl der Tanks, niedrigster Füllstand (-1 wenn unbekannt).
- **Widget „Propantanks“**: eine Live-Anzeige pro Tank (rot unter der Schwelle) und ein Aktualisierungsknopf.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-tank-utility/issues).
