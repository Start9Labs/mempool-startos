import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.3.3:0',
  releaseNotes: {
    en_US:
      'Security update. Updates Mempool to 3.3.3, whose backend runs Node.js 26.15.1, fixing a flaw in parsing JSON that let anyone able to send Mempool JSON crash it and, in some setups, run code in it.',
    es_ES:
      'Actualización de seguridad. Actualiza Mempool a 3.3.3, cuyo backend usa Node.js 26.15.1, lo que corrige un fallo al procesar JSON que permitía a cualquiera capaz de enviar JSON a Mempool provocar su caída y, en algunas configuraciones, ejecutar código en él.',
    de_DE:
      'Sicherheitsupdate. Aktualisiert Mempool auf 3.3.3, dessen Backend Node.js 26.15.1 verwendet. Damit wird eine Schwachstelle beim Verarbeiten von JSON behoben, durch die jeder, der JSON an Mempool senden kann, es zum Absturz bringen und in manchen Konfigurationen Code darin ausführen konnte.',
    pl_PL:
      'Aktualizacja bezpieczeństwa. Aktualizuje Mempool do wersji 3.3.3, której backend działa na Node.js 26.15.1. Usuwa to lukę w przetwarzaniu JSON, która pozwalała każdemu, kto może wysłać JSON do usługi Mempool, spowodować jej awarię, a w niektórych konfiguracjach uruchomić w niej kod.',
    fr_FR:
      'Mise à jour de sécurité. Met à jour Mempool vers la version 3.3.3, dont le backend utilise Node.js 26.15.1, ce qui corrige une faille dans l’analyse du JSON permettant à quiconque pouvant envoyer du JSON à Mempool de le faire planter et, dans certaines configurations, d’y exécuter du code.',
  },
  migrations: {
    down: IMPOSSIBLE,
  },
})
