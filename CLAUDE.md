# Auto su Misura: contesto per Claude Code

Proprietario: Frencli Vora (Aulla, MS). Parla italiano. Risposte brevi, in italiano.

## Cos'è
Sito/webapp (PWA) per raccogliere richieste di auto. Frencli fa da intermediario con TUTTI i concessionari (non uno solo) e guadagna in provvigione. L'utente sceglie acquisto/finanziamento/leasing/noleggio, marca, budget; riceve "proposte" scritte (mai "3 proposte"), niente telefonate non richieste.
UI reale: pagina cobalto (#2038F0), frase "VOGLIO [NOLEGGIARE] UN'AUTO [DI QUALSIASI MARCA] E SPENDERE [250-350 € AL MESE]", pulsante giallo "Voglio le proposte →", "Gratis e senza impegno."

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
Ultima versione: v11 (foto fotorealistiche, voce italiana ElevenLabs "Tommy", musica sintetizzata). Sorgenti in /spot (render.py, music.py) se vengono aggiunti.
Il finale dice "Il link è nel profilo": sostituire con l'indirizzo reale quando deciso.
