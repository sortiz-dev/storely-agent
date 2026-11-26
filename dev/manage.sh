#!/usr/bin/env bash
#
# Storely · administrador del entorno local
# ─────────────────────────────────────────────────────────────────────────────
# Levanta y opera los servicios de desarrollo definidos en dev/compose.yml:
# PostgreSQL 16, Redis 7, Meilisearch, MinIO (S3) y Mailpit.
#
#   ./manage.sh                    menú interactivo
#   ./manage.sh up                 levanta todo y espera a que responda
#   ./manage.sh down               detiene (conserva los datos)
#   ./manage.sh restart            reinicia
#   ./manage.sh status             estado de cada servicio
#   ./manage.sh logs [servicio]    logs en vivo (Ctrl+C para volver)
#   ./manage.sh psql               consola SQL
#   ./manage.sh redis              redis-cli
#   ./manage.sh urls               endpoints y credenciales
#   ./manage.sh env [--raw]        variables para code/storely/.env
#   ./manage.sh doctor             diagnóstico del entorno
#   ./manage.sh pull               actualiza imágenes
#   ./manage.sh reset              borra contenedores y volúmenes
#
# Compatible con bash 3.2 (bash por defecto en macOS).
# ─────────────────────────────────────────────────────────────────────────────
set -uo pipefail

DEV_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$DEV_DIR/.." && pwd)"
COMPOSE_FILE="$DEV_DIR/compose.yml"
ENV_FILE="$DEV_DIR/.env"
ENV_TEMPLATE="$DEV_DIR/.env.example"
APP_ENV="$ROOT_DIR/code/storely/.env"
PROJECT_NAME="storely"
SERVICES="pgsql redis meilisearch minio mailpit"

UI_ACTIVE=0
UI_STTY=""
COMPOSE_STATUS=""
KEY=""

# ── Estilos ──────────────────────────────────────────────────────────────────
if [ -t 1 ] && [ -z "${NO_COLOR:-}" ] && [ "${TERM:-dumb}" != "dumb" ]; then
  C_RESET=$'\033[0m'
  C_BOLD=$'\033[1m'
  C_DIM=$'\033[2m'
  C_ACCENT=$'\033[38;5;213m'
  C_TITLE=$'\033[38;5;117m'
  C_OK=$'\033[38;5;114m'
  C_WARN=$'\033[38;5;214m'
  C_ERR=$'\033[38;5;203m'
  C_SELECT=$'\033[48;5;236m\033[38;5;231m'
else
  C_RESET="" C_BOLD="" C_DIM="" C_ACCENT="" C_TITLE=""
  C_OK="" C_WARN="" C_ERR="" C_SELECT=""
fi

# ── Configuración ────────────────────────────────────────────────────────────
ensure_env() {
  if [ ! -f "$ENV_FILE" ]; then
    if [ -f "$ENV_TEMPLATE" ]; then
      cp "$ENV_TEMPLATE" "$ENV_FILE"
      printf '  %s·%s dev/.env creado desde dev/.env.example\n' "$C_DIM" "$C_RESET"
    else
      printf '' > "$ENV_FILE"
    fi
  fi
}

load_env() {
  ensure_env
  local line key value
  while IFS= read -r line || [ -n "$line" ]; do
    line="${line%$'\r'}"
    case "$line" in
      '' | '#'*) continue ;;
    esac
    key="${line%%=*}"
    value="${line#*=}"
    case "$key" in
      '' | *[!A-Za-z0-9_]*) continue ;;
    esac
    case "$value" in
      \"*\") value="${value#\"}"; value="${value%\"}" ;;
      \'*\') value="${value#\'}"; value="${value%\'}" ;;
    esac
    export "$key=$value"
  done < "$ENV_FILE"

  : "${TZ:=America/Bogota}"
  : "${POSTGRES_DB:=storely}"
  : "${POSTGRES_TEST_DB:=storely_test}"
  : "${POSTGRES_USER:=storely}"
  : "${POSTGRES_PASSWORD:=storely}"
  : "${POSTGRES_PORT:=5432}"
  : "${REDIS_PORT:=6379}"
  : "${MEILISEARCH_PORT:=7700}"
  : "${MEILISEARCH_KEY:=storely_dev_master_key}"
  : "${MINIO_PORT:=9000}"
  : "${MINIO_CONSOLE_PORT:=9001}"
  : "${MINIO_ROOT_USER:=storely}"
  : "${MINIO_ROOT_PASSWORD:=storelysecret}"
  : "${MINIO_BUCKET:=storely}"
  : "${MAILPIT_SMTP_PORT:=1025}"
  : "${MAILPIT_UI_PORT:=8025}"
}

compose() {
  docker compose \
    --project-name "$PROJECT_NAME" \
    --project-directory "$DEV_DIR" \
    -f "$COMPOSE_FILE" \
    --env-file "$ENV_FILE" \
    "$@"
}

docker_ready() {
  command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1
}

require_docker() {
  if ! command -v docker >/dev/null 2>&1; then
    printf '\n  %s✖ Docker no está instalado.%s\n' "$C_ERR" "$C_RESET"
    printf '    Instala Docker Desktop: https://www.docker.com/products/docker-desktop/\n\n'
    return 1
  fi
  if ! docker info >/dev/null 2>&1; then
    printf '\n  %s✖ El daemon de Docker no responde.%s\n' "$C_ERR" "$C_RESET"
    printf '    Abre Docker Desktop y vuelve a intentar.\n\n'
    return 1
  fi
  return 0
}

# ── Sondas y metadatos de cada servicio ──────────────────────────────────────
port_in_use() {
  if command -v nc >/dev/null 2>&1; then
    nc -z 127.0.0.1 "$1" >/dev/null 2>&1
  else
    (exec 3<>"/dev/tcp/127.0.0.1/$1") >/dev/null 2>&1
  fi
}

http_ok() {
  if command -v curl >/dev/null 2>&1; then
    curl -fsS --max-time 2 "$1" >/dev/null 2>&1
  else
    local host_port
    host_port="$(printf '%s' "${1#*://}" | cut -d/ -f1)"
    port_in_use "${host_port##*:}"
  fi
}

service_label() {
  case "$1" in
    pgsql) printf 'postgres' ;;
    redis) printf 'redis' ;;
    meilisearch) printf 'meilisearch' ;;
    minio) printf 'minio' ;;
    mailpit) printf 'mailpit' ;;
    *) printf '%s' "$1" ;;
  esac
}

service_ports() {
  case "$1" in
    pgsql) printf '%s' "$POSTGRES_PORT" ;;
    redis) printf '%s' "$REDIS_PORT" ;;
    meilisearch) printf '%s' "$MEILISEARCH_PORT" ;;
    minio) printf '%s · %s' "$MINIO_PORT" "$MINIO_CONSOLE_PORT" ;;
    mailpit) printf '%s · %s' "$MAILPIT_SMTP_PORT" "$MAILPIT_UI_PORT" ;;
    *) printf '—' ;;
  esac
}

service_url() {
  case "$1" in
    pgsql) printf 'pgsql://%s@127.0.0.1:%s/%s' "$POSTGRES_USER" "$POSTGRES_PORT" "$POSTGRES_DB" ;;
    redis) printf 'redis://127.0.0.1:%s' "$REDIS_PORT" ;;
    meilisearch) printf 'http://127.0.0.1:%s' "$MEILISEARCH_PORT" ;;
    minio) printf 'http://127.0.0.1:%s (consola :%s)' "$MINIO_PORT" "$MINIO_CONSOLE_PORT" ;;
    mailpit) printf 'http://127.0.0.1:%s (smtp :%s)' "$MAILPIT_UI_PORT" "$MAILPIT_SMTP_PORT" ;;
    *) printf '—' ;;
  esac
}

service_ready() {
  case "$1" in
    pgsql) compose exec -T pgsql pg_isready -q -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null 2>&1 ;;
    redis) [ "$(compose exec -T redis redis-cli ping 2>/dev/null | tr -d '\r')" = "PONG" ] ;;
    meilisearch) http_ok "http://127.0.0.1:$MEILISEARCH_PORT/health" ;;
    minio) http_ok "http://127.0.0.1:$MINIO_PORT/minio/health/live" ;;
    mailpit) http_ok "http://127.0.0.1:$MAILPIT_UI_PORT/livez" ;;
    *) return 0 ;;
  esac
}

refresh_compose_status() {
  COMPOSE_STATUS="$(compose ps -a --format '{{.Service}}|{{.State}}|{{.Status}}' 2>/dev/null)"
}

service_state() {
  printf '%s\n' "$COMPOSE_STATUS" | awk -F'|' -v svc="$1" '$1 == svc { print $2; exit }'
}

service_for_port() {
  local svc
  for svc in $SERVICES; do
    case " $(service_ports "$svc") " in
      *" $1 "*) printf '%s' "$svc"; return 0 ;;
    esac
  done
  return 1
}

# ── Tabla de estado ──────────────────────────────────────────────────────────
status_rows() {
  local svc state ready icon color
  refresh_compose_status
  for svc in $SERVICES; do
    state="$(service_state "$svc")"
    if service_ready "$svc"; then
      icon="●" color="$C_OK" ready="ready"
    elif [ "$state" = "running" ]; then
      icon="◐" color="$C_WARN" ready="starting"
    elif [ "$state" = "exited" ] || [ "$state" = "dead" ]; then
      icon="✕" color="$C_ERR" ready="$state"
    else
      icon="○" color="$C_DIM" ready="stopped"
    fi
    printf '  %s%s%s %-13s %s%-10s%s %-13s %s%s%s\n' \
      "$color" "$icon" "$C_RESET" \
      "$(service_label "$svc")" \
      "$color" "$ready" "$C_RESET" \
      "$(service_ports "$svc")" \
      "$C_DIM" "$(service_url "$svc")" "$C_RESET"
  done
}

status_header() {
  printf '  %s%-14s %-11s %-14s %s%s\n' \
    "$C_DIM" "SERVICIO" "ESTADO" "PUERTO" "ENDPOINT" "$C_RESET"
}

print_status() {
  printf '\n'
  status_header
  status_rows
  printf '\n'
}

# ── Interfaz (pantalla alternativa) ──────────────────────────────────────────
cleanup() {
  if [ "$UI_ACTIVE" = 1 ]; then
    printf '\033[0m\033[?25h\033[?1049l'
    [ -n "$UI_STTY" ] && stty "$UI_STTY" 2>/dev/null
    UI_ACTIVE=0
  fi
}

ui_enter() {
  [ "$UI_ACTIVE" = 1 ] && return 0
  UI_STTY="$(stty -g 2>/dev/null || true)"
  printf '\033[?1049h'
  stty -echo -icanon min 1 time 0 2>/dev/null || stty -echo 2>/dev/null || true
  printf '\033[?25l\033[2J\033[H'
  UI_ACTIVE=1
}

ui_leave() {
  [ "$UI_ACTIVE" = 0 ] && return 0
  printf '\033[0m\033[?25h\033[?1049l'
  [ -n "$UI_STTY" ] && stty "$UI_STTY" 2>/dev/null
  UI_ACTIVE=0
}

banner() {
  printf '\n'
  printf '  %s▌%s  %s%sSTORELY%s  %s·%s  %sservicios de desarrollo%s\n' \
    "$C_ACCENT" "$C_RESET" "$C_BOLD" "$C_TITLE" "$C_RESET" \
    "$C_DIM" "$C_RESET" "$C_DIM" "$C_RESET"
  printf '  %s▌%s  %s%s%s\n' "$C_ACCENT" "$C_RESET" "$C_DIM" \
    "────────────────────────────────────────────────────────────────" "$C_RESET"
}

read_key() {
  local char rest
  KEY=""
  IFS= read -rsn1 char || { KEY="quit"; return 0; }
  if [ "$char" = $'\033' ]; then
    IFS= read -rsn2 -t 1 rest || rest=""
    case "$rest" in
      '[A') KEY="up" ;;
      '[B') KEY="down" ;;
      '[C') KEY="right" ;;
      '[D') KEY="left" ;;
      *) KEY="esc" ;;
    esac
    return 0
  fi
  case "$char" in
    '') KEY="enter" ;;
    k | K) KEY="up" ;;
    j | J) KEY="down" ;;
    q | Q) KEY="quit" ;;
    *) KEY="$char" ;;
  esac
}

press_enter() {
  printf '\n  %s· Enter para volver al menú%s ' "$C_DIM" "$C_RESET"
  IFS= read -r _ || true
}

ui_draw() {
  local selected="$1" i
  printf '\033[H\033[2J'
  banner
  printf '\n'
  status_header
  status_rows
  printf '\n  %s────────────────────────────────────────────────────────────────%s\n\n' "$C_DIM" "$C_RESET"

  i=0
  while [ "$i" -lt "${#MENU_ACTIONS[@]}" ]; do
    if [ "$i" -eq "$selected" ]; then
      printf '  %s ❯ %-26s%s %s%s%s\n' \
        "$C_SELECT" "${MENU_LABELS[$i]}" "$C_RESET" \
        "$C_DIM" "${MENU_HINTS[$i]}" "$C_RESET"
    else
      printf '    %-26s %s%s%s\n' \
        "${MENU_LABELS[$i]}" "$C_DIM" "${MENU_HINTS[$i]}" "$C_RESET"
    fi
    i=$((i + 1))
  done

  printf '\n  %s↑↓ mover · ⏎ ejecutar · q salir%s\n' "$C_DIM" "$C_RESET"
}

# ── Espera de arranque ───────────────────────────────────────────────────────
spinner_frame() {
  case "$(($1 % 4))" in
    0) printf '⠋' ;;
    1) printf '⠙' ;;
    2) printf '⠹' ;;
    *) printf '⠸' ;;
  esac
}

wait_ready() {
  local svc attempt failed=0
  printf '\n'
  for svc in $SERVICES; do
    attempt=0
    while [ "$attempt" -lt 60 ]; do
      if service_ready "$svc"; then
        break
      fi
      attempt=$((attempt + 1))
      if [ -t 1 ]; then
        printf '\r  %s%s%s esperando %s%s%s…' \
          "$C_DIM" "$(spinner_frame "$attempt")" "$C_RESET" \
          "$C_BOLD" "$(service_label "$svc")" "$C_RESET"
      fi
      sleep 1
    done
    if [ -t 1 ]; then
      printf '\r\033[K'
    fi
    if [ "$attempt" -lt 60 ]; then
      printf '  %s✔%s %-14s %slisto%s\n' "$C_OK" "$C_RESET" "$(service_label "$svc")" "$C_DIM" "$C_RESET"
    else
      failed=1
      printf '  %s✖%s %-14s no respondió · revisa: ./manage.sh logs %s\n' \
        "$C_ERR" "$C_RESET" "$(service_label "$svc")" "$svc"
    fi
  done
  return "$failed"
}

print_summary() {
  printf '\n  %s✔ servicios arriba%s\n\n' "$C_OK" "$C_RESET"
  printf '  %-14s %s\n' "PostgreSQL" "127.0.0.1:$POSTGRES_PORT · $POSTGRES_USER / $POSTGRES_PASSWORD · db $POSTGRES_DB (+ $POSTGRES_TEST_DB)"
  printf '  %-14s %s\n' "Redis" "127.0.0.1:$REDIS_PORT"
  printf '  %-14s %s\n' "Meilisearch" "http://127.0.0.1:$MEILISEARCH_PORT · key: $MEILISEARCH_KEY"
  printf '  %-14s %s\n' "MinIO" "http://127.0.0.1:$MINIO_PORT · consola http://127.0.0.1:$MINIO_CONSOLE_PORT · $MINIO_ROOT_USER / $MINIO_ROOT_PASSWORD"
  printf '  %-14s %s\n' "Mailpit" "http://127.0.0.1:$MAILPIT_UI_PORT · smtp 127.0.0.1:$MAILPIT_SMTP_PORT"
  printf '\n  %s·%s variables para Laravel: %s./manage.sh env%s\n\n' \
    "$C_DIM" "$C_RESET" "$C_BOLD" "$C_RESET"
}

# ── Acciones ─────────────────────────────────────────────────────────────────
cmd_up() {
  require_docker || return 1
  ensure_env
  printf '\n  %s▸%s Levantando servicios…\n' "$C_TITLE" "$C_RESET"
  if ! compose up -d --remove-orphans; then
    printf '\n  %s✖ docker compose up falló.%s\n\n' "$C_ERR" "$C_RESET"
    return 1
  fi
  wait_ready
  local result=$?
  print_summary
  return "$result"
}

cmd_down() {
  require_docker || return 1
  ensure_env
  printf '\n  %s▸%s Deteniendo servicios (los datos se conservan)…\n' "$C_TITLE" "$C_RESET"
  compose down --remove-orphans
}

cmd_restart() {
  require_docker || return 1
  ensure_env
  printf '\n  %s▸%s Reiniciando servicios…\n' "$C_TITLE" "$C_RESET"
  compose restart || return 1
  wait_ready
  print_summary
}

cmd_status() {
  require_docker || return 1
  load_env
  print_status
}

cmd_logs() {
  local target="${1:-}" result
  require_docker || return 1
  compose ps -a --format '{{.Service}}' >/dev/null 2>&1
  if [ -z "$target" ]; then
    if [ -t 0 ] && [ -t 1 ]; then
      choose "Logs · elige un servicio" todos $SERVICES || return 0
      target="$CHOICE_ITEM"
    else
      target="todos"
    fi
  fi
  ui_leave
  printf '\n  %s·%s logs de %s%s%s · Ctrl+C para volver\n\n' \
    "$C_DIM" "$C_RESET" "$C_BOLD" "$target" "$C_RESET"
  trap 'true' INT
  if [ "$target" = "todos" ]; then
    compose logs -f --tail=80
  else
    compose logs -f --tail=80 "$target"
  fi
  result=$?
  trap 'ui_leave; exit 130' INT TERM
  return "$result"
}

cmd_psql() {
  require_docker || return 1
  ensure_env
  ui_leave
  printf '\n  %s·%s psql %s/%s · \\q para salir\n\n' \
    "$C_DIM" "$C_RESET" "$POSTGRES_DB" "$POSTGRES_USER"
  compose exec pgsql psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"
}

cmd_redis() {
  require_docker || return 1
  ui_leave
  printf '\n  %s·%s redis-cli · exit para salir\n\n' "$C_DIM" "$C_RESET"
  compose exec redis redis-cli
}

open_url() {
  if command -v open >/dev/null 2>&1; then
    open "$1"
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$1" >/dev/null 2>&1
  else
    printf '  abre manualmente: %s\n' "$1"
    return 1
  fi
}

cmd_urls() {
  load_env
  printf '\n'
  printf '  %-16s %s\n' "Mailpit" "http://127.0.0.1:$MAILPIT_UI_PORT"
  printf '  %-16s %s\n' "MinIO consola" "http://127.0.0.1:$MINIO_CONSOLE_PORT  ($MINIO_ROOT_USER / $MINIO_ROOT_PASSWORD)"
  printf '  %-16s %s\n' "MinIO S3" "http://127.0.0.1:$MINIO_PORT  (bucket $MINIO_BUCKET)"
  printf '  %-16s %s\n' "Meilisearch" "http://127.0.0.1:$MEILISEARCH_PORT  (key $MEILISEARCH_KEY)"
  printf '  %-16s %s\n' "PostgreSQL" "127.0.0.1:$POSTGRES_PORT  ($POSTGRES_USER / $POSTGRES_PASSWORD)"
  printf '  %-16s %s\n' "Redis" "127.0.0.1:$REDIS_PORT"
  if [ -t 0 ] && [ -t 1 ]; then
    printf '\n  abrir: %s1%s Mailpit · %s2%s MinIO · %s3%s Meilisearch · %s⏎%s volver  ' \
      "$C_BOLD" "$C_RESET" "$C_BOLD" "$C_RESET" "$C_BOLD" "$C_RESET" "$C_BOLD" "$C_RESET"
    local pick
    IFS= read -r pick || pick=""
    case "$pick" in
      1) open_url "http://127.0.0.1:$MAILPIT_UI_PORT" ;;
      2) open_url "http://127.0.0.1:$MINIO_CONSOLE_PORT" ;;
      3) open_url "http://127.0.0.1:$MEILISEARCH_PORT" ;;
    esac
  fi
  printf '\n'
}

app_env_snippet() {
  cat <<EOF
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=$POSTGRES_PORT
DB_DATABASE=$POSTGRES_DB
DB_USERNAME=$POSTGRES_USER
DB_PASSWORD=$POSTGRES_PASSWORD

REDIS_CLIENT=phpredis
REDIS_HOST=127.0.0.1
REDIS_PORT=$REDIS_PORT
REDIS_PASSWORD=null
CACHE_STORE=redis
SESSION_DRIVER=redis
QUEUE_CONNECTION=redis

SCOUT_DRIVER=meilisearch
MEILISEARCH_HOST=http://127.0.0.1:$MEILISEARCH_PORT
MEILISEARCH_KEY=$MEILISEARCH_KEY

FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=$MINIO_ROOT_USER
AWS_SECRET_ACCESS_KEY=$MINIO_ROOT_PASSWORD
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=$MINIO_BUCKET
AWS_ENDPOINT=http://127.0.0.1:$MINIO_PORT
AWS_USE_PATH_STYLE_ENDPOINT=true

MAIL_MAILER=smtp
MAIL_HOST=127.0.0.1
MAIL_PORT=$MAILPIT_SMTP_PORT
EOF
}

cmd_env() {
  load_env
  local raw=0
  [ "${1:-}" = "--raw" ] && raw=1
  if [ "$raw" = 0 ]; then
    printf '\n  %s▸%s Variables para %scode/storely/.env%s\n\n' \
      "$C_TITLE" "$C_RESET" "$C_BOLD" "$C_RESET"
  fi
  app_env_snippet | sed 's/^/  /'
  if [ "$raw" = 0 ]; then
    printf '\n  %s·%s solo el bloque: %s./manage.sh env --raw >> code/storely/.env%s\n' \
      "$C_DIM" "$C_RESET" "$C_BOLD" "$C_RESET"
    if command -v pbcopy >/dev/null 2>&1 && [ -t 0 ] && [ -t 1 ]; then
      printf '  %s¿copiar al portapapeles? [s/N]%s ' "$C_DIM" "$C_RESET"
      local answer
      IFS= read -r answer || answer=""
      case "$answer" in
        s | S | y | Y)
          app_env_snippet | pbcopy
          printf '  %s✔ copiado%s\n' "$C_OK" "$C_RESET"
          ;;
      esac
    fi
    printf '\n'
  fi
}

report_line() {
  case "$1" in
    ok) printf '  %s✔%s %-34s %s%s%s\n' "$C_OK" "$C_RESET" "$2" "$C_DIM" "${3:-}" "$C_RESET" ;;
    warn) printf '  %s⚠%s %-34s %s%s%s\n' "$C_WARN" "$C_RESET" "$2" "$C_DIM" "${3:-}" "$C_RESET" ;;
    fail) printf '  %s✖%s %-34s %s%s%s\n' "$C_ERR" "$C_RESET" "$2" "$C_DIM" "${3:-}" "$C_RESET" ;;
  esac
}

cmd_doctor() {
  load_env
  local problems=0 port svc state
  printf '\n  %s▸%s Diagnóstico\n\n' "$C_TITLE" "$C_RESET"

  if command -v docker >/dev/null 2>&1; then
    report_line ok "Docker instalado" "$(docker --version 2>/dev/null | sed 's/Docker version //; s/,.*//')"
  else
    report_line fail "Docker instalado" "instala Docker Desktop"
    problems=$((problems + 1))
  fi

  if docker info >/dev/null 2>&1; then
    report_line ok "Daemon de Docker" "activo"
  else
    report_line fail "Daemon de Docker" "abre Docker Desktop"
    problems=$((problems + 1))
  fi

  if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
    report_line ok "Docker Compose" "$(docker compose version --short 2>/dev/null)"
  else
    report_line fail "Docker Compose" "plugin v2 requerido"
    problems=$((problems + 1))
  fi

  if [ -f "$COMPOSE_FILE" ]; then
    report_line ok "dev/compose.yml" "presente"
  else
    report_line fail "dev/compose.yml" "no existe"
    problems=$((problems + 1))
  fi

  if [ -f "$ENV_FILE" ]; then
    report_line ok "dev/.env" "presente"
  else
    report_line warn "dev/.env" "se crea al levantar"
  fi

  refresh_compose_status
  for svc in $SERVICES; do
    state="$(service_state "$svc")"
    if service_ready "$svc"; then
      report_line ok "$(service_label "$svc")" "respondiendo"
    elif [ "$state" = "running" ]; then
      report_line warn "$(service_label "$svc")" "arrancando"
    else
      report_line warn "$(service_label "$svc")" "detenido"
    fi
  done

  for port in "$POSTGRES_PORT" "$REDIS_PORT" "$MEILISEARCH_PORT" "$MINIO_PORT" "$MINIO_CONSOLE_PORT" "$MAILPIT_SMTP_PORT" "$MAILPIT_UI_PORT"; do
    if ! port_in_use "$port"; then
      report_line ok "puerto $port libre" ""
    elif svc="$(service_for_port "$port")" && [ "$(service_state "$svc")" = "running" ]; then
      report_line ok "puerto $port" "publicado por $(service_label "$svc")"
    else
      report_line fail "puerto $port ocupado" "otro proceso lo usa · cambia el puerto en dev/.env"
      problems=$((problems + 1))
    fi
  done

  if [ -f "$APP_ENV" ]; then
    local connection
    connection="$(grep -E '^DB_CONNECTION=' "$APP_ENV" | head -1 | cut -d= -f2)"
    if [ "$connection" = "pgsql" ]; then
      report_line ok "code/storely/.env" "DB_CONNECTION=pgsql"
    else
      report_line warn "code/storely/.env" "DB_CONNECTION=${connection:-vacío} · corre ./manage.sh env"
    fi
  else
    report_line warn "code/storely/.env" "no existe todavía"
  fi

  printf '\n'
  if [ "$problems" -eq 0 ]; then
    printf '  %s✔ sin problemas críticos%s\n\n' "$C_OK" "$C_RESET"
  else
    printf '  %s✖ %s problema(s) por resolver%s\n\n' "$C_ERR" "$problems" "$C_RESET"
  fi
  return "$problems"
}

cmd_pull() {
  require_docker || return 1
  ensure_env
  printf '\n  %s▸%s Actualizando imágenes…\n' "$C_TITLE" "$C_RESET"
  compose pull
}

cmd_reset() {
  require_docker || return 1
  ensure_env
  printf '\n  %s⚠%s Esto elimina contenedores y %sVOLÚMENES%s:\n' "$C_WARN" "$C_RESET" "$C_BOLD" "$C_RESET"
  printf '    postgres (%s), redis, meilisearch, minio (bucket %s) y mailpit.\n' "$POSTGRES_DB" "$MINIO_BUCKET"
  printf '    Escribe %sreset%s para confirmar: ' "$C_BOLD" "$C_RESET"
  local answer
  IFS= read -r answer || answer=""
  if [ "$answer" != "reset" ]; then
    printf '  cancelado, no se tocó nada.\n\n'
    return 1
  fi
  compose down -v --remove-orphans
  printf '\n  %s✔ entorno limpio · ./manage.sh up para empezar de cero%s\n\n' "$C_OK" "$C_RESET"
}

# ── Selector genérico ────────────────────────────────────────────────────────
CHOICE_ITEM=""
CHOICE_INDEX=-1

choose() {
  local title="$1"
  shift
  local items=("$@") count=$# index=0 i
  CHOICE_ITEM=""
  CHOICE_INDEX=-1
  [ "$count" -eq 0 ] && return 1

  ui_enter
  while true; do
    printf '\033[H\033[2J'
    banner
    printf '\n  %s%s%s\n\n' "$C_BOLD" "$title" "$C_RESET"
    i=0
    while [ "$i" -lt "$count" ]; do
      if [ "$i" -eq "$index" ]; then
        printf '  %s ❯ %-30s%s\n' "$C_SELECT" "${items[$i]}" "$C_RESET"
      else
        printf '    %s\n' "${items[$i]}"
      fi
      i=$((i + 1))
    done
    printf '\n  %s↑↓ mover · ⏎ aceptar · q volver%s\n' "$C_DIM" "$C_RESET"

    read_key
    case "$KEY" in
      up) index=$(((index - 1 + count) % count)) ;;
      down) index=$(((index + 1) % count)) ;;
      enter)
        CHOICE_INDEX="$index"
        CHOICE_ITEM="${items[$index]}"
        ui_leave
        return 0
        ;;
      quit)
        ui_leave
        return 1
        ;;
      [0-9])
        i=$((KEY - 1))
        if [ "$i" -ge 0 ] && [ "$i" -lt "$count" ]; then
          CHOICE_INDEX="$i"
          CHOICE_ITEM="${items[$i]}"
          ui_leave
          return 0
        fi
        ;;
    esac
  done
}

# ── Menú principal ───────────────────────────────────────────────────────────
MENU_ACTIONS=(up down restart status logs psql redis urls env doctor pull reset quit)
MENU_LABELS=(
  "Levantar servicios"
  "Detener servicios"
  "Reiniciar"
  "Ver estado"
  "Ver logs"
  "Consola SQL"
  "Consola Redis"
  "Abrir endpoints"
  "Variables para .env"
  "Diagnóstico"
  "Actualizar imágenes"
  "Borrar datos (reset)"
  "Salir"
)
MENU_HINTS=(
  "postgres, redis, meili, minio, mailpit"
  "conserva los volúmenes"
  "reinicia y espera"
  "tabla con healthchecks"
  "en vivo, Ctrl+C para volver"
  "psql en el contenedor"
  "redis-cli"
  "mailpit, minio, meilisearch"
  "bloque para code/storely/.env"
  "docker, puertos, app .env"
  "docker compose pull"
  "elimina contenedores y volúmenes"
  "cerrar el panel"
)

run_action() {
  case "$1" in
    up) cmd_up ;;
    down) cmd_down ;;
    restart) cmd_restart ;;
    status) cmd_status ;;
    logs) cmd_logs ;;
    psql) cmd_psql ;;
    redis) cmd_redis ;;
    urls) cmd_urls ;;
    env) cmd_env ;;
    doctor) cmd_doctor ;;
    pull) cmd_pull ;;
    reset) cmd_reset ;;
    *) return 0 ;;
  esac
}

interactive_main() {
  local selected=0 count="${#MENU_ACTIONS[@]}"
  ui_enter
  while true; do
    ui_draw "$selected"
    read_key
    case "$KEY" in
      up) selected=$(((selected - 1 + count) % count)) ;;
      down) selected=$(((selected + 1) % count)) ;;
      enter | right)
        if [ "${MENU_ACTIONS[$selected]}" = "quit" ]; then
          ui_leave
          printf '\n  %shasta luego%s\n\n' "$C_DIM" "$C_RESET"
          return 0
        fi
        ui_leave
        printf '\033[2J\033[H'
        run_action "${MENU_ACTIONS[$selected]}"
        press_enter
        ui_enter
        ;;
      quit)
        ui_leave
        printf '\n  %shasta luego%s\n\n' "$C_DIM" "$C_RESET"
        return 0
        ;;
    esac
  done
}

# ── CLI ──────────────────────────────────────────────────────────────────────
usage() {
  banner
  cat <<'EOF'

  Servicios: PostgreSQL 16 · Redis 7 · Meilisearch v1 · MinIO (S3) · Mailpit

  Uso:
    ./manage.sh [comando]

  Comandos:
    up                  levanta los servicios y espera healthchecks
    down                detiene los servicios (datos intactos)
    restart             reinicia
    status              estado actual
    logs [servicio]     logs en vivo (vacío = todos)
    psql                consola SQL en postgres
    redis               redis-cli
    urls                endpoints y credenciales
    env [--raw]         variables para code/storely/.env
    doctor              diagnóstico del entorno
    pull                actualiza las imágenes
    reset               borra contenedores y volúmenes

  Sin argumentos abre el menú interactivo.
  Configuración: dev/.env (se crea desde dev/.env.example).
EOF
  printf '\n'
}

main() {
  load_env
  trap cleanup EXIT
  trap 'ui_leave; exit 130' INT TERM

  local command="${1:-}"
  shift || true

  case "$command" in
    "") if [ -t 0 ] && [ -t 1 ]; then interactive_main; else usage; fi ;;
    up | start) cmd_up ;;
    down | stop) cmd_down ;;
    restart) cmd_restart ;;
    status | ps) cmd_status ;;
    logs) cmd_logs "${1:-}" ;;
    psql | sql) cmd_psql ;;
    redis) cmd_redis ;;
    urls | open) cmd_urls ;;
    env) cmd_env "${1:-}" ;;
    doctor | check) cmd_doctor ;;
    pull) cmd_pull ;;
    reset) cmd_reset ;;
    menu) interactive_main ;;
    help | -h | --help) usage ;;
    *)
      printf '\n  %s✖ comando desconocido:%s %s\n' "$C_ERR" "$C_RESET" "$command"
      usage
      exit 1
      ;;
  esac
}

main "$@"
