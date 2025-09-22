import { Resource } from '@modelcontextprotocol/sdk/types.js';

export const capabilityResources = {
  list(): Resource[] {
    return [
      {
        uri: 'hubitat://capabilities/commands',
        name: 'Device Commands Reference',
        description: 'Available commands for different device capabilities',
        mimeType: 'application/json',
      },
      {
        uri: 'hubitat://capabilities/automation-patterns',
        name: 'Automation Patterns',
        description: 'Common automation patterns and use cases',
        mimeType: 'application/json',
      },
      {
        uri: 'hubitat://capabilities/best-practices',
        name: 'Best Practices',
        description: 'Best practices for Rules Machine automation',
        mimeType: 'application/json',
      },
    ];
  },

  async getContent(uri: string): Promise<any> {
    switch (uri) {
      case 'hubitat://capabilities/commands':
        return this.getCommandsReference();
      case 'hubitat://capabilities/automation-patterns':
        return this.getAutomationPatterns();
      case 'hubitat://capabilities/best-practices':
        return this.getBestPractices();
      default:
        throw new Error(`Unknown resource: ${uri}`);
    }
  },

  getCommandsReference() {
    return {
      lighting_commands: {
        basic_switch: {
          on: 'Turn device on',
          off: 'Turn device off',
        },
        dimmer: {
          setLevel: 'Set dimmer level (0-100)',
          startLevelChange: 'Begin level change up/down',
          stopLevelChange: 'Stop ongoing level change',
        },
        color_bulbs: {
          setColor: 'Set color using hue/saturation/level map',
          setHue: 'Set hue value (0-100)',
          setSaturation: 'Set saturation (0-100)',
          setColorTemperature: 'Set color temperature in Kelvin',
        },
      },
      lock_commands: {
        lock: 'Lock the device',
        unlock: 'Unlock the device',
        setCode: 'Set user code (if supported)',
        deleteCode: 'Delete user code (if supported)',
      },
      thermostat_commands: {
        setHeatingSetpoint: 'Set heating temperature target',
        setCoolingSetpoint: 'Set cooling temperature target',
        setThermostatMode: 'Set mode (heat/cool/auto/off)',
        setThermostatFanMode: 'Set fan mode (auto/on/circulate)',
        emergencyHeat: 'Enable emergency heat',
      },
      window_covering_commands: {
        open: 'Open window covering',
        close: 'Close window covering',
        setPosition: 'Set position percentage (0-100)',
        startPositionChange: 'Begin position change',
        stopPositionChange: 'Stop position change',
      },
      valve_commands: {
        open: 'Open valve',
        close: 'Close valve',
      },
      notification_commands: {
        speak: 'Text-to-speech message',
        playText: 'Play text message',
        playTrack: 'Play audio track',
        setVolume: 'Set speaker volume',
      },
    };
  },

  getAutomationPatterns() {
    return {
      lighting_automation: {
        motion_lighting: {
          description: 'Turn lights on with motion, off after delay',
          trigger: 'Motion sensor becomes active',
          conditions: ['During specific time periods', 'Only if lights are off'],
          actions: ['Turn on lights', 'Set timer to turn off'],
          best_practices: [
            'Use short delays during day, longer at night',
            'Consider ambient light levels',
            'Use different brightness for night vs day',
          ],
        },
        schedule_lighting: {
          description: 'Automated lighting based on time/sunset/sunrise',
          trigger: 'Time of day or astronomical events',
          conditions: ['Presence at home', 'Mode-based filtering'],
          actions: ['Adjust lights gradually', 'Set appropriate scenes'],
          best_practices: [
            'Use sunset/sunrise with offsets',
            'Gradually dim rather than instant off',
            'Consider seasonal changes',
          ],
        },
        presence_lighting: {
          description: 'Welcome lighting when arriving home',
          trigger: 'Presence sensor or geofence',
          conditions: ['After sunset', 'Mode is away'],
          actions: ['Turn on entry lights', 'Set welcome scene'],
          best_practices: [
            'Start with entry areas first',
            'Use delay between different areas',
            'Consider time of day for brightness',
          ],
        },
      },
      security_automation: {
        door_monitoring: {
          description: 'Monitor doors and windows for security',
          trigger: 'Contact sensor opens',
          conditions: ['Mode is away or night', 'Time restrictions'],
          actions: ['Send notifications', 'Log events', 'Sound alarm'],
          best_practices: [
            'Different responses for different modes',
            'Escalate notifications for repeated events',
            'Include device name in notifications',
          ],
        },
        lock_automation: {
          description: 'Automatic lock control',
          trigger: 'Mode changes or time-based',
          conditions: ['All doors closed', 'No one present'],
          actions: ['Lock all doors', 'Verify lock status'],
          best_practices: [
            'Verify lock status after command',
            'Allow manual override',
            'Log all lock/unlock events',
          ],
        },
      },
      climate_automation: {
        presence_hvac: {
          description: 'Energy-saving climate control',
          trigger: 'Presence changes or mode changes',
          conditions: ['Temperature thresholds', 'Time of day'],
          actions: ['Adjust setpoints', 'Change mode'],
          best_practices: [
            'Gradual temperature changes',
            'Different settings for sleep mode',
            'Consider outdoor temperature',
          ],
        },
        schedule_hvac: {
          description: 'Scheduled temperature control',
          trigger: 'Time-based triggers',
          conditions: ['Day of week', 'Occupancy'],
          actions: ['Set heating/cooling setpoints'],
          best_practices: [
            'Pre-heat/cool before occupancy',
            'Weekend vs weekday schedules',
            'Vacation mode considerations',
          ],
        },
      },
      notification_automation: {
        status_updates: {
          description: 'Regular status notifications',
          trigger: 'Time-based or event-based',
          conditions: ['Specific times', 'Device states'],
          actions: ['Send summary notifications'],
          best_practices: [
            'Aggregate multiple events',
            'Avoid spam with rate limiting',
            'Include actionable information',
          ],
        },
        emergency_alerts: {
          description: 'Critical event notifications',
          trigger: 'Emergency sensors (smoke, water, etc.)',
          conditions: ['Always active', 'No filtering'],
          actions: ['Immediate notifications', 'Emergency actions'],
          best_practices: [
            'Multiple notification methods',
            'Include location information',
            'Test regularly',
          ],
        },
      },
    };
  },

  getBestPractices() {
    return {
      rule_design: {
        naming_conventions: [
          'Use descriptive names that explain the purpose',
          'Include room/area names for location-specific rules',
          'Use consistent naming patterns across similar rules',
          'Avoid generic names like "Rule 1" or "Motion Rule"',
        ],
        organization: [
          'Group related rules logically',
          'Use subroutines for repeated logic',
          'Limit rules to single automation goals',
          'Document complex rules with descriptions',
        ],
        performance: [
          'Use specific triggers rather than broad ones',
          'Add conditions to prevent unnecessary execution',
          'Avoid too many rules triggering on same event',
          'Use private booleans for complex state management',
        ],
      },
      trigger_best_practices: {
        motion_sensors: [
          'Use "becomes active" rather than "changes"',
          'Consider combining multiple motion sensors',
          'Account for sensor timeout periods',
          'Test motion sensor placement and sensitivity',
        ],
        time_triggers: [
          'Use sunrise/sunset with offsets for natural lighting',
          'Consider daylight saving time changes',
          'Use time ranges rather than exact times when appropriate',
          'Account for different schedules (weekday/weekend)',
        ],
        device_triggers: [
          'Use specific attribute changes when possible',
          'Avoid triggering on every state change if not needed',
          'Consider device response time and delays',
          'Test edge cases like power outages',
        ],
      },
      condition_best_practices: {
        time_conditions: [
          'Use time ranges for natural behavior',
          'Consider seasonal variations',
          'Account for different time zones if relevant',
          'Test around daylight saving transitions',
        ],
        device_conditions: [
          'Check multiple relevant device states',
          'Use presence conditions for occupied/unoccupied logic',
          'Consider battery levels for battery devices',
          'Include fail-safe conditions',
        ],
        mode_conditions: [
          'Use mode-based conditions for global state',
          'Consider HSM (security) state for security rules',
          'Allow for manual override capabilities',
          'Test mode transition behaviors',
        ],
      },
      action_best_practices: {
        device_actions: [
          'Use delays between multiple device commands',
          'Verify critical actions completed successfully',
          'Consider device capabilities and limitations',
          'Group related device actions together',
        ],
        notification_actions: [
          'Include relevant context in messages',
          'Use appropriate notification priorities',
          'Avoid notification spam with rate limiting',
          'Test notification delivery methods',
        ],
        variable_actions: [
          'Use hub variables for cross-rule communication',
          'Initialize variables with default values',
          'Clean up unused variables periodically',
          'Document variable purposes and usage',
        ],
      },
      testing_and_maintenance: {
        testing: [
          'Enable logging during rule development',
          'Test all trigger conditions and edge cases',
          'Verify actions work as expected',
          'Test during different modes and times',
        ],
        monitoring: [
          'Review rule execution logs periodically',
          'Monitor for failed device commands',
          'Check for rules that never execute',
          'Track rule performance and execution frequency',
        ],
        maintenance: [
          'Disable logging after rules are stable',
          'Update rules when adding/removing devices',
          'Clean up disabled or unused rules',
          'Document rule changes and reasons',
        ],
      },
    };
  },
};