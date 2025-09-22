import { RuleInfo, RuleAction, HubVariable, APIResponse, RulesClientConfig } from '../types/rules-api.js';

export class RulesClient {
  private hubIP: string;
  private accessToken: string;
  private timeout: number;

  constructor(hubIP: string, accessToken: string, timeout: number = 5000) {
    this.hubIP = hubIP;
    this.accessToken = accessToken;
    this.timeout = timeout;
  }

  private async makeRequest(endpoint: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET', body?: any): Promise<APIResponse> {
    // Support both direct app ID and access token in URL
    const baseUrl = this.accessToken.includes('/')
      ? `http://${this.hubIP}/apps/api/${this.accessToken}`
      : `http://${this.hubIP}/apps/api/APP_ID/${endpoint}?access_token=${this.accessToken}`;

    const url = this.accessToken.includes('/')
      ? `${baseUrl}/${endpoint}`
      : baseUrl.replace('APP_ID', this.getAppId());

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.accessToken}`,
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(this.timeout),
      });

      const data = await response.json();

      return {
        status: response.status,
        success: response.ok,
        data: data.success ? data : data,
      };
    } catch (error) {
      return {
        status: 0,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private getAppId(): string {
    // This would need to be configured or discovered
    // For now, return a placeholder that needs to be replaced
    return process.env.HUBITAT_APP_ID || 'CONFIGURE_APP_ID';
  }

  async getRuleList(): Promise<RuleInfo[]> {
    const response = await this.makeRequest('rules/list');
    if (!response.success) {
      throw new Error(response.error || 'Failed to get rule list');
    }
    return response.data.rules || response.data;
  }

  async getRuleInfo(ruleId: string): Promise<RuleInfo> {
    const response = await this.makeRequest(`rules/${ruleId}/status`);
    if (!response.success) {
      throw new Error(response.error || `Failed to get rule info for ${ruleId}`);
    }
    return response.data.status || response.data;
  }

  async executeRuleAction(ruleIds: string[], action: RuleAction): Promise<any[]> {
    // Use batch endpoint if multiple rules, individual endpoints for single rules
    if (ruleIds.length > 1) {
      const response = await this.makeRequest(`rules/batch/${action}`, 'POST', { ruleIds });
      if (!response.success) {
        throw new Error(response.error || `Failed to execute batch ${action}`);
      }
      return Object.entries(response.data.results || {}).map(([ruleId, result]: [string, any]) => ({
        ruleId,
        success: result.success,
        data: result,
        error: result.error,
      }));
    } else {
      const ruleId = ruleIds[0];
      try {
        const response = await this.makeRequest(`rules/${ruleId}/${action}`, 'POST');
        return [{
          ruleId,
          success: response.success,
          data: response.data,
          error: response.error,
        }];
      } catch (error) {
        return [{
          ruleId,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        }];
      }
    }
  }

  async getRuleStatus(ruleIds: string[]): Promise<any[]> {
    const results = [];

    for (const ruleId of ruleIds) {
      try {
        const response = await this.makeRequest(`rules/${ruleId}/status`);
        results.push({
          ruleId,
          success: response.success,
          status: response.data,
          error: response.error,
        });
      } catch (error) {
        results.push({
          ruleId,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return results;
  }

  async getHubVariables(): Promise<HubVariable[]> {
    const response = await this.makeRequest('variables/list');
    if (!response.success) {
      throw new Error(response.error || 'Failed to get hub variables');
    }
    return response.data.variables || response.data;
  }

  async getHubVariable(name: string): Promise<HubVariable> {
    const response = await this.makeRequest(`variables/${name}`);
    if (!response.success) {
      throw new Error(response.error || `Failed to get hub variable ${name}`);
    }
    return response.data.variable || response.data;
  }

  async setHubVariable(name: string, value: string): Promise<any> {
    const response = await this.makeRequest(`variables/${name}`, 'PUT', { value });
    if (!response.success) {
      throw new Error(response.error || `Failed to set hub variable ${name}`);
    }
    return response.data.variable || response.data;
  }

  async runRule(ruleId: string): Promise<any> {
    return this.executeRuleAction([ruleId], 'run');
  }

  async stopRule(ruleId: string): Promise<any> {
    return this.executeRuleAction([ruleId], 'stop');
  }

  async pauseRule(ruleId: string): Promise<any> {
    return this.executeRuleAction([ruleId], 'pause');
  }

  async resumeRule(ruleId: string): Promise<any> {
    return this.executeRuleAction([ruleId], 'resume');
  }

  // Device discovery methods
  async getDevicesList(): Promise<any[]> {
    const response = await this.makeRequest('devices/list');
    if (!response.success) {
      throw new Error(response.error || 'Failed to get devices list');
    }
    return response.data.devices || response.data;
  }

  async getDeviceDetails(deviceId: string): Promise<any> {
    const response = await this.makeRequest(`devices/${deviceId}`);
    if (!response.success) {
      throw new Error(response.error || `Failed to get device details for ${deviceId}`);
    }
    return response.data.device || response.data;
  }

  async getDeviceCapabilities(deviceId: string): Promise<any> {
    const response = await this.makeRequest(`devices/${deviceId}/capabilities`);
    if (!response.success) {
      throw new Error(response.error || `Failed to get device capabilities for ${deviceId}`);
    }
    return response.data;
  }

  // System information methods
  async getSystemInfo(): Promise<any> {
    const response = await this.makeRequest('system/info');
    if (!response.success) {
      throw new Error(response.error || 'Failed to get system info');
    }
    return response.data.system || response.data;
  }

  async getHealthCheck(): Promise<any> {
    const response = await this.makeRequest('system/health');
    if (!response.success) {
      throw new Error(response.error || 'Failed to get health check');
    }
    return response.data.health || response.data;
  }

  // Rule analysis methods
  async analyzeRule(ruleId: string): Promise<any> {
    const response = await this.makeRequest(`rules/${ruleId}/analyze`);
    if (!response.success) {
      throw new Error(response.error || `Failed to analyze rule ${ruleId}`);
    }
    return response.data;
  }

  async analyzeAllRules(): Promise<any> {
    const response = await this.makeRequest('rules/analyze/all');
    if (!response.success) {
      throw new Error(response.error || 'Failed to analyze all rules');
    }
    return response.data;
  }
}