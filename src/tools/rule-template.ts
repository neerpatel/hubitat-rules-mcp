import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { TemplateGenerator } from '../utils/template-gen.js';
import { ToolResponse } from '../types/mcp.js';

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

  async execute(args: any): Promise<ToolResponse> {
    try {
      const { automation_goal, complexity = 'simple', devices = [] } = args;

      const templateGenerator = new TemplateGenerator();
      const template = templateGenerator.generateRuleTemplate(automation_goal, complexity, devices);
      const instructions = templateGenerator.generateInstructions(template);
      const bestPractices = templateGenerator.getBestPractices(complexity);

      return {
        content: [{
          type: 'text',
          text: JSON.stringify({
            automation_goal,
            template: template,
            step_by_step_instructions: instructions,
            best_practices: bestPractices,
            manual_implementation: true,
            note: 'This template provides guidance for manually creating the rule in Rules Machine UI. Rules Machine does not provide APIs for automatic rule creation.',
          }, null, 2),
        }],
      };
    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: `Error generating template: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }],
        isError: true,
      };
    }
  },
};