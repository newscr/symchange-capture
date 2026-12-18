# SymChange bird capture

A digital field sheet for catching, measuring and sampling birds. It is a web page that runs on phones, tablets and laptops, also without a connection, and uploads every record to a private GitHub repository.

> **Status: test phase.** Tests on real devices are still running (December 2026). The page has not been through a field season yet.

## What it does

- **The paper sheet as a form.** Site, bird, measurements and samples; every record becomes one row of a CSV table.
- **Works without a connection.** Records are stored on the device and uploaded by themselves as soon as it is online.
- **Careful with data.** A record counts as uploaded only when GitHub has confirmed it. Uploaded rows are never changed or erased: a correction or a deletion is added as a further row. A check in the data repository puts back any row removed in another way; two records with the same UID are both kept and marked.
- **Less typing.** The page suggests the UID (country, year, observer code, running number: BT-2027-AML-0001), date, time, coordinates and elevation. Scientific and English names of all bird species come from the AviList checklist; choosing one fills in the other.
- **Checks.** Number fields take numbers only. The page names values that cannot be right: p3 not shorter than the wing, right and left more than 5 mm apart, masses that do not add up, a misspelt species, coordinates of another place or another day.
- **Shared lists.** Habitats, places and other entries typed on one device reach the other devices once the administrator has approved them.
- **No data here.** This repository holds the page only. Records go to a separate, private repository; each observer gets a personal access token for it.

## Using it

The page is published from this repository with GitHub Pages. Recording data needs a setup link from the administrator of the project.

For a project of your own, copy the files into a repository of your own and publish it with GitHub Pages. In Setup of the page, name a private repository for the records and a token that may write to it. All files must stay together in one folder and be served over https.

## Device position on the iPhone

On an iPhone the page is used from its icon on the Home Screen. There iOS can refuse the device position without asking. On the iPhone used for testing (iOS 27) two settings were needed:

1. Settings, Privacy & Security, Location Services, System Services: switch on **In-App Web Browsing**.
2. Settings, Apps, Safari: reduce the **content blockers**, or switch them off for the page (Extensions, or Content Blockers).

Location Services must be on, with "Safari Websites" allowed. After a change, close the icon and open it again. Without a connection the first position can take a minute and more; the page then shows it with its accuracy and age before it uses it.

## Security

- The page keeps the access token on the device and sends it to GitHub only.
- Kind of device, operating system and browser are stored with the records only if the observer agrees; the page asks once.
- The browser runs only the script of the page, identified by its check sum, and lets it talk only to this address and to GitHub (Content-Security-Policy). No code, fonts or statistics are loaded from elsewhere; no cookies are set.
- Do not edit `index.html` by hand: a changed script does not run. Changes are made in the sources and built anew.

## Licence and disclaimer

Open source under the [MIT License](LICENSE): free to use, change and pass on.

**No warranty.** The software is provided as it is. There is no guarantee that it works, that it is free of errors, or that records are stored and uploaded completely and correctly. Any use is entirely at your own risk. The authors accept no liability for lost or wrong data or for any other damage.

Data of others in this repository, under their own licences:

- `species.json`: AviList Core Team. 2026. AviList: The Global Avian Checklist, v2026. https://doi.org/10.2173/avilist.v2026. Licence CC BY 4.0; reduced to scientific and English names.
- Countries and provinces: ISO 3166, from the Debian iso-codes data through the Python package pycountry (LGPL 2.1).
- Geoid heights: EGM96 model of the US National Geospatial-Intelligence Agency.

## Contact

[newscr](https://github.com/newscr) on GitHub
