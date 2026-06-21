# Strona z panelem admina

Projekt Next.js z publiczna strona i ukrytym panelem edycji tresci:

- strona: `/`
- panel: `/panel-tresci-9k4`

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

Lokalnie, bez zmiennych KV, dane sa trzymane w pamieci procesu dev servera. Po restarcie serwera wroca dane domyslne.

## Deploy na Vercel z globalna edycja

Zeby zmiany z admina byly widoczne u wszystkich, podlacz store Redis/KV, np. Upstash Redis z Vercel Marketplace, i ustaw zmienne srodowiskowe:

```bash
ADMIN_PASSWORD=twoje-mocne-haslo
KV_REST_API_URL=...
KV_REST_API_TOKEN=...
```

Jesli integracja poda zmienne Upstash zamiast `KV_*`, projekt tez je obsluzy:

```bash
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

Po ustawieniu zmiennych zrob redeploy. Panel zapisuje dane przez `/api/site-data`, a publiczna strona czyta te same dane z API.
