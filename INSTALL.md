# Installation Guide: Hubitat Rules Machine MCP Server

This guide will walk you through setting up the complete Hubitat Rules Machine MCP Server integration, including both the Hubitat Groovy App and the TypeScript MCP Server.

## 📋 Prerequisites

### Required Components
- **Hubitat Elevation Hub** (firmware 2.3.4 or later)
- **Node.js** 18+ installed on your system
- **TypeScript** 5.0+ for development
- **Claude Desktop** or another MCP client
- Network access between your computer and Hubitat hub

### Required Knowledge
- Basic familiarity with Hubitat administration
- Command line usage
- Basic understanding of MCP (Model Context Protocol)

## 🔧 Part 1: Install the Hubitat Groovy App

### Step 1: Access Hubitat Admin Interface

1. Open your web browser and navigate to your Hubitat hub:
   ```
   http://[YOUR_HUB_IP]
   ```
2. Log in with your administrator credentials

### Step 2: Install the Groovy App

1. In the Hubitat admin interface, go to **Apps Code**
2. Click **+ New App**
3. Copy the entire contents of `hubitat-rules-mcp-app.groovy` from this repository
4. Paste the code into the Hubitat code editor
5. Click **Save**

### Step 3: Create App Instance

1. Go to **Apps** in the main menu
2. Click **+ Add User App**
3. Select **Hubitat Rules Machine MCP Server** from the list
4. Configure the app settings:

#### Basic Configuration
- **Enable debug logging**: Check if you want detailed logs (recommended for setup)
- **Access Token**: Leave blank to auto-generate, or provide your own secure token
- **Allowed IP addresses**: Enter your computer's IP address, or leave blank for any IP

#### Feature Enablement
- **Enable rule execution control**: ✅ (allows starting/stopping rules)
- **Enable rule discovery**: ✅ (allows listing and analyzing rules)
- **Enable hub variable management**: ✅ (allows reading/writing hub variables)
- **Enable device discovery**: ✅ (allows device enumeration and analysis)

#### Security Settings
- **Require authentication**: ✅ Recommended (requires access token)
- **Rate limit**: 60 requests per minute (adjust as needed)

5. Click **Done**

### Step 4: Note the API Information

After installation, the app will display:
- **Access Token**: Copy this - you'll need it for the MCP server
- **Base URL**: The endpoint URL for API access
- **App ID**: Extract this from the URL (the number after `/apps/api/`)

Example:
```
Access Token: abc123def456
Base URL: http://192.168.1.100/apps/api/789
App ID: 789
```

## 🖥️ Part 2: Install the MCP Server

### Step 1: Clone and Setup

```bash
# Clone the repository
git clone https://github.com/your-username/hubitat-rules-mcp.git
cd hubitat-rules-mcp

# Install dependencies
npm install

# Build the TypeScript
npm run build
```

### Step 2: Configure Environment

Create a `.env` file in the project root:

```bash
# .env file
HUBITAT_HUB_IP=192.168.1.100
HUBITAT_ACCESS_TOKEN=abc123def456
HUBITAT_APP_ID=789
MCP_SERVER_PORT=3000
DEBUG_LOGGING=true
```

Replace the values with your actual hub IP, access token, and app ID from Step 4 above.

### Step 3: Test the Installation

```bash
# Test the MCP server
npm run dev

# In another terminal, test the API connection
curl "http://192.168.1.100/apps/api/789/system/health?access_token=abc123def456"
```

You should see a JSON response indicating the system is healthy.

## 🔗 Part 3: Configure MCP Client

### Claude Desktop Configuration

Add the MCP server to your Claude Desktop configuration:

#### macOS
Edit `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "hubitat-rules": {
      "command": "node",
      "args": ["/path/to/hubitat-rules-mcp/dist/index.js"],
      "env": {
        "HUBITAT_HUB_IP": "192.168.1.100",
        "HUBITAT_ACCESS_TOKEN": "abc123def456",
        "HUBITAT_APP_ID": "789"
      }
    }
  }
}
```

#### Windows
Edit `%APPDATA%\Claude\claude_desktop_config.json` with the same content.

#### Linux
Edit `~/.config/Claude/claude_desktop_config.json` with the same content.

### Step 4: Restart Claude Desktop

Close and restart Claude Desktop to load the new MCP server configuration.

## ✅ Part 4: Verify Installation

### Test Basic Functionality

Open Claude Desktop and try these commands:

1. **List Rules**:
   ```
   List all my Hubitat rules
   ```

2. **Get System Info**:
   ```
   Show me information about my Hubitat hub
   ```

3. **List Devices**:
   ```
   What devices do I have on my Hubitat hub?
   ```

4. **Execute a Rule** (if you have rules):
   ```
   Run my "Living Room Lights" rule
   ```

### Expected Responses

- You should see lists of your actual rules and devices
- System information should show your hub details
- Rule execution should return success/failure status

## 🔒 Security Considerations

### Network Security
- **Firewall**: Ensure your Hubitat hub is behind a firewall
- **Local Network**: Keep the integration on your local network only
- **VPN**: If accessing remotely, use a VPN

### Access Control
- **Strong Tokens**: Use long, random access tokens
- **IP Restrictions**: Limit access to specific IP addresses
- **Rate Limiting**: Configure appropriate rate limits
- **Monitoring**: Enable logging to monitor access

### Best Practices
- **Regular Updates**: Keep both components updated
- **Backup Configuration**: Backup your app configuration
- **Test Changes**: Test in a development environment first

## 🛠️ Troubleshooting

### Common Issues

#### "App not found" or 404 errors
- Verify the App ID is correct in your configuration
- Check that the Groovy app is installed and enabled
- Ensure the access token matches

#### Connection timeouts
- Verify network connectivity between computer and hub
- Check firewall settings
- Ensure the hub IP address is correct

#### Authentication failures
- Verify the access token is correct
- Check that authentication is enabled in the app
- Ensure the token wasn't regenerated

#### Rate limiting errors
- Reduce request frequency
- Increase rate limit in app configuration
- Check for excessive polling

### Debug Steps

1. **Enable Debug Logging** in the Hubitat app
2. **Check Hubitat Logs**:
   - Go to **Logs** in Hubitat admin
   - Look for entries from "Hubitat Rules Machine MCP Server"

3. **Test Direct API Access**:
   ```bash
   # Test health endpoint
   curl "http://[HUB_IP]/apps/api/[APP_ID]/system/health?access_token=[TOKEN]"

   # Test rule listing
   curl "http://[HUB_IP]/apps/api/[APP_ID]/rules/list?access_token=[TOKEN]"
   ```

4. **Check MCP Server Logs**:
   ```bash
   # Run with debug logging
   DEBUG=* npm run dev
   ```

### Getting Help

- **Hubitat Community**: Post on the Hubitat Community forums
- **GitHub Issues**: Report bugs on the project repository
- **Documentation**: Review the API documentation in this repository

## 🔄 Updates and Maintenance

### Updating the Groovy App
1. Check for updates in the repository
2. Copy new code to Hubitat Apps Code
3. Save and test functionality

### Updating the MCP Server
```bash
git pull origin main
npm install
npm run build
# Restart Claude Desktop
```

### Regular Maintenance
- Monitor logs for errors
- Update access tokens periodically
- Review and adjust rate limits
- Backup configurations before changes

## 📚 Next Steps

Once installed, explore these advanced features:
- **Rule Templates**: Generate automation templates
- **Device Analysis**: Analyze device capabilities
- **Rule Optimization**: Get suggestions for rule improvements
- **Batch Operations**: Execute multiple rules simultaneously
- **Custom Integrations**: Extend the MCP server for your needs

For more information, see the main [README.md](README.md) and explore the TypeScript source code in the `src/` directory.