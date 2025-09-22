import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { RulesClient } from '../utils/rules-client.js';
import { RuleAnalysis } from '../types/rules-api.js';
import { ToolResponse } from '../types/mcp.js';

function analyzeIndividualRule(rule: any, analysisType: string): RuleAnalysis {
  const analysis: RuleAnalysis = {
    ruleId: rule.id,
    name: rule.name,
    complexity: assessComplexity(rule),
    issues: [],
    suggestions: [],
    optimizations: [],
    dependencies: [],
  };

  if (analysisType === 'performance' || analysisType === 'overview') {
    analyzePerformance(rule, analysis);
  }

  if (analysisType === 'optimization' || analysisType === 'overview') {
    analyzeOptimizations(rule, analysis);
  }

  if (analysisType === 'conflicts' || analysisType === 'overview') {
    analyzeConflicts(rule, analysis);
  }

  return analysis;
}

function analyzeRuleSystem(rules: any[], analysisType: string): any {
  const systemAnalysis = {
    total_rules: rules.length,
    enabled_rules: rules.filter(r => r.enabled).length,
    disabled_rules: rules.filter(r => !r.enabled).length,
    complexity_distribution: getComplexityDistribution(rules),
    potential_conflicts: findPotentialConflicts(rules),
    optimization_opportunities: findSystemOptimizations(rules),
    best_practices_violations: checkBestPractices(rules),
  };

  return systemAnalysis;
}

function assessComplexity(rule: any): 'simple' | 'intermediate' | 'advanced' {
  let complexityScore = 0;

  if (rule.name.length > 50) complexityScore += 1;
  if (rule.version && parseFloat(rule.version) > 5.0) complexityScore += 2;

  if (complexityScore <= 1) return 'simple';
  if (complexityScore <= 3) return 'intermediate';
  return 'advanced';
}

function analyzePerformance(rule: any, analysis: RuleAnalysis): void {
  if (!rule.enabled) {
    analysis.issues.push('Rule is disabled - consider removing if no longer needed');
  }

  if (rule.name.includes('test') || rule.name.includes('temp')) {
    analysis.issues.push('Rule appears to be temporary - consider cleanup');
  }

  analysis.suggestions.push('Enable logging temporarily to monitor rule execution frequency');
}

function analyzeOptimizations(rule: any, analysis: RuleAnalysis): void {
  if (rule.name.length < 10) {
    analysis.optimizations.push('Consider using more descriptive rule name');
  }

  analysis.optimizations.push('Review trigger conditions to ensure they are as specific as possible');
  analysis.optimizations.push('Consider consolidating similar rules if appropriate');
}

function analyzeConflicts(rule: any, analysis: RuleAnalysis): void {
  analysis.suggestions.push('Review for potential conflicts with other automation rules');
  analysis.suggestions.push('Ensure rule execution order is appropriate for dependent actions');
}

function getComplexityDistribution(rules: any[]): any {
  const distribution = { simple: 0, intermediate: 0, advanced: 0 };
  rules.forEach(rule => {
    const complexity = assessComplexity(rule);
    distribution[complexity]++;
  });
  return distribution;
}

function findPotentialConflicts(rules: any[]): string[] {
  const conflicts = [];

  const duplicateNames = findDuplicateNames(rules);
  if (duplicateNames.length > 0) {
    conflicts.push(`Duplicate rule names found: ${duplicateNames.join(', ')}`);
  }

  if (rules.length > 50) {
    conflicts.push('Large number of rules may impact performance - consider consolidation');
  }

  return conflicts;
}

function findSystemOptimizations(rules: any[]): string[] {
  const optimizations = [];

  const disabledCount = rules.filter(r => !r.enabled).length;
  if (disabledCount > 5) {
    optimizations.push(`${disabledCount} disabled rules - consider cleanup`);
  }

  if (rules.length > 20) {
    optimizations.push('Consider organizing rules into categories or using subroutines');
  }

  return optimizations;
}

function checkBestPractices(rules: any[]): string[] {
  const violations = [];

  const versionCounts = new Map();
  rules.forEach(rule => {
    const version = rule.version || 'unknown';
    versionCounts.set(version, (versionCounts.get(version) || 0) + 1);
  });

  if (versionCounts.size > 3) {
    violations.push('Mixed rule versions detected - consider updating older rules');
  }

  return violations;
}

function findDuplicateNames(rules: any[]): string[] {
  const nameCount = new Map();
  rules.forEach(rule => {
    const name = rule.name.toLowerCase();
    nameCount.set(name, (nameCount.get(name) || 0) + 1);
  });

  return Array.from(nameCount.entries())
    .filter(([name, count]) => count > 1)
    .map(([name]) => name);
}

export const ruleAnalyzerTool = {
  definition: {
    name: 'analyze_rule',
    description: 'Analyze existing Rules Machine rules for optimization and improvement opportunities',
    inputSchema: {
      type: 'object',
      properties: {
        hubitat_ip: {
          type: 'string',
          description: 'Hubitat hub IP address',
        },
        access_token: {
          type: 'string',
          description: 'Access token for Rules Machine API',
        },
        rule_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Specific rule IDs to analyze (optional - if not provided, analyzes all rules)',
        },
        analysis_type: {
          type: 'string',
          enum: ['performance', 'optimization', 'conflicts', 'overview'],
          description: 'Type of analysis to perform',
          default: 'overview',
        },
      },
      required: ['hubitat_ip', 'access_token'],
    },
  } as Tool,

  async execute(args: any): Promise<ToolResponse> {
    try {
      const { hubitat_ip, access_token, rule_ids, analysis_type = 'overview' } = args;

      const rulesClient = new RulesClient(hubitat_ip, access_token);
      let rulesToAnalyze;

      if (rule_ids && rule_ids.length > 0) {
        rulesToAnalyze = [];
        for (const ruleId of rule_ids) {
          try {
            const ruleInfo = await rulesClient.getRuleInfo(ruleId);
            rulesToAnalyze.push(ruleInfo);
          } catch (error) {
            console.warn(`Could not get info for rule ${ruleId}: ${error}`);
          }
        }
      } else {
        rulesToAnalyze = await rulesClient.getRuleList();
      }

      const analyses = rulesToAnalyze.map(rule => analyzeIndividualRule(rule, analysis_type));
      const systemAnalysis = analyzeRuleSystem(rulesToAnalyze, analysis_type);

      return {
        content: [{
          type: 'text',
          text: JSON.stringify({
            action: 'rule_analysis',
            analysis_type,
            total_rules_analyzed: rulesToAnalyze.length,
            individual_rule_analyses: analyses,
            system_analysis: systemAnalysis,
            success: true,
          }, null, 2),
        }],
      };
    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: `Error analyzing rules: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }],
        isError: true,
      };
    }
  },
};