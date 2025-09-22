import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { HubitatAPI } from '../utils/hubitat-api.js';
import { ToolResponse } from '../types/mcp.js';

export const deviceFinderTool = {
  definition: {
    name: 'find_devices',
    description: 'Find and analyze devices on the Hubitat hub with their capabilities',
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
        filter: {
          type: 'object',
          properties: {
            device_type: {
              type: 'string',
              description: 'Filter by device type (e.g., "switch", "sensor", "lock")',
            },
            capability: {
              type: 'string',
              description: 'Filter by capability (e.g., "switch", "motionSensor", "temperatureMeasurement")',
            },
            name_contains: {
              type: 'string',
              description: 'Filter devices whose name contains this string',
            },
          },
          description: 'Optional filters to narrow down device results',
        },
      },
      required: ['hubitat_ip', 'access_token'],
    },
  } as Tool,

  async execute(args: any): Promise<ToolResponse> {
    try {
      const { hubitat_ip, access_token, filter = {} } = args;

      const hubitatAPI = new HubitatAPI(hubitat_ip, access_token);
      const allDevices = await hubitatAPI.getDevices();

      let filteredDevices = allDevices;

      if (filter.device_type) {
        filteredDevices = filteredDevices.filter(device =>
          device.type.toLowerCase().includes(filter.device_type.toLowerCase())
        );
      }

      if (filter.capability) {
        filteredDevices = filteredDevices.filter(device =>
          device.capabilities.some(cap =>
            cap.toLowerCase().includes(filter.capability.toLowerCase())
          )
        );
      }

      if (filter.name_contains) {
        filteredDevices = filteredDevices.filter(device =>
          device.name.toLowerCase().includes(filter.name_contains.toLowerCase()) ||
          device.label.toLowerCase().includes(filter.name_contains.toLowerCase())
        );
      }

      const deviceSummary = filteredDevices.map(device => ({
        id: device.id,
        name: device.name,
        label: device.label,
        type: device.type,
        capabilities: device.capabilities,
        availableCommands: device.commands,
        currentAttributes: Object.keys(device.attributes),
      }));

      const capabilitySummary = deviceFinderTool.generateCapabilitySummary(filteredDevices);

      return {
        content: [{
          type: 'text',
          text: JSON.stringify({
            action: 'device_discovery',
            total_devices: allDevices.length,
            filtered_count: filteredDevices.length,
            filters_applied: filter,
            devices: deviceSummary,
            capability_summary: capabilitySummary,
            success: true,
          }, null, 2),
        }],
      };
    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: `Error finding devices: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }],
        isError: true,
      };
    }
  },

  generateCapabilitySummary(devices: any[]): any {
    const capabilityCount: { [key: string]: number } = {};
    const devicesByCapability: { [key: string]: string[] } = {};

    devices.forEach(device => {
      device.capabilities.forEach((capability: string) => {
        capabilityCount[capability] = (capabilityCount[capability] || 0) + 1;
        if (!devicesByCapability[capability]) {
          devicesByCapability[capability] = [];
        }
        devicesByCapability[capability].push(device.name);
      });
    });

    return {
      capability_counts: capabilityCount,
      devices_by_capability: devicesByCapability,
      most_common_capabilities: Object.entries(capabilityCount)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([capability, count]) => ({ capability, count })),
    };
  },
};