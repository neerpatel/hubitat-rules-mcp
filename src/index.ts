import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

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

      try {
        let result;
        switch (name) {
          case 'analyze_rule':
            result = await ruleAnalyzerTool.execute(args);
            break;
          case 'execute_rule':
            result = await ruleExecutorTool.execute(args);
            break;
          case 'generate_template':
            result = await ruleTemplateTool.execute(args);
            break;
          case 'find_devices':
            result = await deviceFinderTool.execute(args);
            break;
          case 'hub_integration':
            result = await hubIntegrationTool.execute(args);
            break;
          default:
            throw new Error(`Unknown tool: ${name}`);
        }

        return {
          content: result.content,
          isError: result.isError || false,
        };
      } catch (error) {
        return {
          content: [{
            type: 'text',
            text: `Tool execution error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          }],
          isError: true,
        };
      }
    });

    this.server.setRequestHandler(ListResourcesRequestSchema, async () => ({
      resources: [
        ...deviceResources.list(),
        ...capabilityResources.list(),
        ...patternResources.list(),
      ],
    }));

    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      const { uri } = request.params;

      try {
        if (uri.startsWith('hubitat://devices/')) {
          const content = await deviceResources.getContent(uri);
          return {
            contents: [
              {
                uri,
                mimeType: 'application/json',
                text: JSON.stringify(content, null, 2),
              },
            ],
          };
        }

        if (uri.startsWith('hubitat://capabilities/')) {
          const content = await capabilityResources.getContent(uri);
          return {
            contents: [
              {
                uri,
                mimeType: 'application/json',
                text: JSON.stringify(content, null, 2),
              },
            ],
          };
        }

        if (uri.startsWith('hubitat://patterns/')) {
          const content = await patternResources.getContent(uri);
          return {
            contents: [
              {
                uri,
                mimeType: 'application/json',
                text: JSON.stringify(content, null, 2),
              },
            ],
          };
        }

        throw new Error(`Unknown resource URI: ${uri}`);
      } catch (error) {
        throw new Error(`Failed to read resource ${uri}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    });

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

    process.on('SIGINT', async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Hubitat Rules MCP Server started successfully');
  }
}

const server = new HubitatRulesMCPServer();
server.start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});