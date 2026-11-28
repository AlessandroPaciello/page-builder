#!/usr/bin/env bash
set -e

# L'opzione "packages" arriva come variabile PACKAGES (nome in maiuscolo)
PACKAGES="${PACKAGES:-jq htop}"

echo "Installo: $PACKAGES"
apt-get update
apt-get install -y --no-install-recommends $PACKAGES
rm -rf /var/lib/apt/lists/*

# Esempio di configurazione per l'utente del container
# (_REMOTE_USER e _REMOTE_USER_HOME sono messe a disposizione dagli strumenti dev container)
echo 'alias ll="ls -la"' >> "${_REMOTE_USER_HOME}/.bashrc"