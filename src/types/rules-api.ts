export interface RuleInfo {
  id: string;
  name: string;
  label: string;
  enabled: boolean;
  version: string;
}

export type RuleAction = 'run' | 'stop' | 'pause' | 'resume';

export interface HubVariable {
  name: string;
  value: string;
  type: 'string' | 'number' | 'boolean';
}

export interface PrivateBoolean {
  ruleId: string;
  name: string;
  value: boolean;
}

export interface APIResponse {
  status: number;
  success: boolean;
  data?: any;
  error?: string;
}

export interface RuleTemplate {
  name: string;
  description: string;
  triggers: TriggerTemplate[];
  conditions?: ConditionTemplate[];
  actions: ActionTemplate[];
  variables?: VariableTemplate[];
  complexity: 'simple' | 'intermediate' | 'advanced';
}

export interface TriggerTemplate {
  type: 'device' | 'time' | 'mode' | 'hsm' | 'variable';
  description: string;
  device?: string;
  attribute?: string;
  value?: any;
  instructions: string[];
}

export interface ConditionTemplate {
  type: 'device' | 'time' | 'mode' | 'variable';
  description: string;
  instructions: string[];
}

export interface ActionTemplate {
  type: 'device' | 'notification' | 'mode' | 'variable' | 'rule';
  description: string;
  instructions: string[];
}

export interface VariableTemplate {
  name: string;
  type: 'hub' | 'local' | 'private_boolean';
  description: string;
  usage: string;
}

export interface RulesClientConfig {
  hubIP: string;
  accessToken: string;
  apiVersion: string;
  timeout?: number;
}

export interface RuleAnalysis {
  ruleId: string;
  name: string;
  complexity: 'simple' | 'intermediate' | 'advanced';
  issues: string[];
  suggestions: string[];
  optimizations: string[];
  dependencies: string[];
}