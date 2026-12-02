# Auto su Misura: contesto per Claude Code

Proprietario: Frencli Vora (Aulla, MS). Parla italiano. Risposte brevi, in italiano.

## Cos'è
Sito/webapp (PWA) per raccogliere richieste di auto. Frencli fa da intermediario con TUTTI i concessionari (non uno solo) e guadagna in provvigione. L'utente sceglie acquisto/finanziamento/leasing/noleggio, marca, budget; riceve "proposte" scritte (mai "3 proposte"), niente telefonate non richieste.
UI reale (dal 01/12/2026; versione telefono dedicata dal 02/12/2026: video in alto, frase a 3 pulsanti, formule a fisarmonica; hero = montaggio in loop di 6 auto in movimento (media/hero-v.mp4, su PC in cornice a destra con sfondo sfocato hero-h.mp4), generato da spot-auto-su-misura/src/make_hero.sh): stile premium scuro, nero inchiostro #07091A + champagne #E2C27A, font Archivo Expanded + Inter, video reali di auto. Frase "Voglio [noleggiare] un'auto [di qualsiasi marca] e spendere [250–350 € al mese]" con le parole scelte in oro, pulsante "Ricevi le proposte", "Gratis · Senza impegno · Nessuna telefonata non richiesta".

## Stato
- Online (GitHub Pages): https://taipia925-sketch.github.io/auto-su-misura/
- VERSIONE DI PROVA: `FORM_ENDPOINT`, `WHATSAPP`, `COMPANY` in `index.html` restano vuoti. NON implementare invio di email o messaggi finché Frencli non lo chiede.
- Aggiornamento automatico: `sw.js` (network-first) + ricarico al cambio di service worker. Mantenerlo.

## Preferenze di Frencli
- Aggiornamento automatico dentro l'app, senza passaggi manuali.
- Prima di fargli scaricare un programma, mostrargli una prova di come funziona.
- Per i programmi vuole anche uno spot (15 s, verticale 1080x1920): qualità video e audio alte, "wow", niente stile "per bambini".
- Non clicca link esterni: i file vanno consegnati direttamente.

## Spot
Ultima versione: v3 "venditore" (20 s, 1080x1920, riprese reali Pexels, voce ElevenLabs "Alfio" energica, musica originale ElevenLabs 120 BPM, parole sincronizzate coi tagli). Progetto sorgente fuori dal repo: Desktop/hhh/spot-auto-su-misura (src/make_motion.ps1 + src/build_v3.sh, README con storyboard e licenze). Copia web in media/spot.mp4.
Il finale mostra l'indirizzo reale del sito.
