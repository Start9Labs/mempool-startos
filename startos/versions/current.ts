import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.3.2:14',
  releaseNotes: {
    en_US:
      'Security update. Fixes TLS and HTTP vulnerabilities in the backend and two WebSocket flaws that could crash Mempool or exhaust its memory.',
    es_ES:
      'Actualización de seguridad. Corrige vulnerabilidades de TLS y HTTP en el backend y dos fallos de WebSocket que podían provocar la caída de Mempool o agotar su memoria.',
    de_DE:
      'Sicherheitsupdate. Behebt TLS- und HTTP-Sicherheitslücken im Backend sowie zwei WebSocket-Schwachstellen, die Mempool zum Absturz bringen oder seinen Arbeitsspeicher aufbrauchen konnten.',
    pl_PL:
      'Aktualizacja bezpieczeństwa. Usuwa luki w TLS i HTTP w backendzie oraz dwie luki WebSocket, które mogły spowodować awarię usługi Mempool lub wyczerpanie jej pamięci.',
    fr_FR:
      'Mise à jour de sécurité. Corrige des failles TLS et HTTP dans le backend, ainsi que deux failles WebSocket qui pouvaient faire planter Mempool ou épuiser sa mémoire.',
  },
  migrations: {
    down: IMPOSSIBLE,
  },
})
