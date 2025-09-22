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
      {
        name: 'complexity_preference',
        description: 'Preferred complexity level (simple, intermediate, advanced)',
        required: false,
      },
    ],
  } as Prompt,

  async execute(args: any) {
    const { automation_goal, available_devices, existing_rules, complexity_preference = 'simple' } = args;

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
      try {
        const devices = JSON.parse(available_devices);
        prompt += `
### Available Devices (${devices.length} total):
${JSON.stringify(devices, null, 2)}`;
      } catch {
        prompt += `
### Available Devices:
${available_devices}`;
      }
    }

    if (existing_rules) {
      try {
        const rules = JSON.parse(existing_rules);
        prompt += `
### Existing Rules (${rules.length} total):
${JSON.stringify(rules, null, 2)}`;
      } catch {
        prompt += `
### Existing Rules:
${existing_rules}`;
      }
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

## Complexity Preference: ${complexity_preference}

Please provide step-by-step guidance for creating this automation, including:

1. **Recommended rule structure** (triggers, conditions, actions)
   - Suggest specific triggers based on the automation goal
   - Recommend conditions to make the rule more intelligent
   - Detail the actions needed to achieve the goal

2. **Device selection and capabilities** needed
   - Identify which devices from the available list are suitable
   - Explain the capabilities and attributes that will be used
   - Suggest alternatives if specific devices aren't available

3. **Integration considerations** with existing rules
   - Check for potential conflicts with existing rules
   - Suggest coordination opportunities
   - Recommend shared variables or subroutines if applicable

4. **Step-by-step implementation** instructions
   - Provide detailed UI navigation steps
   - Include specific parameter values and settings
   - Explain configuration options and their impacts

5. **Testing and validation** steps
   - Suggest testing procedures to verify the rule works
   - Recommend logging and monitoring approaches
   - Provide troubleshooting tips for common issues

6. **Best practices** for this type of automation
   - Performance optimization recommendations
   - Security and safety considerations
   - Maintenance and monitoring suggestions

7. **Advanced features** that could enhance the automation (if complexity allows)
   - Hub variable usage for coordination
   - Private boolean logic for state management
   - Integration with other systems or rules

Focus on practical, implementable guidance that the user can follow in the Rules Machine interface. Provide specific UI instructions and parameter values where possible.`;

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