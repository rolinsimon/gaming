# 🎰 Aloha Kumu Slot Game Framework

Welcome to the **Kumu Framework** – a modular, renderer-agnostic engine for building high-quality slot games. It powers features like **custom reels** and the innovative **BoosterBelt™** mechanic, while staying flexible and performant.

---

## 🚀 Key Features

- **🧩 Modular Architecture** – Swap or extend components to match your design.
- **🎨 Full Customization** – Tweak reels, symbols, pay tables, and bonus features.
- **💰 BoosterBelt™** – Multi-directional cascading for emergent gameplay.
- **⚡ High Performance** – Smooth animations and responsive updates.
- **🎥 Renderer Agnostic** – Clean separation between game logic and rendering.

---

## ✅ Prerequisites

- Node.js 18+ (for tooling) and Git
- Bun (package manager and runner)

Install Bun:

```sh
curl -fsSL https://bun.sh/install | bash
# then restart your shell or: source ~/.bashrc  # or ~/.zshrc
```

Verify installation:

```sh
bun --version
```

---

## 📚 Getting Started

1. Clone the slot template and enter the project directory

```sh
git clone git@gitlab.com:aloha-gaming/game-clients/slot-template.git new-slot-game
cd new-slot-game
```

2. Initialize submodules and install dependencies (with Bun)

```sh
git submodule update --init
bun install
```

3. Start the local dev server

```sh
bun run start
```

> Tip: Some templates use a `dev` script. If so, run `bun run dev`.

---

## 🔧 Common Tasks (with Bun)

- Lint sources

```sh
bun run lint
```

- Auto-fix lint issues

```sh
bun run lint-fix
```

- Generate API docs (TypeDoc)

```sh
bun run typedoc
```

---

## KMS

KMS is the opt-in mock comms layer for driving spins from fixture data in debug and staging builds.

See [docs/kms-developer-guide.md](docs/kms-developer-guide.md) for how to enable it (`KMS=1`), wire a game, author fixtures, and use the debug UI.

---

## 📦 About This Package

This repository (`aloha-kumu`) provides the core slot framework used by game clients. It includes services, components, and utilities designed to be composed by your game’s client project.

If you’re working inside this repo directly, install dependencies and run tools with Bun as shown above. Scripts are defined in `package.json` and are Bun-friendly (e.g., `bunx typedoc`).

---

## 🤝 Support

- Issues: open tickets on the project’s tracker
- Internal docs: see `tools/`, `src/services/`, and `src/components/` for examples and conventions

Happy building! 🌺
