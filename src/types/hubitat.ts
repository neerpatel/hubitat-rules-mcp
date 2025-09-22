export interface Device {
  id: string;
  name: string;
  label: string;
  type: string;
  capabilities: string[];
  attributes: { [key: string]: any };
  commands: string[];
}

export interface DeviceCapability {
  name: string;
  commands: string[];
  attributes: string[];
  description: string;
}

export interface DeviceAttribute {
  name: string;
  values: string | string[];
  type: 'enum' | 'number' | 'string';
  unit?: string;
  description: string;
}

export interface HubitatMode {
  id: string;
  name: string;
  active: boolean;
}

export interface HSMStatus {
  status: 'disarmed' | 'armedHome' | 'armedAway' | 'armedNight';
}

export interface Location {
  temperatureScale: 'F' | 'C';
  timeZone: string;
  zipCode?: string;
  latitude?: number;
  longitude?: number;
}