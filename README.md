# Vietnamese4all

Vietnamese lessons for learners who move between a web browser and a phone. The project shares lesson content and validation rules while keeping playback and recording controls specific to each device.

## Follow a lesson

```mermaid
flowchart TD
  A[Shared schemas] --> B[Content engine]
  B --> C[Web lesson player]
  B --> D[Mobile lesson player]
  D --> E[Speaking practice]
```

| Area | Entry point |
| --- | --- |
| Lesson structure | [Schemas](packages/schemas) and [content engine](packages/content-engine) |
| Browser | [Web player](apps/web/src/components/LessonPlayer.tsx) |
| Expo | [Mobile player](apps/mobile/src/screens/LessonPlayerScreen.tsx) and [practice](apps/mobile/src/screens/PracticeScreen.tsx) |
| Design decisions | [Architecture records](docs/architecture/decisions) |

## Development

Use the Node.js version in `.nvmrc` and pnpm. Review `.env.example` and use isolated development resources.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Check a change

Run `pnpm typecheck`, `pnpm test` and `pnpm build`. The root build covers shared packages and the web app. Check audio playback, microphone permission denial and retry on a mobile device separately. Use the same lesson on both clients to compare prompt order and feedback.
