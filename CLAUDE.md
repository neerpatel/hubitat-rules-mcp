# 🤖 Hubitat Rules Machine MCP Server

### Model Context Protocol Server for Intelligent Home Automation

![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue) ![MCP](https://img.shields.io/badge/MCP-Server-green) ![Hubitat](https://img.shields.io/badge/Hubitat-Rules%20Machine-orange) ![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue)

🏠 **An intelligent MCP server that helps manage, analyze, and optimize Hubitat Rules Machine automations using natural language.**

Transform your home automation workflow with AI assistance for rule analysis, device management, and automation guidance - working within Rules Machine's existing capabilities.

---

## 📋 Project Overview

### 🎯 Goals

| Goal | Description |
|------|-------------|
| 🧠 **Intelligent Rule Analysis** | Analyze existing rules and suggest improvements |
| 🔍 **Rule Management & Control** | Execute, pause, resume rules via Rules Machine API |
| 📚 **Device Knowledge Base** | Provide device capabilities and compatibility info |
| 🔧 **Automation Templates** | Generate rule logic for manual implementation |
| 🎨 **Best Practices** | Enforce Hubitat automation best practices |
| 🔗 **Integration Assistance** | Help connect Rules Machine with external systems |

### 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Claude AI     │◄──►│   MCP Server    │◄──►│  Hubitat Hub    │
│                 │    │  (TypeScript)   │    │ (Rules Machine) │
│  ┌─────────────┐│    │                 │    │                 │
│  │   Natural   ││    │  ┌─────────────┐│    │  ┌─────────────┐│
│  │  Language   ││    │  │    Tools    ││    │  │   Devices   ││
│  │  Analysis   ││    │  │  Resources  ││    │  │ Existing    ││
│  └─────────────┘│    │  │   Prompts   ││    │  │   Rules     ││
└─────────────────┘    │  └─────────────┘│    │  └─────────────┘│
                       └─────────────────┘    └─────────────────┘

                    ┌─────────────────────────────────────┐
                    │        Rules Machine API             │
                    │  • Execute rules (run/stop/pause)   │
                    │  • Hub variable manipulation        │
                    │  • Rule discovery and listing       │
                    │  • Boolean variable control         │
                    └─────────────────────────────────────┘
```

---

## 🚀 Getting Started

### 📦 Prerequisites

| Requirement | Version | Purpose |
|-------------|---------|---------|
| **Node.js** | 18+ | TypeScript runtime |
| **TypeScript** | 5.0+ | Type-safe development |
| **Hubitat Hub** | 2.3.4+ | Target automation platform |
| **MCP SDK** | Latest | Protocol implementation |

### 🛠️ Project Setup

```bash
# Create MCP server project
mkdir hubitat-rules-mcp
cd hubitat-rules-mcp

# Initialize TypeScript project
npm init -y
npm install -D typescript @types/node ts-node nodemon
npm install @modelcontextprotocol/sdk

# Create TypeScript config
npx tsc --init
```

### 📁 Project Structure

```
hubitat-rules-mcp/
├── src/
│   ├── index.ts              # MCP server entry point
│   ├── tools/                # MCP tools implementation
│   │   ├── rule-analyzer.ts  # Analyze existing rules
│   │   ├── rule-executor.ts  # Execute/control rules via API
│   │   ├── rule-template.ts  # Generate rule templates for manual creation
│   │   ├── device-finder.ts  # Device capability lookup
│   │   └── hub-integration.ts # Hub variable and API management
│   ├── resources/            # MCP resources
│   │   ├── devices.ts        # Device knowledge base
│   │   ├── capabilities.ts   # Hubitat capabilities reference
│   │   ├── patterns.ts       # Common automation patterns
│   │   └── api-docs.ts       # Rules Machine API reference
│   ├── prompts/              # MCP prompts
│   │   ├── rule-guidance.ts  # Rule creation guidance prompts
│   │   ├── troubleshoot.ts   # Debugging prompts
│   │   └── best-practices.ts # Automation best practices
│   ├── types/                # TypeScript definitions
│   │   ├── hubitat.ts        # Hubitat-specific types
│   │   ├── rules-api.ts      # Rules Machine API types
│   │   └── mcp.ts            # MCP extension types
│   └── utils/                # Utility functions
│       ├── hubitat-api.ts    # Hubitat API client
│       ├── rules-client.ts   # Rules Machine API client
│       └── template-gen.ts   # Template generation utilities
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🔧 Core Implementation

### 1️⃣ Server Entry Point (`src/index.ts`)

```typescript
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// Import our tools, resources, and prompts
import { ruleAnalyzerTool } from './tools/rule-analyzer.js';
import { ruleExecutorTool } from './tools/rule-executor.js';
import { ruleTemplateTool } from './tools/rule-template.js';
import { deviceFinderTool } from './tools/device-finder.js';
import { hubIntegrationTool } from './tools/hub-integration.js';

import { deviceResources } from './resources/devices.js';
import { capabilityResources } from './resources/capabilities.js';
import { patternResources } from './resources/patterns.js';

import { ruleGuidancePrompt } from './prompts/rule-guidance.js';
import { troubleshootPrompt } from './prompts/troubleshoot.js';
import { bestPracticesPrompt } from './prompts/best-practices.js';

class HubitatRulesMCPServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: 'hubitat-rules-mcp',
        version: '1.0.0',
        description: 'MCP server for Hubitat Rules Machine automation assistance',
      },
      {
        capabilities: {
          tools: {},
          resources: {},
          prompts: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers() {
    // Tools handler
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        ruleAnalyzerTool.definition,
        ruleExecutorTool.definition,
        ruleTemplateTool.definition,
        deviceFinderTool.definition,
        hubIntegrationTool.definition,
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      switch (name) {
        case 'analyze_rule':
          return await ruleAnalyzerTool.execute(args);
        case 'execute_rule':
          return await ruleExecutorTool.execute(args);
        case 'generate_template':
          return await ruleTemplateTool.execute(args);
        case 'find_devices':
          return await deviceFinderTool.execute(args);
        case 'hub_integration':
          return await hubIntegrationTool.execute(args);
        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    });

    // Resources handler
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => ({
      resources: [
        ...deviceResources.list(),
        ...capabilityResources.list(),
        ...patternResources.list(),
      ],
    }));

    // Prompts handler
    this.server.setRequestHandler(ListPromptsRequestSchema, async () => ({
      prompts: [
        ruleGuidancePrompt.definition,
        troubleshootPrompt.definition,
        bestPracticesPrompt.definition,
      ],
    }));

    this.server.setRequestHandler(GetPromptRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      switch (name) {
        case 'rule_guidance':
          return await ruleGuidancePrompt.execute(args);
        case 'troubleshoot_rule':
          return await troubleshootPrompt.execute(args);
        case 'best_practices':
          return await bestPracticesPrompt.execute(args);
        default:
          throw new Error(`Unknown prompt: ${name}`);
      }
    });
  }

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
  }
}

// Start the server
const server = new HubitatRulesMCPServer();
server.start().catch(console.error);
```

### 2️⃣ Rule Executor Tool (`src/tools/rule-executor.ts`)

```typescript
import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { HubitatAPI } from '../utils/hubitat-api.js';
import { RulesClient } from '../utils/rules-client.js';

export const ruleExecutorTool = {
  definition: {
    name: 'execute_rule',
    description: 'Execute, control, and manage Rules Machine rules via API',
    inputSchema: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['run', 'stop', 'pause', 'resume', 'list', 'get_status'],
          description: 'Action to perform on the rule(s)',
        },
        rule_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Rule IDs to operate on (optional for list action)',
        },
        hubitat_ip: {
          type: 'string',
          description: 'Hubitat hub IP address',
        },
        access_token: {
          type: 'string',
          description: 'Access token for Rules Machine API',
        },
        hub_variable: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            value: { type: 'string' },
          },
          description: 'Hub variable to set (for variable manipulation)',
        },
      },
      required: ['action', 'hubitat_ip', 'access_token'],
    },
  } as Tool,

  async execute(args: any) {
    try {
      const { action, rule_ids, hubitat_ip, access_token, hub_variable } = args;
      
      const rulesClient = new RulesClient(hubitat_ip, access_token);
      
      switch (action) {
        case 'list':
          const rules = await rulesClient.getRuleList();
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                action: 'list_rules',
                rules: rules,
                count: rules.length,
              }, null, 2),
            }],
          };
          
        case 'run':
        case 'stop':
        case 'pause':
        case 'resume':
          if (!rule_ids || rule_ids.length === 0) {
            throw new Error(`Rule IDs required for action: ${action}`);
          }
          
          const results = await rulesClient.executeRuleAction(rule_ids, action);
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                action: action,
                rule_ids: rule_ids,
                results: results,
                success: true,
              }, null, 2),
            }],
          };
          
        case 'get_status':
          if (!rule_ids || rule_ids.length === 0) {
            throw new Error('Rule IDs required for status check');
          }
          
          const status = await rulesClient.getRuleStatus(rule_ids);
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                action: 'rule_status',
                status: status,
              }, null, 2),
            }],
          };
          
        default:
          throw new Error(`Unknown action: ${action}`);
      }
    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: `Error executing rule action: ${error.message}`,
        }],
        isError: true,
      };
    }
  },
};
```

### 3️⃣ Rule Template Tool (`src/tools/rule-template.ts`)

``` typescript
import { Tool } from '@modelcontextprotocol/sdk/types.js';

export const ruleTemplateTool = {
  definition: {
    name: 'generate_template',
    description: 'Generate detailed rule templates and step-by-step instructions for manual creation in Rules Machine',
    inputSchema: {
      type: 'object',
      properties: {
        automation_goal: {
          type: 'string',
          description: 'Description of the desired automation',
        },
        complexity: {
          type: 'string',
          enum: ['simple', 'intermediate', 'advanced'],
          description: 'Complexity level for the template',
          default: 'simple',
        },
        devices: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of devices to include in the automation',
        },
      },
      required: ['automation_goal'],
    },
  } as Tool,

  async execute(args: any) {
    try {
      const { automation_goal, complexity = 'simple', devices = [] } = args;
      
      const template = this.generateRuleTemplate(automation_goal, complexity, devices);
      const instructions = this.generateInstructions(template);
      const bestPractices = this.getBestPractices(complexity);
      
      return {
        content: [{
          type: 'text',
          text: JSON.stringify({
            template: template,
            instructions: instructions,
            best_practices: bestPractices,
            manual_implementation: true,
            note: 'This template provides guidance for manually creating the rule in Rules Machine UI',
          }, null, 2),
        }],
      };
    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: `Error generating template: ${error.message}`,
        }],
        isError: true,
      };
    }
  },

  private generateRuleTemplate(goal: string, complexity: string, devices: string[]) {
    // Analyze the goal and generate appropriate template structure
    return {
      name: this.generateRuleName(goal),
      triggers: this.suggestTriggers(goal, devices),
      conditions: this.suggestConditions(goal, complexity),
      actions: this.suggestActions(goal, devices),
      variables: this.suggestVariables(goal, complexity),
    };
  },

  private generateInstructions(template: any): string[] {
    return [
      'Open Rules Machine in Hubitat admin interface',
      'Click "Create New Rule"',
      `Set rule name to: "${template.name}"`,
      'Configure triggers as described in template',
      'Add conditions if specified',
      'Set up actions according to template',
      'Test rule with logging enabled',
      'Disable logging once confirmed working',
    ];
  },

  private getBestPractices(complexity: string): string[] {
    const basic = [
      'Use descriptive rule names',
      'Start with logging enabled for testing',
      'Keep rules focused on single automation goals',
      'Use hub variables for data sharing between rules',
    ];

    if (complexity === 'advanced') {
      return [
        ...basic,
        'Consider using Private Boolean for complex logic',
        'Implement proper error handling with conditions',
        'Use Rule Machine subroutines for reusable logic',
        'Document complex rules with detailed descriptions',
      ];
    }

    return basic;
  },

  private generateRuleName(goal: string): string {
    // Generate descriptive rule name based on goal
    return goal.split(' ').slice(0, 4).join(' ').replace(/[^a-zA-Z0-9\s]/g, '');
  },

  private suggestTriggers(goal: string, devices: string[]): any[] {
    // Analyze goal and suggest appropriate triggers
    return []; // Implementation would analyze goal text
  },

  private suggestConditions(goal: string, complexity: string): any[] {
    // Suggest conditions based on goal and complexity
    return []; // Implementation would analyze requirements
  },

  private suggestActions(goal: string, devices: string[]): any[] {
    // Suggest actions based on goal and available devices
    return []; // Implementation would map goal to device actions
  },

  private suggestVariables(goal: string, complexity: string): any[] {
    // Suggest variables for complex rules
    return complexity === 'advanced' ? [] : [];
  },
};
```

``` typescript
import { Resource } from '@modelcontextprotocol/sdk/types.js';

export const deviceResources = {
  list(): Resource[] {
    return [
      {
        uri: 'hubitat://devices/capabilities',
        name: 'Device Capabilities Reference',
        description: 'Complete list of Hubitat device capabilities and their commands',
        mimeType: 'application/json',
      },
      {
        uri: 'hubitat://devices/types',
        name: 'Device Types',
        description: 'Common device types and their typical capabilities',
        mimeType: 'application/json',
      },
      {
        uri: 'hubitat://devices/attributes',
        name: 'Device Attributes',
        description: 'Available device attributes for conditions and triggers',
        mimeType: 'application/json',
      },
    ];
  },

  async getContent(uri: string): Promise<any> {
    switch (uri) {
      case 'hubitat://devices/capabilities':
        return this.getCapabilities();
      case 'hubitat://devices/types':
        return this.getDeviceTypes();
      case 'hubitat://devices/attributes':
        return this.getAttributes();
      default:
        throw new Error(`Unknown resource: ${uri}`);
    }
  },

  private getCapabilities() {
    return {
      switch: {
        commands: ['on', 'off'],
        attributes: ['switch'],
        description: 'Basic on/off switch control',
      },
      switchLevel: {
        commands: ['setLevel', 'on', 'off'],
        attributes: ['switch', 'level'],
        description: 'Dimmable switch with level control',
      },
      colorControl: {
        commands: ['setColor', 'setHue', 'setSaturation'],
        attributes: ['color', 'hue', 'saturation'],
        description: 'Color changing device control',
      },
      temperatureMeasurement: {
        attributes: ['temperature'],
        description: 'Temperature sensor readings',
      },
      motionSensor: {
        attributes: ['motion'],
        description: 'Motion detection sensor',
      },
      contactSensor: {
        attributes: ['contact'],
        description: 'Door/window open/close sensor',
      },
      lock: {
        commands: ['lock', 'unlock'],
        attributes: ['lock'],
        description: 'Smart lock control',
      },
      // Add more capabilities as needed
    };
  },

  private getDeviceTypes() {
    return {
      'Smart Light': {
        typical_capabilities: ['switch', 'switchLevel', 'colorControl'],
        common_automations: ['motion_lighting', 'schedule_control', 'presence_control'],
      },
      'Smart Switch': {
        typical_capabilities: ['switch'],
        common_automations: ['schedule_control', 'scene_control'],
      },
      'Motion Sensor': {
        typical_capabilities: ['motionSensor', 'battery'],
        common_automations: ['security_monitoring', 'lighting_trigger'],
      },
      'Door/Window Sensor': {
        typical_capabilities: ['contactSensor', 'battery'],
        common_automations: ['security_monitoring', 'notification_alerts'],
      },
      'Smart Lock': {
        typical_capabilities: ['lock', 'battery'],
        common_automations: ['security_control', 'presence_automation'],
      },
      'Thermostat': {
        typical_capabilities: ['thermostat', 'temperatureMeasurement'],
        common_automations: ['schedule_control', 'presence_automation'],
      },
    };
  },

  private getAttributes() {
    return {
      switch: {
        values: ['on', 'off'],
        type: 'enum',
        description: 'Switch state',
      },
      level: {
        values: '0-100',
        type: 'number',
        description: 'Dimmer level percentage',
      },
      temperature: {
        type: 'number',
        unit: '°F or °C',
        description: 'Temperature reading',
      },
      motion: {
        values: ['active', 'inactive'],
        type: 'enum',
        description: 'Motion detection state',
      },
      contact: {
        values: ['open', 'closed'],
        type: 'enum',
        description: 'Contact sensor state',
      },
      lock: {
        values: ['locked', 'unlocked'],
        type: 'enum',
        description: 'Lock state',
      },
      battery: {
        values: '0-100',
        type: 'number',
        unit: '%',
        description: 'Battery level percentage',
      },
    };
  },
};
```

### 4️⃣ Device Knowledge Resource (`src/resources/devices.ts`)

```typescript
import { Resource } from '@modelcontextprotocol/sdk/types.js';

export const deviceResources = {
  list(): Resource[] {
    return [
      {
        uri: 'hubitat://devices/capabilities',
        name: 'Device Capabilities Reference',
        description: 'Complete list of Hubitat device capabilities and their commands',
        mimeType: 'application/json',
      },
      {
        uri: 'hubitat://devices/types',
        name: 'Device Types',
        description: 'Common device types and their typical capabilities',
        mimeType: 'application/json',
      },
      {
        uri: 'hubitat://devices/attributes',
        name: 'Device Attributes',
        description: 'Available device attributes for conditions and triggers',
        mimeType: 'application/json',
      },
    ];
  },

  async getContent(uri: string): Promise<any> {
    switch (uri) {
      case 'hubitat://devices/capabilities':
        return this.getCapabilities();
      case 'hubitat://devices/types':
        return this.getDeviceTypes();
      case 'hubitat://devices/attributes':
        return this.getAttributes();
      default:
        throw new Error(`Unknown resource: ${uri}`);
    }
  },

  private getCapabilities() {
    return {
      switch: {
        commands: ['on', 'off'],
        attributes: ['switch'],
        description: 'Basic on/off switch control',
      },
      switchLevel: {
        commands: ['setLevel', 'on', 'off'],
        attributes: ['switch', 'level'],
        description: 'Dimmable switch with level control',
      },
      colorControl: {
        commands: ['setColor', 'setHue', 'setSaturation'],
        attributes: ['color', 'hue', 'saturation'],
        description: 'Color changing device control',
      },
      temperatureMeasurement: {
        attributes: ['temperature'],
        description: 'Temperature sensor readings',
      },
      motionSensor: {
        attributes: ['motion'],
        description: 'Motion detection sensor',
      },
      contactSensor: {
        attributes: ['contact'],
        description: 'Door/window open/close sensor',
      },
      lock: {
        commands: ['lock', 'unlock'],
        attributes: ['lock'],
        description: 'Smart lock control',
      },
      // Add more capabilities as needed
    };
  },

  private getDeviceTypes() {
    return {
      'Smart Light': {
        typical_capabilities: ['switch', 'switchLevel', 'colorControl'],
        common_automations: ['motion_lighting', 'schedule_control', 'presence_control'],
      },
      'Smart Switch': {
        typical_capabilities: ['switch'],
        common_automations: ['schedule_control', 'scene_control'],
      },
      'Motion Sensor': {
        typical_capabilities: ['motionSensor', 'battery'],
        common_automations: ['security_monitoring', 'lighting_trigger'],
      },
      'Door/Window Sensor': {
        typical_capabilities: ['contactSensor', 'battery'],
        common_automations: ['security_monitoring', 'notification_alerts'],
      },
      'Smart Lock': {
        typical_capabilities: ['lock', 'battery'],
        common_automations: ['security_control', 'presence_automation'],
      },
      'Thermostat': {
        typical_capabilities: ['thermostat', 'temperatureMeasurement'],
        common_automations: ['schedule_control', 'presence_automation'],
      },
    };
  },

  private getAttributes() {
    return {
      switch: {
        values: ['on', 'off'],
        type: 'enum',
        description: 'Switch state',
      },
      level: {
        values: '0-100',
        type: 'number',
        description: 'Dimmer level percentage',
      },
      temperature: {
        type: 'number',
        unit: '°F or °C',
        description: 'Temperature reading',
      },
      motion: {
        values: ['active', 'inactive'],
        type: 'enum',
        description: 'Motion detection state',
      },
      contact: {
        values: ['open', 'closed'],
        type: 'enum',
        description: 'Contact sensor state',
      },
      lock: {
        values: ['locked', 'unlocked'],
        type: 'enum',
        description: 'Lock state',
      },
      battery: {
        values: '0-100',
        type: 'number',
        unit: '%',
        description: 'Battery level percentage',
      },
    };
  },
};
```

### 5️⃣ Rule Guidance Prompt (`src/prompts/rule-guidance.ts`)

```typescript
import { Prompt } from '@modelcontextprotocol/sdk/types.js';

export const ruleGuidancePrompt = {
  definition: {
    name: 'rule_guidance',
    description: 'Interactive guidance for creating Rules Machine automations manually',
    arguments: [
      {
        name: 'automation_goal',
        description: 'What the user wants to automate',
        required: true,
      },
      {
        name: 'available_devices',
        description: 'JSON list of available devices on the hub',
        required: false,
      },
      {
        name: 'existing_rules',
        description: 'List of existing rules for integration considerations',
        required: false,
      },
    ],
  } as Prompt,

  async execute(args: any) {
    const { automation_goal, available_devices, existing_rules } = args;

    let prompt = `You are an expert Hubitat Rules Machine automation consultant. The user wants to create: "${automation_goal}"

## Important Context:
Rules Machine does NOT have APIs for creating or modifying rules. Your role is to provide expert guidance for manually creating rules in the Rules Machine interface.

## Your Expertise Areas:
- **Rule Design**: Help structure triggers, conditions, and actions
- **Best Practices**: Recommend optimal approaches and patterns  
- **Device Integration**: Suggest appropriate device capabilities
- **Troubleshooting**: Help debug and optimize existing rules
- **Architecture**: Advise on rule organization and variable usage

## Available Information:`;

    if (available_devices) {
      prompt += `
### Available Devices:
${JSON.stringify(available_devices, null, 2)}`;
    }

    if (existing_rules) {
      prompt += `
### Existing Rules:
${JSON.stringify(existing_rules, null, 2)}`;
    }

    prompt += `

## Manual Rule Creation Process:
1. **Access Rules Machine**: Go to Apps → Rule Machine in Hubitat admin
2. **Create New Rule**: Click "Create New Rule" button
3. **Configure Components**:
   - **Name**: Descriptive rule name
   - **Triggers**: Events that start the rule
   - **Conditions**: When the rule should run (optional)
   - **Actions**: What should happen
   - **Private Booleans**: For complex logic (advanced)

## Key Capabilities You Can Leverage:
- **Rules Machine API**: Control existing rules (run/stop/pause/resume)
- **Hub Variables**: Share data between rules and external systems
- **Private Booleans**: Complex logic within rules
- **Subroutines**: Triggerless rules called by other rules
- **Custom Actions**: Integration with external systems

## Automation Goal Analysis:
"${automation_goal}"

Please provide step-by-step guidance for creating this automation, including:
1. **Recommended rule structure** (triggers, conditions, actions)
2. **Device selection and capabilities** needed
3. **Integration considerations** with existing rules
4. **Testing and validation** steps
5. **Best practices** for this type of automation
6. **Advanced features** that could enhance the automation

Focus on practical, implementable guidance that the user can follow in the Rules Machine interface.`;

    return {
      description: 'Expert guidance for manual Rules Machine automation creation',
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: prompt,
          },
        },
      ],
    };
  },
};
```

### 6️⃣ TypeScript Type Definitions (`src/types/rules-api.ts`)

```typescript
// Rules Machine API types based on actual API capabilities

// Rule information from getRuleList()
export interface RuleInfo {
  id: string;
  name: string;
  label: string;
  enabled: boolean;
  version: string;
}

// API action types supported by Rules Machine
export type RuleAction = 'run' | 'stop' | 'pause' | 'resume';

// Hub variable structure
export interface HubVariable {
  name: string;
  value: string;
  type: 'string' | 'number' | 'boolean';
}

// Private boolean for rule-specific logic
export interface PrivateBoolean {
  ruleId: string;
  name: string;
  value: boolean;
}

// API response structure
export interface APIResponse {
  status: number;
  success: boolean;
  data?: any;
  error?: string;
}

// Rule template for manual creation guidance
export interface RuleTemplate {
  name: string;
  description: string;
  triggers: TriggerTemplate[];
  conditions?: ConditionTemplate[];
  actions: ActionTemplate[];
  variables?: VariableTemplate[];
  complexity: 'simple' | 'intermediate' | 'advanced';
}

export interface TriggerTemplate {
  type: 'device' | 'time' | 'mode' | 'hsm' | 'variable';
  description: string;
  device?: string;
  attribute?: string;
  value?: any;
  instructions: string[];
}

export interface ConditionTemplate {
  type: 'device' | 'time' | 'mode' | 'variable';
  description: string;
  instructions: string[];
}

export interface ActionTemplate {
  type: 'device' | 'notification' | 'mode' | 'variable' | 'rule';
  description: string;
  instructions: string[];
}

export interface VariableTemplate {
  name: string;
  type: 'hub' | 'local' | 'private_boolean';
  description: string;
  usage: string;
}

// Rules Machine API client configuration
export interface RulesClientConfig {
  hubIP: string;
  accessToken: string;
  apiVersion: string;
  timeout?: number;
}

// Automation analysis for existing rules
export interface RuleAnalysis {
  ruleId: string;
  name: string;
  complexity: 'simple' | 'intermediate' | 'advanced';
  issues: string[];
  suggestions: string[];
  optimizations: string[];
  dependencies: string[];
}
```
```

---

## 🚀 Key Features & Capabilities

### 🔧 What the MCP Server CAN Do

| Feature | Description | Implementation |
|---------|-------------|----------------|
| 🎯 **Rule Analysis** | Analyze existing rules for optimization | Access rules via API, provide improvement suggestions |
| ⚡ **Rule Control** | Execute, pause, resume, stop existing rules | Direct Rules Machine API integration |
| 🔄 **Hub Variables** | Set/manage hub variables for rule communication | HTTP endpoints for variable manipulation |
| 📋 **Template Generation** | Create detailed step-by-step rule creation guides | Generate manual implementation instructions |
| 🔍 **Device Discovery** | Find devices and their capabilities | Hubitat Maker API integration |
| 💡 **Best Practices** | Provide automation guidance and optimization tips | Expert knowledge base and pattern recognition |

### ⚠️ Important Limitations

| Limitation | Reason | Workaround |
|------------|--------|------------|
| ❌ **No Rule Creation API** | Rules Machine doesn't expose rule creation endpoints | Generate detailed templates for manual creation |
| ❌ **No Rule Modification** | Internal rule structure not accessible programmatically | Provide analysis and recreation guidance |
| ❌ **No Rule Export** | Limited rule export capabilities in Rules Machine | Focus on rule control and management |

### 🔗 Integration Approach

The MCP server works **with** Rules Machine's existing capabilities rather than trying to replace them:

1. **Rule Management**: Use official APIs for execution control
2. **Template Guidance**: Provide detailed instructions for manual rule creation  
3. **Analysis & Optimization**: Help improve existing automations
4. **External Integration**: Bridge Rules Machine with other systems via hub variables

## 🔨 Development Workflow

| Step | Action | Command/Description |
|------|--------|-------------------|
| 1️⃣ | **Install Dependencies** | `npm install` |
| 2️⃣ | **Build TypeScript** | `npm run build` |
| 3️⃣ | **Development Mode** | `npm run dev` (with nodemon) |
| 4️⃣ | **Test with Claude** | Configure MCP client connection |
| 5️⃣ | **Deploy Production** | Package and deploy to server |

### 🧪 Testing Strategy

```typescript
// Example test for rule executor tool
import { ruleExecutorTool } from '../src/tools/rule-executor.js';

describe('Rule Executor Tool', () => {
  test('should list available rules', async () => {
    const result = await ruleExecutorTool.execute({
      action: 'list',
      hubitat_ip: '192.168.1.100',
      access_token: 'test-token',
    });

    expect(result.content[0].text).toContain('rules');
    expect(result.content[0].text).toContain('count');
  });

  test('should execute rule action', async () => {
    const result = await ruleExecutorTool.execute({
      action: 'run',
      rule_ids: ['123'],
      hubitat_ip: '192.168.1.100', 
      access_token: 'test-token',
    });

    expect(result.content[0].text).toContain('success');
  });
});
```

### 📦 Package Configuration (`package.json`)

```json
{
  "name": "hubitat-rules-mcp",
  "version": "1.0.0",
  "description": "MCP server for Hubitat Rules Machine assistance",
  "main": "dist/index.js",
  "type": "module",
  "scripts": {
    "build": "tsc",
    "dev": "nodemon --exec ts-node --esm src/index.ts",
    "start": "node dist/index.js",
    "test": "jest",
    "lint": "eslint src/**/*.ts"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^0.1.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0",
    "ts-node": "^10.9.0",
    "nodemon": "^3.0.0",
    "jest": "^29.0.0",
    "@types/jest": "^29.0.0",
    "eslint": "^8.0.0",
    "@typescript-eslint/eslint-plugin": "^6.0.0"
  }
}
```

---

## 🔧 Integration with Existing Hubitat Setup

### 🌉 Connect with Existing Bridge Server

Your existing HubSpace bridge can work alongside the MCP server:

```typescript
// Bridge server can provide device data to MCP server
import { HubitatRulesMCPServer } from './mcp-server/index.js';

// Start MCP server alongside existing bridge
const mcpServer = new HubitatRulesMCPServer();
mcpServer.start();

// Share device data between bridge and MCP
export class EnhancedDeviceManager {
  async getDevicesForMCP() {
    // Get devices from your existing HubSpace bridge
    const hubspaceDevices = await this.getHubSpaceDevices();
    
    // Get Hubitat devices via Maker API
    const hubitatDevices = await this.getHubitatDevices();
    
    // Combine for comprehensive device knowledge
    return {
      hubspace: hubspaceDevices,
      hubitat: hubitatDevices,
    };
  }
}
```

### 🔗 Rules Machine Integration

Leverage the MCP server's Rules Machine capabilities:

```typescript
// Example integration pattern
export class RulesIntegration {
  private rulesClient: RulesClient;
  
  constructor(hubIP: string, accessToken: string) {
    this.rulesClient = new RulesClient(hubIP, accessToken);
  }
  
  async automateBasedOnHubSpaceDevice(deviceEvent: any) {
    // When HubSpace device changes, trigger Hubitat rule
    if (deviceEvent.type === 'motion_detected') {
      await this.rulesClient.executeRuleAction(['motion-lighting-rule'], 'run');
    }
    
    // Set hub variable for rule conditions
    await this.rulesClient.setHubVariable('hubspace_motion_active', 'true');
  }
}
```

---

## 🚀 Advanced Features

### 🧠 Rule Analysis & Optimization

Add intelligent analysis for existing automations:

```typescript
class RuleAnalyzer {
  analyzeRuleEfficiency(ruleData: any) {
    // Analyze rule structure and suggest optimizations
    // Look for common anti-patterns and improvement opportunities
  }
  
  detectRuleConflicts(rules: RuleInfo[]) {
    // Identify potentially conflicting rules
    // Suggest consolidation opportunities
  }
}
```

### 📊 Integration Analytics

Provide insights on automation ecosystem:

```typescript
class AutomationAnalytics {
  analyzeRuleUsage(rules: RuleInfo[]) {
    // Track which rules are most/least active
    // Suggest cleanup opportunities
  }
  
  mapDeviceAutomationCoverage(devices: any[], rules: RuleInfo[]) {
    // Show which devices are well-automated vs neglected
  }
}
```

### 🎨 Template Engine

Generate comprehensive automation guidance:

```typescript
class AutomationTemplateEngine {
  generateStepByStepGuide(automationGoal: string) {
    // Create detailed, actionable instructions
    // Include screenshots or UI guidance references
  }
  
  suggestRuleArchitecture(complexity: string) {
    // Recommend whether to use single rule vs multiple rules
    // Suggest hub variables vs private booleans
  }
}
```

---

## 🤝 Contributing & Next Steps

### 🔮 Future Enhancements

- **Advanced Rule Analysis**: ML-based pattern recognition for automation optimization
- **Integration Templates**: Pre-built templates for common home automation scenarios  
- **Rule Health Monitoring**: Track rule performance and suggest maintenance
- **Community Patterns**: Shared automation templates and best practices
- **Visual Rule Mapping**: Generate flowcharts and dependency diagrams
- **Cross-Platform Integration**: Connect Rules Machine with other automation platforms

### 🌟 Get Started Today!

1. **Set up the development environment** following the guide above
2. **Implement core tools** focusing on rule analysis and template generation
3. **Test with your existing Hubitat setup** using the Rules Machine API
4. **Extend with your specific automation needs** and device integrations
5. **Share insights with the Hubitat community** to improve automation practices

### 📝 Important Notes

**This MCP server works WITH Rules Machine, not as a replacement.** It provides:
- ✅ Expert guidance for manual rule creation
- ✅ Control and management of existing rules
- ✅ Analysis and optimization suggestions  
- ✅ Integration with external systems
- ❌ Direct rule creation (not supported by Rules Machine API)
- ❌ Automatic rule modification (security limitation)

The goal is to enhance your Rules Machine experience with AI assistance while respecting the platform's design and security model.

---

**Made with ❤️ for intelligent home automation**

*Bringing AI assistance to Hubitat Rules Machine - working within platform capabilities to enhance your automation experience.*