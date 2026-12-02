# Auto su Misura: contesto per Claude Code

Proprietario: Frencli Vora (Aulla, MS). Parla italiano. Risposte brevi, in italiano.

## Cos'è
Sito/webapp (PWA) per raccogliere richieste di auto. Frencli fa da intermediario con TUTTI i concessionari (non uno solo) e guadagna in provvigione. L'utente sceglie acquisto/finanziamento/leasing/noleggio, marca, budget; riceve "proposte" scritte (mai "3 proposte"), niente telefonate non richieste.
Il servizio è remunerato con provvigioni dei partner: dirlo in modo trasparente; non promettere prezzi, risparmi o disponibilità.

## Sito (direzione "Atelier", dal 02/12/2026)
- File: `index.html` (struttura e testi), `css/style.css`, `js/app.js` (tutta la logica + config `FORM_ENDPOINT`/`WHATSAPP`/`COMPANY` in cima), `privacy.html`, `sw.js`, `manifest.webmanifest`.
- Identità: sezioni avorio #F3EFE7 alternate a nero inchiostro #07091A, champagne #E2C27A (su chiaro bronzo #87672B), font locali Archivo Expanded + Inter + Instrument Serif corsivo; segno grafico = metro da sarto (`.tape`, stepper del modulo). Angoli netti, niente gradienti dorati.
- Percorso: hero (video `media/hero-v.mp4` + configuratore formula/marca/budget) → problema (da solo vs con noi) → le auto (esploratore selezionabile con i 5 gruppi dello spot: Utilitaria, Berlina, SUV, Sportiva, Monovolume + Qualsiasi; video `media/c-*.mp4`, aggiunge "tipo di auto" alla richiesta) → 4 formule (fisarmonica accessibile sotto 1200 px, 4 colonne sopra) → come funziona → perché noi + "Come guadagniamo" → il film (spot) → FAQ → chiusura.
- Un unico stato della richiesta (S) aggiorna hero, esploratore, formule, riepilogo fisso in basso (dock) e modulo. Nessuna scelta riporta in cima alla pagina.
- Modulo: percorso guidato in 4 passi (L'auto, Dettagli, Contatto, Riepilogo). Senza FORM_ENDPOINT mostra "Anteprima completata: la richiesta non è stata inviata".
- `privacy.html` è una BOZZA: i segnaposto [..] sono evidenziati e vanno completati dal titolare.

## Stato
- Online (GitHub Pages): https://taipia925-sketch.github.io/auto-su-misura/
- VERSIONE DI PROVA: `FORM_ENDPOINT`, `WHATSAPP`, `COMPANY` in `js/app.js` restano vuoti. NON implementare invio di email o messaggi finché Frencli non lo chiede.
- Aggiornamento automatico: `sw.js` (network-first) + ricarico al cambio di service worker. Mantenerlo.

## Preferenze di Frencli
- Aggiornamento automatico dentro l'app, senza passaggi manuali.
- Prima di fargli scaricare un programma, mostrargli una prova di come funziona.
- Per i programmi vuole anche uno spot (15 s, verticale 1080x1920): qualità video e audio alte, "wow", niente stile "per bambini".
- Non clicca link esterni: i file vanno consegnati direttamente.

## Spot
Ultima versione: v3 "venditore" (20 s, 1080x1920, riprese reali Pexels + monovolume generato senza marchi, voce ElevenLabs "Tommy" da venditore, musica originale ElevenLabs 120 BPM, parole sincronizzate coi tagli). Progetto sorgente fuori dal repo: Desktop/hhh/spot-auto-su-misura (src/make_motion.ps1 + src/build_v3.sh, README con storyboard e licenze). Copia web in media/spot.mp4.
Il finale mostra l'indirizzo reale del sito.
