import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.3.2:10',
  releaseNotes: {
    en_US:
      'Mempool is much lighter on your server and its drive. It polls Bitcoin every 30 seconds, and the Indexing and Performance action is now Indexing, without a performance setting. After time off it indexes at most about two weeks of missed blocks, and a new Sync health check shows its progress. Block summaries, Goggles and Block Audit are no longer available. The backend yields to other services.',
    es_ES:
      'Mempool es mucho más ligero para su servidor y su disco. Consulta a Bitcoin cada 30 segundos, y la acción Indexación y rendimiento ahora se llama Indexación, sin ajuste de rendimiento. Tras un tiempo detenido indexa como máximo unas dos semanas de bloques perdidos, y una nueva comprobación de estado, Sincronización, muestra su progreso. Los resúmenes de bloques, Goggles y la auditoría de bloques ya no están disponibles. El backend cede el paso a otros servicios.',
    de_DE:
      'Mempool belastet Ihren Server und sein Laufwerk viel weniger. Es fragt Bitcoin alle 30 Sekunden ab, und die Aktion Indexierung und Leistung heißt jetzt Indexierung, ohne Leistungseinstellung. Nach einer Pause indexiert es höchstens etwa zwei Wochen verpasster Blöcke, und eine neue Statusprüfung, Synchronisierung, zeigt den Fortschritt. Blockzusammenfassungen, Goggles und Block-Audit sind nicht mehr verfügbar. Das Backend lässt anderen Diensten den Vortritt.',
    pl_PL:
      'Mempool znacznie mniej obciąża twój serwer i jego dysk. Odpytuje Bitcoina co 30 sekund, a akcja Indeksowanie i wydajność nazywa się teraz Indeksowanie, bez ustawienia wydajności. Po przerwie indeksuje najwyżej około dwóch tygodni pominiętych bloków, a nowe sprawdzenie stanu, Synchronizacja, pokazuje postęp. Podsumowania bloków, Goggles i audyt bloków nie są już dostępne. Backend ustępuje innym usługom.',
    fr_FR:
      "Mempool est bien plus léger pour votre serveur et son disque. Il interroge Bitcoin toutes les 30 secondes, et l'action Indexation et performances s'appelle désormais Indexation, sans réglage de performances. Après une période d'arrêt, il indexe au plus environ deux semaines de blocs manqués, et un nouveau contrôle d'état, Synchronisation, en montre la progression. Les résumés de blocs, Goggles et l'audit de blocs ne sont plus disponibles. Le backend cède la priorité aux autres services.",
  },
  migrations: {
    down: IMPOSSIBLE,
  },
})
