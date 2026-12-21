import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.3.3:0',
  releaseNotes: {
    en_US:
      'Updated Mempool to 3.3.3, a maintenance release with security updates to Node.js, nginx and the backend’s dependencies. Full changes: https://github.com/mempool/mempool/compare/v3.3.2...v3.3.3',
    es_ES:
      'Mempool actualizado a 3.3.3, una versión de mantenimiento con actualizaciones de seguridad de Node.js, nginx y las dependencias del backend. Cambios completos: https://github.com/mempool/mempool/compare/v3.3.2...v3.3.3',
    de_DE:
      'Mempool auf 3.3.3 aktualisiert, eine Wartungsversion mit Sicherheitsupdates für Node.js, nginx und die Abhängigkeiten des Backends. Alle Änderungen: https://github.com/mempool/mempool/compare/v3.3.2...v3.3.3',
    pl_PL:
      'Zaktualizowano Mempool do wersji 3.3.3 – wydania serwisowego z poprawkami bezpieczeństwa Node.js, nginx i zależności backendu. Pełna lista zmian: https://github.com/mempool/mempool/compare/v3.3.2...v3.3.3',
    fr_FR:
      'Mempool mis à jour vers 3.3.3, une version de maintenance apportant des correctifs de sécurité à Node.js, nginx et aux dépendances du backend. Modifications complètes : https://github.com/mempool/mempool/compare/v3.3.2...v3.3.3',
  },
  migrations: {
    down: IMPOSSIBLE,
  },
})
