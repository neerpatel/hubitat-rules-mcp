import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { HubitatAPI } from '../utils/hubitat-api.js';
import { RulesClient } from '../utils/rules-client.js';
import { ToolResponse } from '../types/mcp.js';

export const hubIntegrationTool = {
  definition: {
    name: 'hub_integration',
    description: 'Integrate with Hubitat hub for mode changes, HSM control, and system information',
    inputSchema: {
      type: 'object',
      properties: {
        hubitat_ip: {
          type: 'string',
          description: 'Hubitat hub IP address',
        },
        access_token: {
          type: 'string',
          description: 'Access token for Hubitat API',
        },
        action: {
          type: 'string',
          enum: ['get_modes', 'set_mode', 'get_hsm', 'set_hsm', 'get_location', 'get_variables', 'get_system_info'],
          description: 'Action to perform on the hub',
        },
        parameters: {
          type: 'object',
          properties: {
            mode_id: {
              type: 'string',
              description: 'Mode ID to set (for set_mode action)',
            },
            hsm_status: {
              type: 'string',
              enum: ['disarmed', 'armedHome', 'armedAway', 'armedNight'],
              description: 'HSM status to set (for set_hsm action)',
            },
          },
          description: 'Additional parameters for specific actions',
        },
      },
      required: ['hubitat_ip', 'access_token', 'action'],
    },
  } as Tool,

  async execute(args: any): Promise<ToolResponse> {
    try {
      const { hubitat_ip, access_token, action, parameters = {} } = args;

      const hubitatAPI = new HubitatAPI(hubitat_ip, access_token);
      const rulesClient = new RulesClient(hubitat_ip, access_token);

      switch (action) {
        case 'get_modes':
          const modes = await hubitatAPI.getModes();
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                action: 'get_modes',
                modes: modes,
                current_mode: modes.find(m => m.active),
                success: true,
              }, null, 2),
            }],
          };

        case 'set_mode':
          if (!parameters.mode_id) {
            throw new Error('mode_id parameter required for set_mode action');
          }
          const modeResult = await hubitatAPI.setMode(parameters.mode_id);
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                action: 'set_mode',
                mode_id: parameters.mode_id,
                result: modeResult,
                success: true,
              }, null, 2),
            }],
          };

        case 'get_hsm':
          const hsmStatus = await hubitatAPI.getHSMStatus();
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                action: 'get_hsm_status',
                hsm_status: hsmStatus,
                success: true,
              }, null, 2),
            }],
          };

        case 'set_hsm':
          if (!parameters.hsm_status) {
            throw new Error('hsm_status parameter required for set_hsm action');
          }
          const hsmResult = await hubitatAPI.setHSMStatus(parameters.hsm_status);
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                action: 'set_hsm_status',
                hsm_status: parameters.hsm_status,
                result: hsmResult,
                success: true,
              }, null, 2),
            }],
          };

        case 'get_location':
          const location = await hubitatAPI.getLocation();
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                action: 'get_location',
                location: location,
                success: true,
              }, null, 2),
            }],
          };

        case 'get_variables':
          const variables = await rulesClient.getHubVariables();
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                action: 'get_hub_variables',
                variables: variables,
                count: variables.length,
                success: true,
              }, null, 2),
            }],
          };

        case 'get_system_info':
          const [systemModes, systemHsm, systemLocation, systemVariables] = await Promise.all([
            hubitatAPI.getModes().catch(() => null),
            hubitatAPI.getHSMStatus().catch(() => null),
            hubitatAPI.getLocation().catch(() => null),
            rulesClient.getHubVariables().catch(() => []),
          ]);

          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                action: 'get_system_info',
                system_info: {
                  modes: systemModes,
                  hsm_status: systemHsm,
                  location: systemLocation,
                  hub_variables_count: systemVariables.length,
                  api_accessible: true,
                },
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
          text: `Error with hub integration: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }],
        isError: true,
      };
    }
  },
};