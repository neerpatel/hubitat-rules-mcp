import { Resource } from '@modelcontextprotocol/sdk/types.js';

export const patternResources = {
  list(): Resource[] {
    return [
      {
        uri: 'hubitat://patterns/common-rules',
        name: 'Common Rule Patterns',
        description: 'Library of commonly used rule patterns and templates',
        mimeType: 'application/json',
      },
      {
        uri: 'hubitat://patterns/advanced-techniques',
        name: 'Advanced Techniques',
        description: 'Advanced Rules Machine techniques and patterns',
        mimeType: 'application/json',
      },
      {
        uri: 'hubitat://patterns/troubleshooting',
        name: 'Troubleshooting Guide',
        description: 'Common issues and solutions for Rules Machine',
        mimeType: 'application/json',
      },
    ];
  },

  async getContent(uri: string): Promise<any> {
    switch (uri) {
      case 'hubitat://patterns/common-rules':
        return this.getCommonRulePatterns();
      case 'hubitat://patterns/advanced-techniques':
        return this.getAdvancedTechniques();
      case 'hubitat://patterns/troubleshooting':
        return this.getTroubleshootingGuide();
      default:
        throw new Error(`Unknown resource: ${uri}`);
    }
  },

  getCommonRulePatterns() {
    return {
      basic_motion_lighting: {
        name: 'Basic Motion Lighting',
        description: 'Turn lights on with motion, off after delay',
        complexity: 'simple',
        triggers: [
          {
            type: 'device',
            description: 'Motion sensor becomes active',
            setup: 'Select motion sensor → motion → active',
          },
        ],
        actions: [
          {
            type: 'device',
            description: 'Turn on lights',
            setup: 'Select lights → turn on',
          },
          {
            type: 'device',
            description: 'Turn off lights after delay',
            setup: 'Select lights → turn off → delay 5 minutes',
          },
        ],
        variations: [
          'Add time restrictions (only at night)',
          'Add presence conditions (only when home)',
          'Use different delays for different times',
        ],
      },
      door_left_open: {
        name: 'Door Left Open Alert',
        description: 'Alert if door is left open too long',
        complexity: 'simple',
        triggers: [
          {
            type: 'device',
            description: 'Contact sensor opens',
            setup: 'Select door sensor → contact → open',
          },
        ],
        conditions: [
          {
            type: 'device',
            description: 'Door still open after delay',
            setup: 'Select same door sensor → contact → open → delay 10 minutes',
          },
        ],
        actions: [
          {
            type: 'notification',
            description: 'Send notification',
            setup: 'Send notification → "Front door left open"',
          },
        ],
        variations: [
          'Different delays for different doors',
          'Escalating notifications',
          'Include temperature conditions',
        ],
      },
      bedtime_routine: {
        name: 'Bedtime Routine',
        description: 'Automated bedtime actions',
        complexity: 'intermediate',
        triggers: [
          {
            type: 'mode',
            description: 'Mode changes to Night',
            setup: 'Mode changes → Night',
          },
        ],
        actions: [
          {
            type: 'device',
            description: 'Lock all doors',
            setup: 'Select all locks → lock',
          },
          {
            type: 'device',
            description: 'Turn off most lights',
            setup: 'Select main lights → turn off',
          },
          {
            type: 'device',
            description: 'Dim bedroom lights',
            setup: 'Select bedroom lights → set level 10%',
          },
          {
            type: 'device',
            description: 'Adjust thermostat',
            setup: 'Set heating setpoint to 68°F',
          },
        ],
        variations: [
          'Add HSM arming',
          'Include window shade control',
          'Add sleep sound activation',
        ],
      },
      vacation_mode: {
        name: 'Vacation Mode Simulation',
        description: 'Simulate presence while away',
        complexity: 'advanced',
        triggers: [
          {
            type: 'variable',
            description: 'Vacation mode enabled',
            setup: 'Hub variable "vacation_mode" → true',
          },
        ],
        actions: [
          {
            type: 'device',
            description: 'Random light control',
            setup: 'Turn lights on/off at random times between sunset and bedtime',
          },
          {
            type: 'device',
            description: 'TV simulation',
            setup: 'Turn on entertainment devices randomly in evening',
          },
        ],
        requirements: [
          'Use multiple rules with random delays',
          'Use private booleans to track state',
          'Consider seasonal sunset/sunrise changes',
        ],
      },
      water_leak_emergency: {
        name: 'Water Leak Emergency Response',
        description: 'Immediate response to water detection',
        complexity: 'intermediate',
        triggers: [
          {
            type: 'device',
            description: 'Water sensor detects water',
            setup: 'Select water sensor → water → wet',
          },
        ],
        actions: [
          {
            type: 'device',
            description: 'Shut off main water valve',
            setup: 'Select water valve → close',
          },
          {
            type: 'notification',
            description: 'Emergency notification',
            setup: 'Send urgent notification with location',
          },
          {
            type: 'device',
            description: 'Flash lights',
            setup: 'Flash all lights to indicate emergency',
          },
        ],
        critical_notes: [
          'Test water shutoff valve regularly',
          'Ensure notifications reach multiple people',
          'Consider backup power for valve control',
        ],
      },
      climate_optimization: {
        name: 'Smart Climate Control',
        description: 'Optimize HVAC based on presence and schedule',
        complexity: 'advanced',
        triggers: [
          {
            type: 'presence',
            description: 'Presence changes',
            setup: 'Any presence sensor changes',
          },
          {
            type: 'time',
            description: 'Schedule times',
            setup: 'Multiple time triggers for schedule',
          },
        ],
        conditions: [
          {
            type: 'time',
            description: 'Time-based conditions',
            setup: 'Different settings for different times',
          },
          {
            type: 'device',
            description: 'Temperature thresholds',
            setup: 'Only adjust if temperature difference > 2°F',
          },
        ],
        actions: [
          {
            type: 'device',
            description: 'Adjust setpoints',
            setup: 'Set heating/cooling based on presence and schedule',
          },
          {
            type: 'variable',
            description: 'Track energy mode',
            setup: 'Set hub variable for energy saving state',
          },
        ],
        variables: [
          'energy_save_mode (hub variable)',
          'last_presence_change (hub variable)',
          'hvac_override (private boolean)',
        ],
      },
    };
  },

  getAdvancedTechniques() {
    return {
      state_management: {
        private_booleans: {
          description: 'Use private booleans for complex rule state',
          use_cases: [
            'Track whether automation is active',
            'Implement toggle behavior',
            'Create rule dependencies',
            'Manage complex timing sequences',
          ],
          example: 'Private boolean "automation_active" to prevent rule conflicts',
          best_practices: [
            'Initialize booleans to known state on rule creation',
            'Use descriptive names',
            'Document boolean purposes',
            'Reset booleans during rule updates',
          ],
        },
        hub_variables: {
          description: 'Share data between rules and external systems',
          use_cases: [
            'Counter variables for event tracking',
            'Status information for dashboards',
            'Communication with external systems',
            'Complex state that needs persistence',
          ],
          example: 'Hub variable "guest_mode" to modify multiple rule behaviors',
          best_practices: [
            'Use consistent naming conventions',
            'Document variable types and ranges',
            'Initialize with sensible defaults',
            'Clean up unused variables',
          ],
        },
        local_variables: {
          description: 'Temporary storage within a single rule',
          use_cases: [
            'Store calculation results',
            'Track intermediate states',
            'Simplify complex logic',
          ],
          limitations: [
            'Only available within single rule execution',
            'Lost between rule executions',
            'Cannot be shared between rules',
          ],
        },
      },
      timing_techniques: {
        delays_and_waits: {
          description: 'Control timing in rule execution',
          delay_actions: {
            description: 'Postpone actions',
            use_cases: ['Turn off lights after motion stops', 'Delayed notifications'],
            cancellation: 'New triggers can cancel pending delayed actions',
          },
          wait_for_events: {
            description: 'Pause rule execution until condition met',
            use_cases: ['Wait for door to close before locking', 'Wait for temperature change'],
            timeout: 'Always include timeout to prevent infinite waits',
          },
          periodic_schedules: {
            description: 'Repeating actions at intervals',
            setup: 'Use time triggers with repeat options',
            considerations: ['Battery device polling', 'Status checks', 'Maintenance reminders'],
          },
        },
        conditional_timing: {
          description: 'Different timing based on conditions',
          examples: [
            'Shorter delays during day, longer at night',
            'Different schedules for weekdays vs weekends',
            'Seasonal adjustments for lighting',
          ],
          implementation: 'Use conditional actions with time-based conditions',
        },
      },
      integration_patterns: {
        subroutines: {
          description: 'Reusable rule logic called by other rules',
          benefits: ['Reduce duplication', 'Centralize common logic', 'Easier maintenance'],
          use_cases: [
            'Common notification formatting',
            'Standard device control sequences',
            'Shared calculation logic',
          ],
          setup: 'Create rule without triggers, call from other rules',
        },
        rule_coordination: {
          description: 'Coordinate between multiple rules',
          techniques: [
            'Use hub variables for communication',
            'Private booleans for state sharing',
            'Rule machine API for direct control',
          ],
          patterns: [
            'Master/slave rule relationships',
            'Sequential rule execution',
            'Conditional rule activation',
          ],
        },
        external_integration: {
          description: 'Connect with systems outside Hubitat',
          methods: [
            'HTTP requests to external APIs',
            'MQTT for IoT device communication',
            'Webhooks for cloud service integration',
          ],
          considerations: [
            'Network reliability and timeouts',
            'Authentication and security',
            'Rate limiting and error handling',
          ],
        },
      },
      performance_optimization: {
        trigger_optimization: {
          description: 'Optimize rule triggers for performance',
          techniques: [
            'Use specific device triggers rather than "any device"',
            'Combine related triggers in single rule when possible',
            'Use time-based triggers efficiently',
          ],
          anti_patterns: [
            'Too many rules triggered by same event',
            'Rules that check many conditions unnecessarily',
            'Polling-based triggers when event-based available',
          ],
        },
        condition_optimization: {
          description: 'Efficient condition checking',
          order_matters: 'Put most restrictive conditions first',
          caching: 'Use local variables to avoid repeated lookups',
          complexity: 'Break complex conditions into multiple simpler rules',
        },
        action_optimization: {
          description: 'Efficient action execution',
          batching: 'Group related device commands together',
          avoiding_conflicts: 'Use delays between conflicting commands',
          error_handling: 'Include conditions to prevent invalid actions',
        },
      },
    };
  },

  getTroubleshootingGuide() {
    return {
      common_issues: {
        rule_not_triggering: {
          symptoms: ['Rule never executes', 'Expected triggers not working'],
          possible_causes: [
            'Device not reporting status changes',
            'Trigger conditions too restrictive',
            'Device communication issues',
            'Rule disabled or paused',
          ],
          troubleshooting_steps: [
            'Check device status in device page',
            'Verify trigger configuration in rule',
            'Enable logging and monitor logs',
            'Test device manually to verify communication',
            'Check rule enabled/disabled status',
          ],
          solutions: [
            'Refresh device or check device driver',
            'Simplify trigger conditions',
            'Replace or relocate devices with poor communication',
            'Enable rule if disabled',
          ],
        },
        rule_triggering_too_often: {
          symptoms: ['Rule executes repeatedly', 'Unwanted rule executions'],
          possible_causes: [
            'Device sending duplicate events',
            'Trigger conditions too broad',
            'Rule triggering itself (feedback loop)',
            'Multiple similar rules conflicting',
          ],
          troubleshooting_steps: [
            'Review rule execution logs',
            'Check for device event spam in logs',
            'Analyze trigger conditions',
            'Look for rule conflicts',
          ],
          solutions: [
            'Add conditions to prevent duplicate execution',
            'Use private booleans to track rule state',
            'Combine similar rules to avoid conflicts',
            'Add delays to prevent rapid retriggering',
          ],
        },
        actions_not_working: {
          symptoms: ['Rule triggers but actions fail', 'Some actions work, others do not'],
          possible_causes: [
            'Device communication problems',
            'Invalid action parameters',
            'Device capability limitations',
            'Network or power issues',
          ],
          troubleshooting_steps: [
            'Test device control manually',
            'Check action configuration',
            'Review device capabilities',
            'Monitor network connectivity',
          ],
          solutions: [
            'Replace or relocate problematic devices',
            'Verify action parameters are valid',
            'Use appropriate commands for device type',
            'Add error handling and retries',
          ],
        },
        timing_issues: {
          symptoms: ['Actions happen at wrong times', 'Delays not working as expected'],
          possible_causes: [
            'Time zone configuration errors',
            'Daylight saving time issues',
            'Incorrect delay configuration',
            'Hub time synchronization problems',
          ],
          troubleshooting_steps: [
            'Verify hub time zone settings',
            'Check hub system time',
            'Review delay configurations in rules',
            'Test around DST transitions',
          ],
          solutions: [
            'Correct time zone in hub settings',
            'Sync hub time with internet time',
            'Use relative times (sunrise/sunset) when appropriate',
            'Account for DST in time-based rules',
          ],
        },
      },
      debugging_techniques: {
        logging: {
          description: 'Use logging to debug rule behavior',
          setup: 'Enable logging in rule settings',
          log_analysis: [
            'Look for rule execution entries',
            'Check device event entries',
            'Identify timing patterns',
            'Find error messages',
          ],
          best_practices: [
            'Enable logging during development',
            'Disable logging once rules are stable',
            'Use descriptive log messages',
            'Monitor logs regularly during testing',
          ],
        },
        test_conditions: {
          description: 'Manually test rule components',
          device_testing: [
            'Manually trigger devices to test communication',
            'Check device status pages for current values',
            'Test device commands from device page',
          ],
          rule_testing: [
            'Use "Run Rule" button to test actions',
            'Temporarily simplify triggers for testing',
            'Test individual actions separately',
          ],
        },
        systematic_approach: {
          description: 'Methodical debugging process',
          steps: [
            'Identify specific problem symptoms',
            'Isolate variables by testing components separately',
            'Check one thing at a time',
            'Document what works and what does not',
            'Make incremental changes',
          ],
          tools: [
            'Rule Machine logs',
            'Device event history',
            'Hub system logs',
            'Network connectivity tests',
          ],
        },
      },
      performance_issues: {
        slow_rule_execution: {
          symptoms: ['Rules take long time to execute', 'Delayed responses'],
          causes: [
            'Too many rules running simultaneously',
            'Complex rule logic',
            'Slow device responses',
            'Network congestion',
          ],
          solutions: [
            'Optimize rule triggers and conditions',
            'Reduce number of active rules',
            'Improve device communication reliability',
            'Simplify complex rule logic',
          ],
        },
        hub_performance: {
          symptoms: ['Hub becoming slow or unresponsive', 'Rule execution delays'],
          causes: [
            'Too many active rules',
            'Excessive logging',
            'Device communication overload',
            'Database growth',
          ],
          solutions: [
            'Disable unnecessary rules and logging',
            'Remove or replace problematic devices',
            'Regular hub maintenance and updates',
            'Monitor hub resource usage',
          ],
        },
      },
      best_practices_for_troubleshooting: {
        preparation: [
          'Document rule purposes and expected behavior',
          'Keep rule names descriptive and organized',
          'Use version control for rule changes',
          'Maintain inventory of devices and their roles',
        ],
        when_problems_occur: [
          'Enable logging before making changes',
          'Change one thing at a time',
          'Test thoroughly before deploying',
          'Keep backups of working rule configurations',
        ],
        ongoing_maintenance: [
          'Review logs periodically',
          'Update rules when adding/removing devices',
          'Clean up unused or disabled rules',
          'Monitor rule performance and execution frequency',
        ],
      },
    };
  },
};