# Проверка production-сборки

Запускать из корня проекта на macOS. Команды создают отдельную копию, собирают её, запускают `next start` на свободном порту и останавливают свой сервер после тестов. Существующий сервер проекта не затрагивается.

```sh
E2E_SOURCE=$(git rev-parse --show-toplevel)
E2E_COPY=$(mktemp -d "${TMPDIR:-/tmp}/elena-prod-e2e.XXXXXX")
git worktree add --detach "$E2E_COPY" HEAD
cp -cR "$E2E_SOURCE/node_modules" "$E2E_COPY/node_modules"
cp -cRp "$E2E_SOURCE/public/works/." "$E2E_COPY/public/works/"
cp -cRp "$E2E_SOURCE/public/v4/." "$E2E_COPY/public/v4/"
(
  cd "$E2E_COPY" || exit 1
  env -u NEXT_PUBLIC_BASE_PATH -u NEXT_PUBLIC_QA_FIXTURE npm run build || exit 1
  E2E_PORT=$(node -e 'const s=require("net").createServer();s.listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})')
  export E2E_PORT
  env -u NEXT_PUBLIC_BASE_PATH -u NEXT_PUBLIC_QA_FIXTURE ./node_modules/.bin/next start --hostname 127.0.0.1 --port "$E2E_PORT" > /tmp/elena-prod-e2e-server.log 2>&1 &
  E2E_SERVER=$!
  trap 'kill "$E2E_SERVER" 2>/dev/null; wait "$E2E_SERVER" 2>/dev/null' EXIT
  node -e 'const h=require("http");let n=0;const poll=()=>h.get(`http://127.0.0.1:${process.env.E2E_PORT}/`,r=>{r.resume();process.exit(r.statusCode===200?0:1)}).on("error",()=>{if(++n>100)process.exit(1);setTimeout(poll,200)});poll()' || exit 1
  PLAYWRIGHT_BASE_URL="http://127.0.0.1:$E2E_PORT" caffeinate -i npm run test:e2e -- --workers=3
)
E2E_RESULT=$?
git worktree remove --force "$E2E_COPY"
test "$E2E_RESULT" -eq 0
```

При `PLAYWRIGHT_BASE_URL` Playwright не запускает dev-серверы. Сценарии, которым нужен отдельный QA-стенд с фикстурами, отмечаются как пропущенные; их можно запускать отдельно с `PLAYWRIGHT_QA_URL`.
