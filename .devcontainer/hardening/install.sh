#!/usr/bin/env bash
set -euo pipefail

# Le cartelle esistono già nell'immagine, di proprietà dell'utente: un volume
# nuovo montato sopra ne eredita il proprietario, quindi non serve più il
# "sudo chown" all'avvio.
su "$_REMOTE_USER" -c 'mkdir -p ~/.config/gh ~/.local/share/opencode ~/.config/opencode ~/.config/openchamber ~/.claude ~/.config/devcontainer-git'

# Niente sudo: un agente nel container non può diventare root.
# Per installare pacchetti si passa da una feature e da un rebuild.
rm -f "/etc/sudoers.d/$_REMOTE_USER"
