SHELL := /bin/sh
.DEFAULT_GOAL := run

PYTHON ?= python3
VENV_DIR ?= venv
VENV_PYTHON := $(abspath $(VENV_DIR))/bin/python
VENV_PIP := $(abspath $(VENV_DIR))/bin/pip
NPM ?= npm
CARGO ?= cargo
MODE ?= gui

# Package mirrors: primary first, fallbacks after.
PYPI_MIRRORS ?= https://mirror-pypi.runflare.com/simple https://mirror.iranserver.com/pypi/simple
NPM_MIRRORS ?= https://mirror-npm.runflare.com https://mirrors.pardisco.co/npm https://mirror.iranserver.com/npm
CARGO_MIRRORS ?= https://cargo.hyperclouds.ir/crates.io-index.git https://index.rust-meetup.ir/

PY_STAMP := $(VENV_DIR)/.requirements-installed
NPM_STAMP := desktop/node_modules/.deps-installed
CARGO_STAMP := desktop/src-tauri/target/.cargo-fetched

.PHONY: all run install deps install-python install-js install-rust \
	gui tui pygame test build clean distclean help

all: run

help:
	@echo "Connect Four - one-command install and run"
	@echo ""
	@echo "  make                 Install dependencies and launch the desktop GUI"
	@echo "  make run MODE=tui    Install dependencies and launch a specific mode"
	@echo "                       MODE: gui (default), tui, pygame"
	@echo "  make install         Install Python venv, JS, and Rust dependencies"
	@echo "  make gui             Install and run the Tauri desktop app"
	@echo "  make tui             Install and run the terminal UI"
	@echo "  make pygame          Install and run the legacy Pygame GUI"
	@echo "  make test            Run TypeScript, UI, Rust, and Python checks"
	@echo "  make build           Build the desktop app"
	@echo "  make clean           Remove venv and frontend build output"
	@echo "  make distclean       Also remove node_modules and Cargo target"

run: deps
	@echo "==> Starting Connect Four (mode: $(MODE))"
	@cd src && $(VENV_PYTHON) main.py --mode $(MODE)

install: deps

deps: install-python install-js install-rust

# ----------------------------------------------------------------------
# Python virtual environment
# ----------------------------------------------------------------------

$(VENV_DIR)/bin/python:
	@echo "==> Creating Python virtual environment in $(VENV_DIR)/"
	$(PYTHON) -m venv $(VENV_DIR)

$(PY_STAMP): $(VENV_DIR)/bin/python requirements.txt
	@set -e; \
	for index in $(PYPI_MIRRORS); do \
		echo "==> Installing Python dependencies from $$index"; \
		if "$(VENV_PIP)" install --disable-pip-version-check --timeout 30 --retries 1 --index-url "$$index" -r requirements.txt; then \
			touch "$(PY_STAMP)"; exit 0; \
		fi; \
		echo "!! pip failed via $$index; trying next mirror"; \
	done; \
	echo "Error: could not install Python dependencies from any mirror"; exit 1

install-python: $(PY_STAMP)

# ----------------------------------------------------------------------
# Node / frontend dependencies
# ----------------------------------------------------------------------

$(NPM_STAMP): desktop/package.json desktop/package-lock.json
	@set -e; \
	mkdir -p desktop/node_modules; \
	for registry in $(NPM_MIRRORS); do \
		echo "==> Installing JS dependencies from $$registry"; \
		if (cd desktop && $(NPM) install --registry="$$registry" --replace-registry-host=always --include=dev --no-audit --no-fund); then \
			touch "$(NPM_STAMP)"; exit 0; \
		fi; \
		echo "!! npm install failed via $$registry; trying next mirror"; \
	done; \
	echo "Error: could not install JS dependencies from any mirror"; exit 1

install-js: $(NPM_STAMP)

# ----------------------------------------------------------------------
# Rust / Tauri dependencies
# Uses the existing Cargo configuration first; fallbacks are passed as
# per-command --config flags so ~/.cargo/config.toml is never modified.
# ----------------------------------------------------------------------

$(CARGO_STAMP): desktop/src-tauri/Cargo.toml desktop/src-tauri/Cargo.lock
	@set -e; \
	mkdir -p desktop/src-tauri/target; \
	echo "==> Fetching Rust dependencies with the default Cargo configuration"; \
	if (cd desktop/src-tauri && CARGO_NET_RETRY=1 CARGO_HTTP_TIMEOUT=20 $(CARGO) fetch --locked); then \
		touch "$(CARGO_STAMP)"; exit 0; \
	fi; \
	for mirror in $(CARGO_MIRRORS); do \
		echo "==> Retrying Cargo fetch via $$mirror"; \
		if (cd desktop/src-tauri && CARGO_NET_RETRY=1 CARGO_HTTP_TIMEOUT=20 $(CARGO) \
			--config 'source.crates-io.replace-with="mirror"' \
			--config "source.mirror.registry=\"$$mirror\"" \
			fetch --locked); then \
			touch "$(CARGO_STAMP)"; exit 0; \
		fi; \
		echo "!! Cargo fetch failed via $$mirror"; \
	done; \
	echo "Error: could not fetch Rust dependencies"; exit 1

install-rust: $(CARGO_STAMP)

# ----------------------------------------------------------------------
# Run and build
# ----------------------------------------------------------------------

gui: deps
	@cd src && $(VENV_PYTHON) main.py --mode gui

tui: deps
	@cd src && $(VENV_PYTHON) main.py --mode tui

pygame: deps
	@cd src && $(VENV_PYTHON) main.py --mode pygame

test: deps
	cd desktop && $(NPM) run typecheck
	cd desktop && $(NPM) run test
	cd desktop && $(NPM) run build
	cd desktop && $(NPM) run test:ui
	cd desktop/src-tauri && $(CARGO) check --locked
	cd src && $(VENV_PYTHON) -m py_compile *.py
	$(VENV_PYTHON) -m unittest discover -s tests -v

build: deps
	cd desktop && $(NPM) run tauri build

clean:
	rm -rf $(VENV_DIR) desktop/dist __pycache__ src/__pycache__

distclean: clean
	rm -rf desktop/node_modules desktop/src-tauri/target desktop/src-tauri/gen
