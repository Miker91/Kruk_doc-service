# Doc Service

Mikroserwis odpowiedzialny za generowanie dokumentow w systemie windykacyjnym.

## Funkcjonalnosci

- Generowanie potwierdzen platnosci
- Tworzenie harmonogramow splat
- Automatyczne generowanie dokumentow po eventach z Payment Service

## Endpointy API

| Metoda | Endpoint | Opis |
|--------|----------|------|
| GET | `/api/docs` | Lista dokumentow |
| GET | `/api/docs/:id` | Szczegoly dokumentu |
| POST | `/api/docs` | Utworzenie dokumentu |
| POST | `/api/docs/:id/generate` | Generowanie dokumentu |

## Eventy RabbitMQ

**Konsumowane:**
- `payment.created` - automatyczne generowanie potwierdzenia
- `payment.completed` - aktualizacja dokumentow

**Queue:** `doc-service.payments`

## Uruchomienie

```bash
npm install
npm run dev
```

## Zmienne srodowiskowe

| Zmienna | Domyslna | Opis |
|---------|----------|------|
| PORT | 3002 | Port HTTP |
| RABBITMQ_URL | amqp://localhost:5672 | URL RabbitMQ |
