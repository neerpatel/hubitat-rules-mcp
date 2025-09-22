import { Prompt } from '@modelcontextprotocol/sdk/types.js';

export const troubleshootPrompt = {
  definition: {
    name: 'troubleshoot_rule',
    description: 'Help troubleshoot and debug Rules Machine automation issues',
    arguments: [
      {
        name: 'problem_description',
        description: 'Description of the problem or issue',
        required: true,
      },
      {
        name: 'rule_details',
        description: 'Details about the rule having issues (name, triggers, actions, etc.)',
        required: false,
      },
      {
        name: 'device_information',
        description: 'Information about devices involved in the rule',
        required: false,
      },
      {
        name: 'error_logs',
        description: 'Any error messages or log entries related to the issue',
        required: false,
      },
      {
        name: 'expected_behavior',
        description: 'What should happen vs what is actually happening',
        required: false,
      },
    ],
  } as Prompt,

  async execute(args: any) {
    const { problem_description, rule_details, device_information, error_logs, expected_behavior } = args;

    let prompt = `You are a Hubitat Rules Machine troubleshooting expert. Help diagnose and resolve this automation issue:

## Problem Description:
${problem_description}

## Troubleshooting Context:`;

    if (expected_behavior) {
      prompt += `
### Expected vs Actual Behavior:
${expected_behavior}`;
    }

    if (rule_details) {
      prompt += `
### Rule Details:
${rule_details}`;
    }

    if (device_information) {
      prompt += `
### Device Information:
${device_information}`;
    }

    if (error_logs) {
      prompt += `
### Error Logs/Messages:
${error_logs}`;
    }

    prompt += `

## Systematic Troubleshooting Approach:

Please provide a comprehensive troubleshooting plan that includes:

### 1. Problem Classification
- Identify the type of issue (trigger, condition, action, timing, device, etc.)
- Determine if this is a new issue or recurring problem
- Assess the scope (affects one rule, multiple rules, or entire system)

### 2. Initial Diagnostic Steps
- What to check first to narrow down the root cause
- How to verify basic functionality (devices, communication, rule status)
- Quick tests to isolate the problem area

### 3. Detailed Investigation
- Step-by-step diagnostic procedures
- How to enable and interpret logging
- Device testing and verification steps
- Rule configuration review checklist

### 4. Common Causes and Solutions
- Most likely causes based on the symptoms described
- Known issues and their typical solutions
- Configuration mistakes to look for

### 5. Testing and Verification
- How to test the fix thoroughly
- What to monitor to ensure the issue is resolved
- Regression testing for related functionality

### 6. Prevention Strategies
- How to prevent this issue from recurring
- Best practices to implement
- Monitoring recommendations

### 7. When to Escalate
- Signs that indicate hardware problems
- When to check hub system health
- Community resources and additional help

## Key Areas to Investigate:

### Device Communication
- Check device status and last activity
- Verify network connectivity for wireless devices
- Test manual device control

### Rule Configuration
- Review trigger conditions and specificity
- Check condition logic and timing
- Verify action parameters and device compatibility

### Timing and Synchronization
- Examine delays and wait conditions
- Check for race conditions between rules
- Verify time zone and schedule settings

### System Health
- Hub performance and resource usage
- Database integrity and corruption
- Network stability and interference

### Integration Issues
- Conflicts between multiple rules
- Hub variable and private boolean usage
- External system communication

Provide specific, actionable troubleshooting steps that can be followed systematically to identify and resolve the issue.`;

    return {
      description: 'Systematic troubleshooting guidance for Rules Machine issues',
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