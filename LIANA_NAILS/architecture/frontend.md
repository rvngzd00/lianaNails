# Frontend

React 18.3.1, Vite 6.4.1, JavaScript and CSS. App.js coordinates section navigation, language, design choices, filters and request references. Atelier.js manages inspection, comparison and the manicure preview. visuals.js handles registered manicure, lash and split views, using the original nail lighting sampled once in a local canvas. Macro.js handles native dialog focus, drag and keyboard navigation. Appointment.js keeps personal details in component state, validates against Europe/Riga and produces a local plain text summary. Only locale, gallery IDs and custom nail settings persist in local storage.

The production bundle and static assets are local. preview/make_standalone.py embeds the Vite output and an image dictionary into one offline file. The old React 16 vendor files are kept only for history. No booking backend, paid API, analytics or CMS is connected.
