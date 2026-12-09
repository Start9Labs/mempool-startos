import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.3.2:12',
  releaseNotes: {
    en_US: 'This release requires StartOS 0.4.3 or later.',
    es_ES: 'Esta versión requiere StartOS 0.4.3 o posterior.',
    de_DE: 'Diese Version erfordert StartOS 0.4.3 oder neuer.',
    pl_PL: 'Ta wersja wymaga StartOS 0.4.3 lub nowszego.',
    fr_FR: 'Cette version nécessite StartOS 0.4.3 ou une version ultérieure.',
  },
  migrations: {
    down: IMPOSSIBLE,
  },
})
