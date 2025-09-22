import { RuleTemplate, TriggerTemplate, ConditionTemplate, ActionTemplate, VariableTemplate } from '../types/rules-api.js';

export class TemplateGenerator {
  generateRuleTemplate(goal: string, complexity: string, devices: string[]): RuleTemplate {
    const analyzedGoal = this.analyzeAutomationGoal(goal);

    return {
      name: this.generateRuleName(goal),
      description: goal,
      triggers: this.suggestTriggers(analyzedGoal, devices),
      conditions: complexity !== 'simple' ? this.suggestConditions(analyzedGoal, complexity) : undefined,
      actions: this.suggestActions(analyzedGoal, devices),
      variables: complexity === 'advanced' ? this.suggestVariables(analyzedGoal) : undefined,
      complexity: complexity as 'simple' | 'intermediate' | 'advanced',
    };
  }

  generateInstructions(template: RuleTemplate): string[] {
    const instructions = [
      'Open Rules Machine in Hubitat admin interface',
      'Click "Create New Rule"',
      `Set rule name to: "${template.name}"`,
    ];

    if (template.triggers.length > 0) {
      instructions.push('Configure triggers:');
      template.triggers.forEach((trigger, index) => {
        instructions.push(`  ${index + 1}. ${trigger.description}`);
        trigger.instructions.forEach(instruction => {
          instructions.push(`     - ${instruction}`);
        });
      });
    }

    if (template.conditions && template.conditions.length > 0) {
      instructions.push('Add conditions:');
      template.conditions.forEach((condition, index) => {
        instructions.push(`  ${index + 1}. ${condition.description}`);
        condition.instructions.forEach(instruction => {
          instructions.push(`     - ${instruction}`);
        });
      });
    }

    if (template.actions.length > 0) {
      instructions.push('Set up actions:');
      template.actions.forEach((action, index) => {
        instructions.push(`  ${index + 1}. ${action.description}`);
        action.instructions.forEach(instruction => {
          instructions.push(`     - ${instruction}`);
        });
      });
    }

    if (template.variables && template.variables.length > 0) {
      instructions.push('Configure variables:');
      template.variables.forEach((variable, index) => {
        instructions.push(`  ${index + 1}. ${variable.description} (${variable.type})`);
        instructions.push(`     Usage: ${variable.usage}`);
      });
    }

    instructions.push('Test rule with logging enabled');
    instructions.push('Disable logging once confirmed working');

    return instructions;
  }

  getBestPractices(complexity: string): string[] {
    const basic = [
      'Use descriptive rule names that explain the automation purpose',
      'Start with logging enabled for testing and debugging',
      'Keep rules focused on single automation goals',
      'Use hub variables for data sharing between rules',
      'Test thoroughly before disabling logging',
    ];

    if (complexity === 'intermediate') {
      return [
        ...basic,
        'Consider using conditional logic to prevent unwanted triggers',
        'Use delays appropriately to avoid rapid state changes',
        'Group related devices for easier management',
      ];
    }

    if (complexity === 'advanced') {
      return [
        ...basic,
        'Consider using Private Boolean for complex logic states',
        'Implement proper error handling with conditions',
        'Use Rule Machine subroutines for reusable logic',
        'Document complex rules with detailed descriptions',
        'Consider rule dependencies and execution order',
        'Use hub variables for coordination between multiple rules',
      ];
    }

    return basic;
  }

  private analyzeAutomationGoal(goal: string): any {
    const lowerGoal = goal.toLowerCase();

    return {
      isLighting: lowerGoal.includes('light') || lowerGoal.includes('lamp') || lowerGoal.includes('dimmer'),
      isMotion: lowerGoal.includes('motion') || lowerGoal.includes('movement'),
      isTime: lowerGoal.includes('time') || lowerGoal.includes('schedule') || lowerGoal.includes('sunrise') || lowerGoal.includes('sunset'),
      isSecurity: lowerGoal.includes('security') || lowerGoal.includes('alarm') || lowerGoal.includes('lock') || lowerGoal.includes('door') || lowerGoal.includes('window'),
      isTemperature: lowerGoal.includes('temperature') || lowerGoal.includes('thermostat') || lowerGoal.includes('heating') || lowerGoal.includes('cooling'),
      isPresence: lowerGoal.includes('presence') || lowerGoal.includes('away') || lowerGoal.includes('home') || lowerGoal.includes('arrive') || lowerGoal.includes('leave'),
      isNotification: lowerGoal.includes('notify') || lowerGoal.includes('alert') || lowerGoal.includes('message') || lowerGoal.includes('text'),
      goal: goal,
    };
  }

  private generateRuleName(goal: string): string {
    const words = goal.split(' ').slice(0, 4);
    return words.map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
  }

  private suggestTriggers(analyzedGoal: any, devices: string[]): TriggerTemplate[] {
    const triggers: TriggerTemplate[] = [];

    if (analyzedGoal.isMotion) {
      triggers.push({
        type: 'device',
        description: 'Motion sensor becomes active',
        attribute: 'motion',
        value: 'active',
        instructions: [
          'Select "Device" as trigger type',
          'Choose motion sensor from device list',
          'Select "motion" attribute',
          'Set value to "active"',
        ],
      });
    }

    if (analyzedGoal.isTime) {
      triggers.push({
        type: 'time',
        description: 'Time-based trigger',
        instructions: [
          'Select "Time" as trigger type',
          'Choose specific time, sunrise/sunset, or time period',
          'Configure any offsets if needed',
        ],
      });
    }

    if (analyzedGoal.isPresence) {
      triggers.push({
        type: 'device',
        description: 'Presence sensor changes',
        attribute: 'presence',
        instructions: [
          'Select "Device" as trigger type',
          'Choose presence sensor or mobile device',
          'Select "presence" attribute',
          'Set value to "present" or "not present"',
        ],
      });
    }

    if (analyzedGoal.isSecurity) {
      triggers.push({
        type: 'device',
        description: 'Contact sensor changes',
        attribute: 'contact',
        instructions: [
          'Select "Device" as trigger type',
          'Choose door/window sensor',
          'Select "contact" attribute',
          'Set value to "open" or "closed"',
        ],
      });
    }

    if (triggers.length === 0) {
      triggers.push({
        type: 'device',
        description: 'Generic device trigger based on your automation goal',
        instructions: [
          'Select "Device" as trigger type',
          'Choose appropriate device from your list',
          'Select relevant attribute that should trigger the automation',
          'Set the value that should start the rule',
        ],
      });
    }

    return triggers;
  }

  private suggestConditions(analyzedGoal: any, complexity: string): ConditionTemplate[] {
    const conditions: ConditionTemplate[] = [];

    if (analyzedGoal.isLighting && analyzedGoal.isTime) {
      conditions.push({
        type: 'time',
        description: 'Only during evening/night hours',
        instructions: [
          'Add "Time" condition',
          'Set time range (e.g., sunset to sunrise)',
          'Use "Between times" option',
        ],
      });
    }

    if (analyzedGoal.isPresence) {
      conditions.push({
        type: 'device',
        description: 'Only when someone is home',
        instructions: [
          'Add "Device" condition',
          'Select presence sensor or mobile device',
          'Set condition to "present"',
        ],
      });
    }

    if (complexity === 'advanced') {
      conditions.push({
        type: 'variable',
        description: 'Check hub variable state',
        instructions: [
          'Add "Variable" condition',
          'Select hub variable name',
          'Set appropriate comparison and value',
        ],
      });
    }

    return conditions;
  }

  private suggestActions(analyzedGoal: any, devices: string[]): ActionTemplate[] {
    const actions: ActionTemplate[] = [];

    if (analyzedGoal.isLighting) {
      actions.push({
        type: 'device',
        description: 'Control lights',
        instructions: [
          'Select "Device Actions"',
          'Choose lights to control',
          'Select action (on/off, set level, set color)',
          'Configure parameters if needed',
        ],
      });
    }

    if (analyzedGoal.isNotification) {
      actions.push({
        type: 'notification',
        description: 'Send notification',
        instructions: [
          'Select "Notification" action',
          'Choose notification device or service',
          'Enter message text',
          'Configure priority if needed',
        ],
      });
    }

    if (analyzedGoal.isSecurity) {
      actions.push({
        type: 'device',
        description: 'Control security devices',
        instructions: [
          'Select "Device Actions"',
          'Choose security device (lock, alarm, etc.)',
          'Select appropriate action',
          'Configure any parameters',
        ],
      });
    }

    if (analyzedGoal.isTemperature) {
      actions.push({
        type: 'device',
        description: 'Control thermostat',
        instructions: [
          'Select "Device Actions"',
          'Choose thermostat device',
          'Select action (set heating/cooling setpoint, set mode)',
          'Enter temperature value',
        ],
      });
    }

    if (actions.length === 0) {
      actions.push({
        type: 'device',
        description: 'Device action based on your automation goal',
        instructions: [
          'Select "Device Actions"',
          'Choose target device(s)',
          'Select appropriate action for your automation',
          'Configure any required parameters',
        ],
      });
    }

    return actions;
  }

  private suggestVariables(analyzedGoal: any): VariableTemplate[] {
    const variables: VariableTemplate[] = [];

    if (analyzedGoal.goal.toLowerCase().includes('counter') || analyzedGoal.goal.toLowerCase().includes('count')) {
      variables.push({
        name: 'automation_counter',
        type: 'hub',
        description: 'Counter variable for tracking events',
        usage: 'Increment/decrement to track occurrences',
      });
    }

    variables.push({
      name: 'automation_state',
      type: 'private_boolean',
      description: 'Boolean to track automation state',
      usage: 'Set true/false to control rule behavior',
    });

    if (analyzedGoal.isTime) {
      variables.push({
        name: 'last_run_time',
        type: 'hub',
        description: 'Store last execution time',
        usage: 'Track when automation last ran',
      });
    }

    return variables;
  }
}