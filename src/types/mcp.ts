// Note: Import from @modelcontextprotocol/sdk/types.js when available
export interface Tool {
  name: string;
  description: string;
  inputSchema: any;
}

export interface Resource {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
}

export interface Prompt {
  name: string;
  description: string;
  arguments?: Array<{
    name: string;
    description: string;
    required?: boolean;
  }>;
}

export interface MCPTool {
  definition: Tool;
  execute(args: any): Promise<any>;
}

export interface MCPResource {
  list(): Resource[];
  getContent(uri: string): Promise<any>;
}

export interface MCPPrompt {
  definition: Prompt;
  execute(args: any): Promise<any>;
}

export interface ToolResponse {
  content: Array<{
    type: 'text';
    text: string;
  }>;
  isError?: boolean;
}