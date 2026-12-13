# Tank Utility

Tank Utility integration for Gladys Assistant: the level of your propane tanks, read from the Tank Utility cloud.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Tank Utility** and click **Install**.
3. Wait for the container to start: the integration appears in the list.

## Configuration

Open the **Configuration** tab and enter the username (email) and password of your Tank Utility account. Optionally set the low level threshold (default 20 %) and the refresh interval (default one hour; the sensors report a few times a day). Save, then use **Test the connection**: the integration says how many tanks it found.

## Usage

Open the **Discovery** tab and add your tanks: each one has a **Level** (%) and a **Temperature** (the cloud reports °F, Gladys converts it). The history is kept for charts. This integration needs the Internet: it uses the Tank Utility cloud only.

## Scenes and dashboards

- **Trigger "Tank level low"**: fires once when a tank drops below the threshold (not at every refresh, and not at the first read after a restart). Variables: level, tank name. Filter on one tank if you want.
- **Action "Refresh the tank levels"**: reads the cloud now. Outputs: number of tanks, lowest level (-1 if unknown).
- **Widget "Propane tanks"**: a live gauge per tank (red below the threshold) and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-tank-utility/issues).
