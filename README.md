# Bayit 9

A room-based Liquid Glass dashboard for Home Assistant, with a compact home screen, device shortcuts and room controls. Start with your Home Assistant areas and customize which rooms and devices appear.

[הוראות בעברית](docs/install.he.md) · [Heating profiles](docs/heating.md)

![Example Bayit 9 dashboard](https://raw.githubusercontent.com/yahavzarfati/bayit-9/main/docs/screenshots/dashboard.png)

[Room controls in the example home](docs/screenshots/room.png)

<!-- ha-marketplace:exclude-start -->
## Install Bayit 9

Use an administrator account on Home Assistant 2026.5 or newer. The button opens the built-in Marketplace on 2026.11 or newer, or HACS on 2026.5–2026.10. On those older versions, [set up HACS](https://www.hacs.xyz/docs/use/download/download/) first if it is missing.

[![Open Bayit 9 in Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=yahavzarfati&repository=bayit-9&category=plugin)

- **Marketplace**. Go to **Settings → Marketplace → Add from link** and enter `yahavzarfati/bayit-9`. If prompted, connect GitHub and choose **Dashboard**. Open Bayit 9 and select **Install**. [Marketplace instructions](https://www.home-assistant.io/integrations/marketplace/#custom-repositories)
- **HACS**. Open **HACS → ⋮ → Custom repositories**, enter `https://github.com/yahavzarfati/bayit-9`, and choose **Dashboard**. Open Bayit 9 and select **Download**. To see preview releases, enable **Show beta versions**. [HACS instructions](https://www.hacs.xyz/docs/faq/custom_repositories/)
<!-- ha-marketplace:exclude-end -->

## Create your dashboard

1. Reload Home Assistant in your browser or pull down to refresh in the Companion app. If Home Assistant shows a repair requesting a restart after installing its first dashboard resource, follow that repair.
2. Go to **Settings → Dashboards → Add dashboard → Community dashboards**. Choose **Bayit 9**, then give it a name. The new dashboard can be added to your sidebar. [Open dashboard settings](https://my.home-assistant.io/redirect/lovelace_dashboards/)

## Set up your rooms

Bayit 9 starts from your Home Assistant areas and devices. Open **Review discovered rooms → Arrange rooms and devices**. In each room, use **Room display and shortcuts** to choose the devices shown inside the room. On Home, use **Shortcuts** on a room card to choose up to six controls. When all slots are filled, choose the device and the slot to replace.

Devices without a Home Assistant area appear together by default. In the review, **Assign to a dashboard room** places selected devices in a room on this dashboard. **Find a device to assign** opens the device's Home Assistant settings so you can change its area for all dashboards.

Changes preview immediately. Select **Done** to save them. If the same tab reloads before saving, select **Continue editing dashboard** on Home to restore the draft. To make later changes, open **Screens** and use the **Edit dashboard** pencil. Bayit 9 follows your Home Assistant language, with English and Hebrew translations.

## Update or troubleshoot the installation

Update Bayit 9 in Marketplace or HACS, then reload your open Home Assistant pages or pull down in the Companion app. Your existing dashboard uses the updated module after it reloads. If the app still shows the previous version, close any open Home Assistant tabs or app windows and try again. [Home Assistant refresh and cache instructions](https://www.home-assistant.io/faq/browser/)

If Bayit 9 is missing from **Community dashboards**, confirm the repository shows **Installed**. In the menu at **Settings → Dashboards**, open **Resources** and check that Bayit 9 has one JavaScript module entry. If you previously installed a manual copy of Bayit 9, remove its older resource entry before refreshing. If you manage resources in YAML, follow the [manual configuration](#manual-configuration).

## Controls and preferences

- Lights, switches, covers, fans, climate and locks use the entities and permissions you already have in Home Assistant.
- A small arrow marks shortcuts that open a panel when tapped. Open **Screens → Shortcut actions** to see what tapping and holding do for each shortcut. With a keyboard, use **Shift+Enter** for the hold action.
- Open **Screens** from the toolbar to find the agenda, extra screens and **Find rooms and devices**. Use **Back to search** from a result to resume at the same place. Use the star to save favorites for this browser and user. Device favorites also appear in their matching room.
- From **Manage rooms**, open **Room layouts** to bind a built-in layout or reuse another room's groups with the current room's devices. The dashboard saves changes when you choose **Save dashboard**.
- Automatic rooms can offer confirmed group commands for lights or covers. Choose the room's group control setting to show or hide them.
- Room panels group lights, covers and climate controls. A light tile acts immediately, and holding it opens adjustable controls such as brightness when the device supports them.
- The optional home overview brings selected locks, people, calendars and sensors together on the toolbar.
- Other entities can open their native Home Assistant controls from the room.
- Timed climate and heating controls can read the countdown and daily use from an existing Simple Timer integration or use mapped Home Assistant timers and scripts for heating.
- Administrators can use the pencil inside a toolbar popup to edit its label, icon and contents. **Screens → Edit toolbar and screens** opens the toolbar layout and popup links. These changes use the dashboard draft and take effect after saving.
- The appearance panel has built-in and shared wallpaper choices. Add pictures already served by Home Assistant under **Customize home → Shared appearance settings → Shared photos**. An administrator can save a shared or built-in wallpaper as the household default. Photos added through **My photo** stay in the current browser.
- An optional full-screen dashboard hides the Home Assistant chrome on that view. The **Home Assistant menu** button in Bayit 9 Settings brings it back.

Home Assistant manages room assignment and access to devices. Bayit 9 runs in the frontend and uses the same connection as other dashboards.

## Manual configuration

For YAML-managed Lovelace resources, add the resource URL shown by Marketplace or HACS to your Lovelace resources as type `module`. Run **Reload dashboard resources**, then reload the frontend. [YAML resource instructions](https://www.home-assistant.io/dashboards/dashboards/#adding-yaml-dashboards) To configure the strategy yourself, use the following on a dedicated dashboard. For editing rooms through Bayit 9, create a UI-managed dashboard with the community picker.

    strategy:
      type: custom:bayit-9

See [configuration options](docs/configuration.md) for examples.

## Development

See the [Dwains Dashboard Next comparison](docs/dwains-adaptation.md) for the design decisions and verification scope.

Use Node.js 22 or later.

    npm ci
    npm test
    npm run build
    npm run check:dist

The build produces `dist/bayit-9.js`. Include this module and its fingerprinted wallpapers under `dist/` in the tagged commit. Before tagging, run `npm run check:dist -- --release-tag=vX.Y.Z` with the intended tag. This verifies the distribution against the build and checks the package and lockfile versions.

Upload the same `dist/bayit-9.js` as a release asset. The [Marketplace release check](docs/marketplace-acceptance.md) and [HACS release check](docs/hacs-acceptance.md) verify the uploaded module, tagged bundle, and installed files.

Run `npm run test:browser` after building to run all dashboard and standalone browser suites. For a focused edit, select one or more dashboard scenarios by name in Chromium and WebKit.

    npm run test:browser -- --scenario "Room cover columns" --scenario "Immediate room light reversal"

Scenario names match case-insensitively and accept a partial name. A name that matches nothing fails the run. Run standalone checks by filename, for example `node test/weather-forecast-browser.mjs`. Before a release, run the complete package checks against the same built candidate.

## License

Bayit 9 is available for installation and use with Home Assistant. See [License](LICENSE.md).
