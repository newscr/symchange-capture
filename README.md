# SymChange bird capture

The field sheet for bird capture and blood sampling (field protocol 2027) as a web page.
It runs in the browser of a phone, tablet or laptop, also without a connection, stores every
record on the device and uploads the records to a GitHub repository when the device is online.

## Files

| File | Purpose |
|---|---|
| `index.html` | The page: form, storage on the device, upload |
| `sw.js` | Keeps a copy of the page on the device so that it starts without a connection |
| `manifest.webmanifest`, `icon-*.png` | Name and icon for the Home Screen |
| `lists.json` | The drop-down lists: countries on top, places per country, species, weather |
| `.nojekyll` | Tells GitHub Pages to publish the files unchanged |

All files must stay together in one folder and be served over https.

## Putting it online with GitHub Pages

1. Create a public repository and upload these files.
2. Settings, Pages, under "Build and deployment": Source "Deploy from a branch", branch `main`, folder `/(root)`, Save.
3. After a minute or two the page is at `https://<owner>.github.io/<repository>/`.

The page holds no data and no password. Records go to a separate, private repository that
each device is told about in Setup. The document "Setup_GitHub_once" describes every step.

## Changing the lists

Edit `lists.json` and commit. Every device fetches the new lists at its next start with a
connection, or at once with Setup, "Reload lists".

- `favourite_countries`: two-letter codes of the countries shown first.
- `places`: per country code the suggestions for Province, City/Town, Location and Plot.
- `observers`, `species`, `habitats`, `weather`, `sex`, `age`: suggestions for these fields.

Every list field also accepts free text, and each device remembers what was typed into it.

## Updating the page

Replace the files in the repository. A device shows the new version at its second start
after the change (the first start loads it in the background). Records and settings stay.

## Values the page reads from the device

| Field | Read from | Notes |
|---|---|---|
| Date, Time | Clock of the device | Set when the entry starts; can be overwritten |
| East, North | Position of the device | Decimal degrees (WGS84), five decimals; the reported accuracy goes into `gps_accuracy_m` |
| Elevation | Height that comes with the position | See below; source and accuracy go into `elevation_source` and `elevation_accuracy_m` |
| Temperature | Nothing: it is typed | Browsers give a web page no access to a thermometer, and phones do not measure air temperature |

**Elevation.** The form holds the elevation above sea level. iPhone, iPad and Mac report that
height. Android reports the height above the WGS84 ellipsoid, as the web standard says; sea
level lies up to about 100 m above or below that surface (in Bhutan about 33 m below, in the
Rila mountains about 44 m above, in Bogotá about 21 m above). For such devices the page
subtracts the geoid height. Laptops mostly report no height; the field then stays empty.

The geoid heights are those of the model EGM96 on a half-degree grid in whole metres,
interpolated between the grid points. Compared with the full 15-minute grid of the model the
values differ by 0.2 m on average and by more than 2 m on about 0.01 % of the Earth's surface
(4 m at most). The height from a phone is far less exact than that: always check the
suggested elevation.

WebKit, the engine behind the browsers on iPhone, plans to report the height above the
ellipsoid as well (WebKit bug 329409, no date given). A page cannot see which of the two a
device reports. If iPhones start to suggest elevations that are off by the geoid height, set
Setup, "Elevation from this device" to "Minus geoid" on these devices. Setup also shows the
last reading with both results, for a check at a place of known elevation.

**Position on iPhone.** In a browser tab the browser asks for the position. For an icon on the
Home Screen there are reports since iOS 26 that iOS refuses the position, while the same page gets
it in the browser tab. In an icon the page therefore makes its first request only after a tap on
"Use device position", and reads the position by itself once one has arrived; whether that helps
on a given iPhone is not known. It is not settled which setting counts for an icon. The reports name:
Settings, Privacy & Security, Location Services, "Safari Websites" (or an entry named like the
icon) set to "While Using the App" with Precise Location; and Settings, Apps, Safari, Location set
to "Ask" or "Allow". The page names these settings when the position is refused, and Setup,
"Device check" then shows when the refusal came, how fast, and whether a tap or the page had asked.
The page cannot get around a refusal. The coordinates can always be typed, and the page can be
used in the browser tab instead, under a device name of its own.

## If Setup comes back after the browser was closed

The page keeps setup and records in the storage the browser gives it. A real restart of the
browser keeps them (this is part of the tests). They are gone when the browser deletes the data of
websites on closing: in a private window, and with settings such as "Delete cookies and site data
when Firefox is closed". Records that were not uploaded are deleted with the rest, and so is the
copy of the page for work without a connection: the next start needs a connection.

Two remedies:

- Let the browser keep the data of this page. In Firefox: Settings, Privacy & Security, Cookies and
  Site Data, Manage Exceptions, enter the address of the page with `https://`, Allow.
- Setup, "Link for this device": the address of the page with the complete setup of the device
  (repository, token, observer, device name) in the part after the `#`, which is never sent to a
  server. Kept as a bookmark it brings the setup back with one confirmation. A browser that is set
  up ignores the link, so the bookmark can be used every day. The link is for one device only and
  has to be treated like a password.

When a browser is set up again under a device name the repository knows already, the numbers
continue behind the uploaded records, and for a day the page warns before it is closed with
records that are not uploaded. Before a second device takes a name that is in use, the page asks.

## Measuring tools that act as a keyboard

A caliper with a Bluetooth transmitter in keyboard mode (for example Mitutoyo U-WAVE-TCB)
sends the displayed value as keystrokes into the field that has the cursor. The form takes
this like typing: Enter moves on to the next field in the order of the sheet, and leading
zeros, a plus sign, a decimal comma and the unit of the field are tidied. Every field can
still be typed by hand. This was tested with simulated keystrokes, not with a transmitter.
On iPhone expect one obstacle: while a Bluetooth keyboard is connected, iOS hides the
on-screen keyboard.

## What was tested

Automated tests in Chromium (phone and laptop size): form, lists, UID suggestion, device
position and elevation, storage, a real restart of the browser, work without a connection, upload
against a simulated GitHub interface, conflicts, corrections, deletion, import and export, the
format of the tables. Safari and Firefox could not be run in the test environment, and nothing
was sent to the real GitHub: try the page on each kind of device before field work.

## Sources

- Geoid heights: Earth Gravitational Model 1996 (EGM96) of the US National
  Geospatial-Intelligence Agency, read with the package `egm96-universal` (MIT licence).
- Countries and provinces: ISO 3166, read with the package `pycountry`.
