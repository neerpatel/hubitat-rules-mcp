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

  getCapabilities() {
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
      presenceSensor: {
        attributes: ['presence'],
        description: 'Presence detection capability',
      },
      battery: {
        attributes: ['battery'],
        description: 'Battery level reporting',
      },
      thermostat: {
        commands: ['setHeatingSetpoint', 'setCoolingSetpoint', 'setThermostatMode'],
        attributes: ['thermostatMode', 'heatingSetpoint', 'coolingSetpoint'],
        description: 'Thermostat control and monitoring',
      },
      illuminanceMeasurement: {
        attributes: ['illuminance'],
        description: 'Light level measurement',
      },
      relativeHumidityMeasurement: {
        attributes: ['humidity'],
        description: 'Humidity level measurement',
      },
      soundSensor: {
        attributes: ['sound'],
        description: 'Sound detection capability',
      },
      waterSensor: {
        attributes: ['water'],
        description: 'Water/leak detection',
      },
      smokeSensor: {
        attributes: ['smoke'],
        description: 'Smoke detection capability',
      },
      carbonMonoxideDetector: {
        attributes: ['carbonMonoxide'],
        description: 'Carbon monoxide detection',
      },
      valve: {
        commands: ['open', 'close'],
        attributes: ['valve'],
        description: 'Valve control (water, gas, etc.)',
      },
      windowShade: {
        commands: ['open', 'close', 'setPosition'],
        attributes: ['windowShade', 'position'],
        description: 'Window shade/blind control',
      },
    };
  },

  getDeviceTypes() {
    return {
      'Smart Light': {
        typical_capabilities: ['switch', 'switchLevel', 'colorControl'],
        common_automations: ['motion_lighting', 'schedule_control', 'presence_control'],
        example_rules: [
          'Turn on lights when motion detected',
          'Dim lights at sunset',
          'Turn off lights when everyone leaves',
        ],
      },
      'Smart Switch': {
        typical_capabilities: ['switch'],
        common_automations: ['schedule_control', 'scene_control'],
        example_rules: [
          'Turn on at specific time',
          'Control with other switches',
        ],
      },
      'Motion Sensor': {
        typical_capabilities: ['motionSensor', 'battery'],
        common_automations: ['security_monitoring', 'lighting_trigger'],
        example_rules: [
          'Turn on lights when motion detected',
          'Send notification if motion during away mode',
        ],
      },
      'Door/Window Sensor': {
        typical_capabilities: ['contactSensor', 'battery'],
        common_automations: ['security_monitoring', 'notification_alerts'],
        example_rules: [
          'Alert when door opens while away',
          'Turn on lights when door opens at night',
        ],
      },
      'Smart Lock': {
        typical_capabilities: ['lock', 'battery'],
        common_automations: ['security_control', 'presence_automation'],
        example_rules: [
          'Lock doors when mode changes to away',
          'Unlock when specific user arrives',
        ],
      },
      'Thermostat': {
        typical_capabilities: ['thermostat', 'temperatureMeasurement'],
        common_automations: ['schedule_control', 'presence_automation'],
        example_rules: [
          'Adjust temperature based on mode',
          'Energy saving when away',
        ],
      },
      'Temperature Sensor': {
        typical_capabilities: ['temperatureMeasurement', 'battery'],
        common_automations: ['climate_monitoring', 'alerting'],
        example_rules: [
          'Alert if temperature too high/low',
          'Trigger HVAC adjustments',
        ],
      },
      'Water Sensor': {
        typical_capabilities: ['waterSensor', 'battery'],
        common_automations: ['leak_detection', 'emergency_response'],
        example_rules: [
          'Shut off water valve if leak detected',
          'Send emergency notification for water',
        ],
      },
      'Smoke Detector': {
        typical_capabilities: ['smokeSensor', 'battery'],
        common_automations: ['emergency_response', 'notification'],
        example_rules: [
          'Flash all lights if smoke detected',
          'Send emergency notifications',
        ],
      },
    };
  },

  getAttributes() {
    return {
      switch: {
        values: ['on', 'off'],
        type: 'enum',
        description: 'Switch state',
        rule_usage: 'Trigger when switch turns on/off, or control switch in actions',
      },
      level: {
        values: '0-100',
        type: 'number',
        description: 'Dimmer level percentage',
        rule_usage: 'Set specific dimmer level or trigger when level changes',
      },
      temperature: {
        type: 'number',
        unit: '°F or °C',
        description: 'Temperature reading',
        rule_usage: 'Trigger when temperature above/below threshold',
      },
      motion: {
        values: ['active', 'inactive'],
        type: 'enum',
        description: 'Motion detection state',
        rule_usage: 'Most common trigger for automation rules',
      },
      contact: {
        values: ['open', 'closed'],
        type: 'enum',
        description: 'Contact sensor state',
        rule_usage: 'Trigger when door/window opens or closes',
      },
      lock: {
        values: ['locked', 'unlocked'],
        type: 'enum',
        description: 'Lock state',
        rule_usage: 'Control lock or trigger when lock state changes',
      },
      battery: {
        values: '0-100',
        type: 'number',
        unit: '%',
        description: 'Battery level percentage',
        rule_usage: 'Monitor battery levels and alert when low',
      },
      presence: {
        values: ['present', 'not present'],
        type: 'enum',
        description: 'Presence detection state',
        rule_usage: 'Trigger home/away automations',
      },
      illuminance: {
        type: 'number',
        unit: 'lux',
        description: 'Light level measurement',
        rule_usage: 'Trigger lights based on ambient light levels',
      },
      humidity: {
        values: '0-100',
        type: 'number',
        unit: '%',
        description: 'Relative humidity percentage',
        rule_usage: 'Monitor and control humidity-related devices',
      },
      water: {
        values: ['wet', 'dry'],
        type: 'enum',
        description: 'Water detection state',
        rule_usage: 'Emergency response for leak detection',
      },
      smoke: {
        values: ['detected', 'clear'],
        type: 'enum',
        description: 'Smoke detection state',
        rule_usage: 'Emergency response and safety automation',
      },
      carbonMonoxide: {
        values: ['detected', 'clear'],
        type: 'enum',
        description: 'Carbon monoxide detection state',
        rule_usage: 'Emergency response and safety automation',
      },
    };
  },
};