# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This repository is a collection of MCP (Model Context Protocol) servers for Claude Code. It contains multiple MCP server implementations and documentation about MCP clients and their feature support.

## Project Structure

```
server-mcp/
├── github-mcp-server/        # GitHub integration MCP server
│   ├── src/                  # Source code (TypeScript)
│   ├── docs/                 # Obsidian documentation
│   └── package.json          # Node.js project config
├── ssh-mcp-server/           # SSH administration MCP server
│   ├── src/                  # Source code (TypeScript)
│   ├── docs/                 # Obsidian documentation
│   └── dist/                 # Compiled JavaScript
├── obsidian-vault/           # Learning roadmap for MCP
│   ├── 00-Meta/             # Index and progress tracking
│   └── 01-Fundamentos/      # MCP fundamentals
├── roadmap-mcp/             # MCP development guide (10 chapters)
├── scripts/                  # Utility scripts
│   ├── build-all.sh         # Build all servers
│   ├── new-server.sh        # Create new server template
│   └── setup-github.sh      # GitHub setup script
├── mcp-data.md              # Large (765.9KB) file with MCP clients info
├── claude-config-example.json # Example Claude configuration
└── README.md                # Main repository documentation
```

## Working with MCP Servers

Each MCP server follows a standard structure:
- **src/index.ts**: Main server entry point
- **src/tools/**: MCP tool implementations
- **src/resources/**: Resource providers
- **src/prompts/**: Guided prompts
- **src/utils/**: Utility functions
- **src/types/**: TypeScript type definitions

## Working with the Documentation

### mcp-data.md File
The `mcp-data.md` file is too large to read in a single operation (exceeds 256KB limit). When working with this file:
- Use the `Read` tool with `offset` and `limit` parameters to read specific sections
- Use the `Grep` tool to search for specific clients or features
- The file contains a feature support matrix table starting around line 13

### Documentation Content
The documentation tracks MCP client support for:
- Resources
- Prompts
- Tools
- Discovery
- Sampling
- Roots
- Elicitation

Each client entry includes its support status for these features using ✅ (supported), ❌ (not supported), ⚠️ (partial support), or ❓ (unknown).

## Development Standards

### Technology Stack
- **Runtime**: Node.js 18+
- **Language**: TypeScript with strict mode
- **Framework**: @modelcontextprotocol/sdk
- **Validation**: Zod for schemas
- **Build**: tsc for compilation

### Naming Conventions
- **Servers**: `[domain]-mcp-server` (e.g., `ssh-mcp-server`, `github-mcp-server`)
- **Tools**: `[domain]_[action]` (e.g., `ssh_connect`, `github_create_issue`)
- **Resources**: `[domain]://[resource]` (e.g., `ssh://connections`)
- **Prompts**: `[domain]_[purpose]` (e.g., `ssh_health_check`)

### Required Features for New Servers
- ✅ Security: Input validation and sanitization
- ✅ Auditing: Logging of all operations
- ✅ Documentation: Complete Obsidian docs
- ✅ Testing: Unit and integration tests
- ✅ TypeScript: Strict typing
- ✅ Error Handling: Robust error management