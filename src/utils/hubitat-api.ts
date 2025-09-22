import { Device, HubitatMode, HSMStatus, Location } from '../types/hubitat.js';
import { APIResponse } from '../types/rules-api.js';

export class HubitatAPI {
  private hubIP: string;
  private accessToken: string;
  private timeout: number;

  constructor(hubIP: string, accessToken: string, timeout: number = 5000) {
    this.hubIP = hubIP;
    this.accessToken = accessToken;
    this.timeout = timeout;
  }

  private async makeRequest(endpoint: string, method: 'GET' | 'POST' = 'GET', body?: any): Promise<APIResponse> {
    const url = `http://${this.hubIP}/apps/api/${this.accessToken}/${endpoint}`;

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(this.timeout),
      });

      const data = await response.json();

      return {
        status: response.status,
        success: response.ok,
        data,
      };
    } catch (error) {
      return {
        status: 0,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async getDevices(): Promise<Device[]> {
    const response = await this.makeRequest('devices');
    if (!response.success) {
      throw new Error(response.error || 'Failed to get devices');
    }
    return response.data;
  }

  async getDevice(deviceId: string): Promise<Device> {
    const response = await this.makeRequest(`devices/${deviceId}`);
    if (!response.success) {
      throw new Error(response.error || `Failed to get device ${deviceId}`);
    }
    return response.data;
  }

  async getDeviceAttribute(deviceId: string, attribute: string): Promise<any> {
    const response = await this.makeRequest(`devices/${deviceId}/${attribute}`);
    if (!response.success) {
      throw new Error(response.error || `Failed to get device ${deviceId} attribute ${attribute}`);
    }
    return response.data;
  }

  async sendDeviceCommand(deviceId: string, command: string, parameters?: any[]): Promise<any> {
    const endpoint = parameters && parameters.length > 0
      ? `devices/${deviceId}/${command}/${parameters.join('/')}`
      : `devices/${deviceId}/${command}`;

    const response = await this.makeRequest(endpoint, 'POST');
    if (!response.success) {
      throw new Error(response.error || `Failed to send command ${command} to device ${deviceId}`);
    }
    return response.data;
  }

  async getModes(): Promise<HubitatMode[]> {
    const response = await this.makeRequest('modes');
    if (!response.success) {
      throw new Error(response.error || 'Failed to get modes');
    }
    return response.data;
  }

  async setMode(modeId: string): Promise<any> {
    const response = await this.makeRequest(`modes/${modeId}`, 'POST');
    if (!response.success) {
      throw new Error(response.error || `Failed to set mode ${modeId}`);
    }
    return response.data;
  }

  async getHSMStatus(): Promise<HSMStatus> {
    const response = await this.makeRequest('hsm');
    if (!response.success) {
      throw new Error(response.error || 'Failed to get HSM status');
    }
    return response.data;
  }

  async setHSMStatus(status: string): Promise<any> {
    const response = await this.makeRequest(`hsm/${status}`, 'POST');
    if (!response.success) {
      throw new Error(response.error || `Failed to set HSM status to ${status}`);
    }
    return response.data;
  }

  async getLocation(): Promise<Location> {
    const response = await this.makeRequest('location');
    if (!response.success) {
      throw new Error(response.error || 'Failed to get location');
    }
    return response.data;
  }
}