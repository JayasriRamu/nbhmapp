#!/usr/bin/env bash
set -euo pipefail

# Lean is installed through elan; make the toolchain visible to non-login shells.
export PATH="${HOME}/.elan/bin:${PATH}"

cd "$(dirname "$0")/.."
cd verification/nbhm_verify
lake env lean NbhmVerify/CoveringSpaces.lean
