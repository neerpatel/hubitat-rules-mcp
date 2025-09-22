# Hubitat Rules MCP Server - AI Coding Instructions

This project implements a Model Context Protocol (MCP) server for intelligent Hubitat home automation assistance, focusing on Rules Machine integration and guidance.

## Project Architecture

### Core Structure

```
src/
├── index.ts              # MCP server entry point with handler registration
├── tools/                # MCP tools (rule-analyzer, rule-executor, rule-template, device-finder, hub-integration)
├── resources/            # MCP resources (devices, capabilities, patterns, api-docs)
├── prompts/              # MCP prompts (rule-guidance, troubleshoot, best-practices)
├── types/                # TypeScript definitions (hubitat.ts, rules-api.ts, mcp.ts)
└── utils/                # API clients (hubitat-api.ts, rules-client.ts, template-gen.ts)
```

### Key Design Principles

**MCP Server Pattern**: This is a Model Context Protocol server that provides:

- **Tools** for executing actions (rule control, device discovery, template generation)
- **Resources** for knowledge bases (device capabilities, automation patterns)
- **Prompts** for interactive guidance (rule creation, troubleshooting)

**Rules Machine Integration**: The server works WITH Hubitat Rules Machine, not as a replacement:

- ✅ Controls existing rules via API (run/stop/pause/resume)
- ✅ Provides expert guidance for manual rule creation
- ✅ Analyzes and optimizes existing automations
- ❌ Cannot directly create/modify rules (platform limitation)

## Implementation Patterns

### MCP Tool Structure

Each tool follows this pattern:

```typescript
export const toolName = {
  definition: {
    name: "tool_name",
    description: "Clear description of what the tool does",
    inputSchema: {
      /* JSON Schema for validation */
    },
  } as Tool,

  async execute(args: any) {
    try {
      // Implementation logic
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  },
};
```

### API Client Pattern

Utility classes handle external API interactions:

```typescript
class RulesClient {
  constructor(hubIP: string, accessToken: string) {}

  async executeRuleAction(ruleIds: string[], action: RuleAction) {
    // Rules Machine API calls
  }

  async setHubVariable(name: string, value: string) {
    // Hub variable manipulation
  }
}
```

### Template Generation Pattern

Rule templates provide step-by-step manual implementation guidance:

```typescript
interface RuleTemplate {
  name: string;
  triggers: TriggerTemplate[];
  conditions?: ConditionTemplate[];
  actions: ActionTemplate[];
  complexity: "simple" | "intermediate" | "advanced";
}
```

## Development Workflows

### MCP Server Development

```bash
npm install @modelcontextprotocol/sdk
npx tsc --init
npm run dev  # Uses ts-node for development
npm run build && npm start  # Production build
```

### Testing with MCP Clients

- Test tools, resources, and prompts using Claude Desktop or compatible MCP clients
- Validate JSON Schema compliance for tool inputs
- Test error handling and edge cases

### API Integration Testing

- Test Rules Machine API endpoints with actual Hubitat hub
- Validate device discovery and capability detection
- Test rule control operations (run/stop/pause/resume)

## Critical Dependencies

### External APIs

- **Hubitat Maker API**: Device discovery and control
- **Rules Machine API**: Rule management and execution
- **Hub Variables API**: Cross-rule data sharing

### MCP Framework

- All tools must return proper MCP response format
- Resources provide static knowledge bases
- Prompts generate context-aware assistance

## Code Conventions

### TypeScript Types

- Define comprehensive interfaces in `src/types/`
- Use strict typing for API responses and rule structures
- Separate Hubitat-specific types from MCP types

### Error Handling

- Always return MCP-compliant error responses
- Log errors but don't expose sensitive information
- Provide actionable error messages for users

### API Client Design

- Use dependency injection for API credentials
- Implement proper timeout and retry logic
- Handle network failures gracefully

## Integration Points

### Hubitat Platform Constraints

- Rules Machine has NO API for rule creation/modification
- Focus on guidance, control, and analysis of existing rules
- Respect platform security model and limitations

### Cross-System Integration

- Hub variables enable data sharing between rules and external systems
- Private booleans provide rule-internal state management
- Subroutines allow modular rule architecture

## Testing Strategy

- Unit test individual MCP tools and utilities
- Integration test with actual Hubitat hub when possible
- Mock API responses for CI/CD environments
- Validate MCP protocol compliance

## Deployment Notes

- MCP servers run as stdio transport processes
- Configure connection details via environment variables
- Ensure proper access token security for Hubitat APIs
