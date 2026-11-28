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
  # su azzera il PATH, quindi il Node della feature "node" va aggiunto dentro il comando
  su "$_REMOTE_USER" -c 'export PATH=/usr/local/share/nvm/current/bin:$PATH && npm install -g @openchamber/web'
fi
