import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { RulesClient } from '../utils/rules-client.js';
import { ToolResponse } from '../types/mcp.js';

export const ruleExecutorTool = {
  definition: {
    name: 'execute_rule',
    description: 'Execute, control, and manage Rules Machine rules via API',
    inputSchema: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['run', 'stop', 'pause', 'resume', 'list', 'get_status', 'set_variable'],
          description: 'Action to perform on the rule(s) or hub variables',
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

  async execute(args: any): Promise<ToolResponse> {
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
                success: true,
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
                rule_ids: rule_ids,
                status: status,
                success: true,
              }, null, 2),
            }],
          };

        case 'set_variable':
          if (!hub_variable || !hub_variable.name || hub_variable.value === undefined) {
            throw new Error('Hub variable name and value required for set_variable action');
          }

          const variableResult = await rulesClient.setHubVariable(hub_variable.name, hub_variable.value);
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                action: 'set_hub_variable',
                variable: hub_variable,
                result: variableResult,
                success: true,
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
          text: `Error executing rule action: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }],
        isError: true,
      };
    }
  },
};