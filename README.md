# Magnetic North — phone-installable PWA

## What it does
- Requests foreground GPS location in the browser.
- Looks up local declination from the WMM2025 model using the public RandomAPI.dev service.
- Displays phone heading when the browser exposes a device-orientation sensor.
- Converts magnetic and true bearings.
- Caches the app shell for repeat visits.

## Install on Android (no computer required)
1. Upload the contents of this folder to a static HTTPS host. The easiest route is GitHub Pages:
   - Create/sign in to a GitHub account in Chrome.
   - Create a new public repository, e.g. `magnetic-north`.
   - Upload all files and folders from this project (not the ZIP itself).
   - In repository Settings → Pages, publish from the `main` branch, root folder.
2. Open the published HTTPS address in Chrome on your Android phone.
3. Allow location permission. If prompted, allow motion/orientation access.
4. Open Chrome ⋮ menu → **Add to Home screen** or **Install app**.
5. Launch Magnetic North from your home screen.

## Important requirements and limitations
- A PWA must be served from HTTPS (or localhost) for GPS, service workers and installation. Opening `index.html` directly from a file manager is not enough.
- The app shell works offline after its first successful load, but the WMM2025 declination lookup requires internet.
- Declination uses the third-party `randomapi.dev` WMM2025 endpoint, not a bundled offline coefficient model. Its availability and terms are controlled by that service.
- Browser compass access varies. Some Android browsers/devices do not expose absolute orientation; heading can be unavailable or need calibration.
- This is a ready-to-host web app project, not a published URL. It has not been installed on your device.
