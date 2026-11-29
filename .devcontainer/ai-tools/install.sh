#!/usr/bin/env bash
set -euo pipefail

# Si installa come utente del container (vscode), non come root,
# poi si crea un link in /usr/local/bin così il comando c'è in ogni terminale.

if [ "$OPENCODE" = "true" ]; then
  # Installer v2: npm "opencode-ai" e opencode.ai/install danno la 1.x
  su "$_REMOTE_USER" -c 'curl -fsSL https://opencode.ai/v2/install | bash -s -- --no-modify-path'
  ln -sf "$_REMOTE_USER_HOME/.opencode/bin/opencode" /usr/local/bin/opencode
fi

if [ "$CLAUDE" = "true" ]; then
  su "$_REMOTE_USER" -c 'curl -fsSL https://claude.ai/install.sh | bash'
  ln -sf "$_REMOTE_USER_HOME/.local/bin/claude" /usr/local/bin/claude
fi

if [ "$OPENCHAMBER" = "true" ]; then
  # OpenChamber richiede Node >= 24.14, il progetto Node 22: OpenChamber ha un Node 24 suo,
  # separato da nvm, così il Node del progetto resta quello della feature "node".
  NODE_DIR=/usr/local/lib/openchamber-node
  ARCH=$(dpkg --print-architecture | sed 's/amd64/x64/')
  TARBALL=$(curl -fsSL https://nodejs.org/dist/latest-v24.x/SHASUMS256.txt | grep -oE "node-v24\.[0-9.]+-linux-${ARCH}\.tar\.gz" | head -1)
  mkdir -p "$NODE_DIR"
  chown "$_REMOTE_USER" "$NODE_DIR"
  su "$_REMOTE_USER" -c "curl -fsSL https://nodejs.org/dist/latest-v24.x/$TARBALL | tar -xz -C $NODE_DIR --strip-components=1"

  # su azzera il PATH: il Node 24 va messo davanti solo per questa installazione
  su "$_REMOTE_USER" -c "export PATH=$NODE_DIR/bin:\$PATH && npm install -g @openchamber/web"

  # Il comando "openchamber" lancia lo script con il Node 24, senza cambiare il PATH:
  # terminali e agenti avviati da OpenChamber continuano a usare il Node del progetto.
  printf '#!/bin/sh\nexec %s %s "$@"\n' "$NODE_DIR/bin/node" "$(readlink -f "$NODE_DIR/bin/openchamber")" > /usr/local/bin/openchamber
  chmod 755 /usr/local/bin/openchamber
fi
