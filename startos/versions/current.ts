import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.3.2:14',
  releaseNotes: {
    en_US:
      "Security update. Mempool's backend now runs Node.js 26.15.0, which fixes several TLS and HTTP security issues, and a WebSocket library that is no longer vulnerable to a visitor crashing the backend or exhausting its memory.",
    es_ES:
      'Actualización de seguridad. El backend de Mempool ahora usa Node.js 26.15.0, que corrige varios problemas de seguridad de TLS y HTTP, y una biblioteca WebSocket que ya no permite que un visitante bloquee el backend o agote su memoria.',
    de_DE:
      'Sicherheitsupdate. Das Mempool-Backend läuft jetzt mit Node.js 26.15.0, das mehrere TLS- und HTTP-Sicherheitslücken schließt, und mit einer WebSocket-Bibliothek, über die ein Besucher das Backend nicht mehr zum Absturz bringen oder seinen Speicher erschöpfen kann.',
    pl_PL:
      'Aktualizacja bezpieczeństwa. Backend Mempool działa teraz na Node.js 26.15.0, który naprawia kilka problemów bezpieczeństwa TLS i HTTP, oraz na bibliotece WebSocket, przez którą odwiedzający nie może już zawiesić backendu ani wyczerpać jego pamięci.',
    fr_FR:
      'Mise à jour de sécurité. Le backend de Mempool utilise désormais Node.js 26.15.0, qui corrige plusieurs failles de sécurité TLS et HTTP, ainsi qu’une bibliothèque WebSocket qui ne permet plus à un visiteur de faire planter le backend ou d’épuiser sa mémoire.',
  },
  migrations: {
    down: IMPOSSIBLE,
  },
})
