/**
 * All copy for the Ondina demo. Fictional hotel, for demo purposes only.
 * `at` = scroll progress where the 3D camera reaches that part of the hotel.
 */
export const site = {
  name: 'Ondina',
  tagline: 'Hotel & piscina · Riva del Garda',
  nav: [
    { id: 'hall', label: 'La hall' },
    { id: 'piscina', label: 'Piscina' },
    { id: 'tuffo', label: 'Il tuffo' },
    { id: 'prenota', label: 'Prenota' },
  ],
  hero: {
    kicker: 'Hotel & piscina · Riva del Garda',
    title: 'Ondina',
    text: 'Ventidue camere, una hall color terracotta e una piscina che si apre davanti a te. Entra, poi tuffati.',
    hint: 'Scorri per entrare',
  },
  hall: {
    kicker: 'Reception · aperta 24 ore',
    title: ['Le chiavi', 'hanno ancora', 'la nappina.'],
    text: 'Niente totem né schermi: un bancone giallo limone, una persona che ti chiama per nome e la chiave d’ottone appesa alla parete. Il check-in dura il tempo di un caffè.',
    facts: [
      { value: '22', label: 'camere e suite' },
      { value: '24 h', label: 'reception' },
      { value: '1924', label: 'la villa originale' },
    ],
  },
  marquee: ['Entra', 'Respira', 'Tuffati', 'Riva del Garda', 'Limoni', 'Acqua a 28°'],
  pool: {
    kicker: 'La corte',
    title: ['Una piscina', 'tra i cipressi.'],
    text: 'Ventidue metri d’acqua salina riscaldata, lettini a righe gialle e il Monte Brione che fa ombra dalle cinque in poi.',
    list: [
      { name: '22 × 8 m', text: 'acqua salina, 28 °C da aprile a ottobre' },
      { name: '07–22', text: 'aperta anche la sera, con le luci sott’acqua' },
      { name: 'Bar a bordo vasca', text: 'spremute, granite al limone, spritz al tramonto' },
    ],
  },
  dive: {
    kicker: 'Il tuffo',
    title: ['L’acqua', 'si apre', 'per te.'],
    text: 'Continua a scorrere: la piscina si divide a destra e a sinistra e ti lascia scendere fino al fondo, tra due pareti d’acqua.',
  },
  floor: {
    kicker: '−2,4 m',
    title: ['Sotto la', 'superficie.'],
    text: 'Qui sotto c’è la spa: grotta di sale, bagno turco e un percorso Kneipp scavato nella roccia della villa.',
    items: [
      { name: 'Grotta di sale', price: 'inclusa' },
      { name: 'Massaggio al limone del Garda', price: '50 min · 85 €' },
      { name: 'Spa privata per due', price: '90 min · 140 €' },
    ],
  },
  booking: {
    kicker: 'Prenota',
    title: ['Riemergi', 'in camera.'],
    text: 'Prenotando dal sito: colazione in terrazza inclusa e late check-out fino alle 14 se la camera è libera.',
  },
  footer: {
    address: 'Via dei Limoni 1 · 38066 Riva del Garda (TN)',
    note: 'Hotel immaginario creato come demo. Nessun dato viene inviato.',
  },
}

/** Labels for the depth meter, by scroll progress. */
export const stops: [number, string][] = [
  [0, 'Ingresso'],
  [0.08, 'Hall'],
  [0.3, 'Arco'],
  [0.4, 'Corte'],
  [0.52, 'Sopra l’acqua'],
  [0.66, 'Tuffo'],
  [0.8, 'Fondo vasca'],
]
