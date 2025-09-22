import { Prompt } from '@modelcontextprotocol/sdk/types.js';

export const bestPracticesPrompt = {
  definition: {
    name: 'best_practices',
    description: 'Provide best practices guidance for Rules Machine automation',
    arguments: [
      {
        name: 'topic',
        description: 'Specific topic or area for best practices (e.g., "performance", "security", "organization")',
        required: false,
      },
      {
        name: 'rule_type',
        description: 'Type of rule or automation (e.g., "lighting", "security", "climate")',
        required: false,
      },
      {
        name: 'complexity_level',
        description: 'Complexity level (simple, intermediate, advanced)',
        required: false,
      },
      {
        name: 'current_setup',
        description: 'Description of current automation setup or specific situation',
        required: false,
      },
    ],
  } as Prompt,

  async execute(args: any) {
    const { topic, rule_type, complexity_level, current_setup } = args;

    let prompt = `You are a Hubitat Rules Machine best practices consultant. Provide comprehensive guidance on automation best practices.

## Request Context:`;

    if (topic) {
      prompt += `
### Focus Topic: ${topic}`;
    }

    if (rule_type) {
      prompt += `
### Rule Type: ${rule_type}`;
    }

    if (complexity_level) {
      prompt += `
### Complexity Level: ${complexity_level}`;
    }

    if (current_setup) {
      prompt += `
### Current Setup:
${current_setup}`;
    }

    prompt += `

## Comprehensive Best Practices Guide:

Please provide detailed best practices covering the following areas:

### 1. Rule Design and Architecture
- **Naming Conventions**: How to name rules for clarity and organization
- **Single Responsibility**: Keeping rules focused on specific automation goals
- **Rule Organization**: Grouping and categorizing rules effectively
- **Documentation**: Commenting and describing complex rules

### 2. Trigger Optimization
- **Specificity**: Using precise triggers to avoid unnecessary executions
- **Event vs Polling**: When to use device events vs time-based polling
- **Multiple Triggers**: Best practices for rules with multiple trigger conditions
- **Trigger Efficiency**: Minimizing system load from trigger monitoring

### 3. Condition Logic
- **Logical Structure**: Organizing conditions for readability and performance
- **Time-based Conditions**: Effective use of time ranges and astronomical events
- **Device State Conditions**: Checking device states efficiently
- **Mode and HSM Integration**: Using system modes and security states effectively

### 4. Action Implementation
- **Action Sequencing**: Proper ordering of actions for reliable execution
- **Error Handling**: Implementing safeguards and fallback actions
- **Device Command Timing**: Managing delays between device commands
- **Notification Best Practices**: Effective alert and notification strategies

### 5. Performance and Efficiency
- **Resource Management**: Minimizing hub resource usage
- **Rule Execution Frequency**: Avoiding excessive rule triggering
- **Device Communication**: Optimizing wireless device interactions
- **Logging Strategy**: When to enable/disable logging for performance

### 6. State Management
- **Private Booleans**: When and how to use rule-specific state variables
- **Hub Variables**: Best practices for cross-rule communication
- **Variable Naming**: Consistent naming conventions for variables
- **State Persistence**: Managing automation state across hub reboots

### 7. Testing and Validation
- **Development Testing**: How to test rules during development
- **Production Monitoring**: Ongoing monitoring of rule performance
- **Edge Case Testing**: Testing unusual scenarios and failure modes
- **Regression Testing**: Ensuring changes don't break existing functionality

### 8. Security and Safety
- **Access Control**: Securing automation rules and hub access
- **Fail-Safe Design**: Ensuring safe behavior during failures
- **Privacy Considerations**: Protecting sensitive automation data
- **Emergency Procedures**: Automation behavior during emergencies

### 9. Maintenance and Updates
- **Regular Review**: Periodic assessment of rule effectiveness
- **Cleanup Procedures**: Removing obsolete rules and variables
- **Update Strategies**: Managing rule changes and improvements
- **Backup and Recovery**: Protecting automation configurations

### 10. Integration Best Practices
- **Device Selection**: Choosing reliable devices for automation
- **Network Considerations**: Ensuring robust wireless communication
- **External Integrations**: Best practices for connecting external systems
- **Scalability**: Designing automation that grows with your needs

### 11. Common Anti-Patterns to Avoid
- **Over-automation**: Automating everything vs automating what adds value
- **Complex Single Rules**: When to break large rules into smaller ones
- **Trigger Conflicts**: Avoiding rules that interfere with each other
- **Performance Killers**: Patterns that can slow down your hub

### 12. Specific Recommendations for Your Context
Based on the provided context (topic, rule type, complexity level, current setup), provide:
- Targeted recommendations for your specific situation
- Potential improvements to current practices
- Advanced techniques that could be beneficial
- Warning signs to watch for in your setup

Focus on practical, actionable advice that can be immediately applied to improve automation reliability, performance, and maintainability.`;

    return {
      description: 'Comprehensive best practices guidance for Rules Machine automation',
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