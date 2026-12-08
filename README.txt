# Disaster Preparedness App — Presentation Website

This is a browser-based presentation companion created from the case study PPT. It includes 11 slides, with a final Live Demo slide that opens the bundled SafeHaven web app.

## Files
- `index.html` — all 10 presentation sections and demo interface
- `styles.css` — responsive design and visual styling
- `script.js` — slide navigation and interactive SOS location demonstration
- `../SafeHaven_Disaster_Preparedness/` — the web app opened by the final Live Demo slide (included in the updated presentation ZIP)

## Run it
**Option 1: Open normally**
1. Extract the ZIP file.
2. Open the `disaster_preparedness_presentation` folder.
3. Double-click `index.html` to open it in Chrome or Edge.

**Option 2: Run in VS Code**
1. Open this folder in VS Code.
2. Install the **Live Server** extension (if you do not already have it).
3. Right-click `index.html` and choose **Open with Live Server**.

## Presentation controls
- Use the **Previous / Next** buttons.
- Use keyboard **Left / Right arrow** keys.
- Click **All slides** to jump to a section.
- On the final **Live Demo** slide, click **Open Live Demo** to launch the SafeHaven app in a new tab.
- The speaker cue at the bottom of each slide gives a short explanation prompt.

## Live app demonstration
- The updated presentation ZIP includes the complete SafeHaven app in a sibling folder named `SafeHaven_Disaster_Preparedness`.
- Keep the extracted folder structure unchanged so the final slide link works.
- Open the presentation `index.html`, navigate to the last slide and click **Open Live Demo**.

## Interactive SOS demonstration
- Open slide 6 and click **Activate SOS**.
- Allow browser location permission to see your latitude/longitude and a Google Maps link.
- The Copy button copies an example emergency message containing the generated map link.

Geolocation usually requires a secure context: HTTPS or localhost. It may not work when opening the page directly as a `file://` URL in every browser. Use VS Code Live Server if needed.

## Important scope and safety notes
- This is a presentation/demo website, not a real emergency service.
- The alert cards are illustrative sample content, not live NDMA/IMD alerts.
- No rescue team or emergency contact is automatically notified. The SOS demo only obtains location and lets the user copy a message.
- The PPT describes nearby shelters/hospitals as a proposed directory, but it does not provide verified facility records. This presentation does not invent real nearby facility names.
- Do not rely on this demo during an actual emergency. Use official emergency services and verified local alerts.
- Contacts, checklist and backend integrations described in the PPT are architectural concepts; this presentation focuses on the 10-slide case study and the SOS workflow demonstration.
