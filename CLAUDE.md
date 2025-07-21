# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This directory contains documentation about Model Context Protocol (MCP) clients. The main file is `mcp-data.md`, which contains a comprehensive list of applications that support MCP integrations and their feature support matrix.

## Project Structure

```
mcp-server/
└── mcp-data.md    # Large (765.9KB) markdown file listing MCP clients and their features
```

## Working with the Documentation

The `mcp-data.md` file is too large to read in a single operation (exceeds 256KB limit). When working with this file:
- Use the `Read` tool with `offset` and `limit` parameters to read specific sections
- Use the `Grep` tool to search for specific clients or features
- The file contains a feature support matrix table starting around line 13

## Content Overview

The documentation tracks MCP client support for:
- Resources
- Prompts
- Tools
- Discovery
- Sampling
- Roots
- Elicitation

Each client entry includes its support status for these features using ✅ (supported), ❌ (not supported), ⚠️ (partial support), or ❓ (unknown).