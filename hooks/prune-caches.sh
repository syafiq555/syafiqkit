#!/bin/sh
plugin_root=$(printf '%s' "$1" | /usr/bin/tr '\\' '/')
plugin_root=${plugin_root%/}
versions_dir=$(/usr/bin/dirname "$plugin_root")
case "$versions_dir" in
  */plugins/cache/syafiqkit/syafiqkit) ;;
  *)
    config_dir=${CLAUDE_CONFIG_DIR:-${HOME:+$HOME/.claude}}
    config_dir=$(printf '%s' "$config_dir" | /usr/bin/tr '\\' '/')
    config_dir=${config_dir%/}
    [ -n "$config_dir" ] && versions_dir="$config_dir/plugins/cache/syafiqkit/syafiqkit"
    ;;
esac

log=
if [ -n "$CLAUDE_PLUGIN_DATA" ] && /bin/mkdir -p "$CLAUDE_PLUGIN_DATA" 2>/dev/null; then
  log="$CLAUDE_PLUGIN_DATA/prune.log"
  if [ -f "$log" ]; then
    /usr/bin/tail -n 300 "$log" > "$log.tmp" 2>/dev/null && /bin/mv -f "$log.tmp" "$log"
  fi
fi
note() {
  [ -n "$log" ] || return 0
  printf '%s %s\n' "$(/bin/date '+%Y-%m-%d %H:%M:%S')" "$1" >> "$log"
}
note "run ${plugin_root##*/}"
[ "$versions_dir" = "$(/usr/bin/dirname "$plugin_root")" ] || note "  source checkout, pruning $versions_dir"

case "$versions_dir" in
  */plugins/cache/syafiqkit/syafiqkit)
    set -- "$versions_dir"/.pruning-*
    [ -e "$1" ] && note "  leftover $# from an earlier run"
    {
      /bin/ls -1t "$versions_dir"/*/.orphaned_at 2>/dev/null | /usr/bin/tail -n +11 |
        while IFS= read -r marker; do
          /usr/bin/find "$marker" -mmin +1440 2>/dev/null
        done
      /usr/bin/find "$versions_dir" -mindepth 2 -maxdepth 2 -type f -name .orphaned_at -mtime +7 2>/dev/null
    } |
      while IFS= read -r marker; do
        case "$marker" in
          "$versions_dir"/[!.]*/.orphaned_at) ;;
          *) continue ;;
        esac
        old_version=$(/usr/bin/dirname "$marker")
        [ "$old_version" != "$plugin_root" ] || continue
        if /bin/mv -- "$old_version" "$versions_dir/.pruning-${old_version##*/}-$$" 2>/dev/null; then
          note "  retired ${old_version##*/}"
        fi
      done
    set -- "$versions_dir"/.pruning-*
    if [ -e "$1" ]; then
      ( /bin/rm -rf -- "$@" ) </dev/null >/dev/null 2>&1 &
    fi
    ;;
esac

[ -n "$HOME" ] || exit 0
cache="$HOME/.claude/doc-pane-cache"
[ -d "$cache" ] || exit 0

/usr/bin/find "$cache/typeset" -maxdepth 1 -name '*.ok' -mtime +7 2>/dev/null |
  while IFS= read -r done_marker; do
    key=${done_marker%.ok}
    /bin/rm -f -- "$done_marker" "$key".json "$key"-*.png
  done

/usr/bin/find "$cache/typeset" -maxdepth 1 \( -name '*.png' -o -name '*.json' \) -mtime +7 2>/dev/null |
  while IFS= read -r stray; do
    stem=${stray%.*}
    stem=${stem%-[0-9]*}
    [ -e "$stem.ok" ] || /bin/rm -f -- "$stray"
  done
/usr/bin/find "$cache/answers" -maxdepth 1 -type f -mtime +7 -delete 2>/dev/null
/usr/bin/find "$cache" -maxdepth 1 -name '*.jpg' -mtime +7 -delete 2>/dev/null

exit 0
