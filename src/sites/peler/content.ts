/**
 * All copy lives here, so a new client site = new content file + scene.
 * Fictional property, for demo purposes only.
 */
export const site = {
  name: 'Pelèr',
  tagline: 'Lake Suites · Torbole sul Garda',
  nav: [
    { id: 'lago', label: 'Il lago' },
    { id: 'suite', label: 'Suite' },
    { id: 'ristorante', label: 'Ristorante' },
    { id: 'esperienze', label: 'Esperienze' },
  ],
  hero: {
    kicker: 'Torbole sul Garda · Trentino',
    title: ['Dove il vento', 'del mattino', 'incontra il lago.'],
    text: '14 suite affacciate sull’Alto Garda, un ristorante sull’acqua e il Monte Baldo davanti alla finestra.',
    cta: 'Verifica disponibilità',
  },
  lake: {
    kicker: '06:00 — Pelèr',
    title: ['Due venti,', 'un ritmo.'],
    text: [
      'All’alba il Pelèr scende da nord e increspa il lago: è l’ora delle vele e del caffè sul pontile.',
      'Nel pomeriggio arriva l’Ora da sud, puntuale come un orologio. Noi abbiamo costruito la giornata attorno a loro.',
    ],
    facts: [
      { value: '65 m', label: 'dalla riva del lago' },
      { value: '14', label: 'suite, nessuna uguale' },
      { value: '4 km', label: 'da Riva del Garda e Arco' },
    ],
  },
  suites: {
    kicker: '11:00 — Le suite',
    title: ['Ogni stanza', 'guarda il lago.'],
    items: [
      { name: 'Suite Baldo', size: '48 m²', guests: '2 + 1', price: 'da €340', text: 'Terrazza privata con vista sul Monte Baldo, vasca in pietra di Prun.' },
      { name: 'Camera Brione', size: '32 m²', guests: '2', price: 'da €260', text: 'Rovere, lino e una finestra a tutta parete sulle vele di Torbole.' },
      { name: 'Loft Ora', size: '62 m²', guests: '4', price: 'da €420', text: 'Su due livelli, cucina e giardino di ulivi: per famiglie e soggiorni lunghi.' },
    ],
  },
  restaurant: {
    kicker: '19:30 — Ristorante Ora',
    title: ['Cucina di lago,', 'sull’acqua.'],
    text: 'Coregone, carne salada, olio extravergine del Garda DOP e vini della Valle dei Laghi. Il menù cambia con il pescato del giorno.',
    menu: [
      { dish: 'Carpaccio di trota salmonata, agrumi di Limone', price: '€18' },
      { dish: 'Tortelli di Nosiola, burro nocciola e salvia', price: '€22' },
      { dish: 'Coregone alla griglia, polenta di Storo', price: '€28' },
    ],
    cta: 'Prenota un tavolo',
  },
  experiences: {
    kicker: '14:00 — Esperienze',
    title: ['Il Garda', 'da vivere.'],
    items: [
      { name: 'Vela e windsurf', text: 'Lezioni private con la scuola di Torbole, attrezzatura inclusa.', time: 'mattina' },
      { name: 'Arrampicata ad Arco', text: 'Falesie per ogni livello con guida alpina, a 10 minuti.', time: 'tutto il giorno' },
      { name: 'Strada del Ponale', text: 'In e-bike sulla strada scavata nella roccia, sopra il lago.', time: '3 ore' },
      { name: 'Tramonto in barca', text: 'Aperitivo al largo con lo chef, quando l’Ora si calma.', time: 'ore 19' },
    ],
  },
  booking: {
    kicker: '22:00 — Buonanotte',
    title: ['Resta', 'fino a sera.'],
    text: 'Prenotazione diretta: miglior tariffa garantita, colazione inclusa e parcheggio gratuito.',
    address: 'Via Lungolago 1, 38069 Torbole sul Garda (TN)',
    phone: '+39 0464 000 000',
    email: 'ciao@peler.example',
  },
  footer: 'Progetto dimostrativo: hotel immaginario, contenuti di esempio.',
}

export const timeLabels: [number, string][] = [
  [0, 'Alba'],
  [0.25, 'Mattina'],
  [0.5, 'Pomeriggio'],
  [0.68, 'Tramonto'],
  [0.85, 'Notte'],
]
