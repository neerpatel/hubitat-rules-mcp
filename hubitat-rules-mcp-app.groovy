/**
 * Hubitat Rules Machine MCP Server App
 *
 * Exposes Rules Machine functionality via HTTP endpoints for the MCP server to consume.
 * This app provides secure API access to Rules Machine operations while maintaining
 * Hubitat's security model.
 *
 * Author: Claude AI Assistant
 * Version: 1.0.0
 * License: AGPL-3.0
 */

definition(
    name: "Hubitat Rules Machine MCP Server",
    namespace: "mcp",
    author: "Claude AI Assistant",
    description: "Exposes Rules Machine functionality via HTTP endpoints for Model Context Protocol integration",
    category: "Utility",
    iconUrl: "",
    iconX2Url: "",
    iconX3Url: "",
    importUrl: ""
)

preferences {
    page(name: "mainPage")
}

def mainPage() {
    dynamicPage(name: "mainPage", title: "Hubitat Rules Machine MCP Server", install: true, uninstall: true) {
        section("Configuration") {
            input "enableLogging", "bool", title: "Enable debug logging", defaultValue: false
            input "accessToken", "text", title: "Access Token (leave blank to auto-generate)", required: false
            input "allowedIPs", "text", title: "Allowed IP addresses (comma-separated, leave blank for any)", required: false
            paragraph "This app exposes HTTP endpoints for Rules Machine integration. Ensure your network is secure."
        }

        section("Rules Machine Integration") {
            input "enableRuleControl", "bool", title: "Enable rule execution control", defaultValue: true
            input "enableRuleDiscovery", "bool", title: "Enable rule discovery", defaultValue: true
            input "enableHubVariables", "bool", title: "Enable hub variable management", defaultValue: true
            input "enableDeviceDiscovery", "bool", title: "Enable device discovery", defaultValue: true
        }

        section("Security") {
            input "requireAuth", "bool", title: "Require authentication", defaultValue: true
            input "rateLimitRequests", "number", title: "Rate limit (requests per minute)", defaultValue: 60, range: "1..300"
        }

        if (state.accessToken) {
            section("API Information") {
                paragraph "Access Token: ${state.accessToken}"
                paragraph "Base URL: ${getFullLocalApiServerUrl()}"
                paragraph "Example endpoint: ${getFullLocalApiServerUrl()}/rules/list?access_token=${state.accessToken}"
            }
        }
    }
}

def installed() {
    log.info "Hubitat Rules Machine MCP Server installed"
    initialize()
}

def updated() {
    log.info "Hubitat Rules Machine MCP Server updated"
    unsubscribe()
    initialize()
}

def initialize() {
    if (!state.accessToken || accessToken) {
        createAccessToken()
    }

    // Initialize rate limiting
    if (!state.requestCounts) {
        state.requestCounts = [:]
    }

    // Clean up old rate limit data every hour
    runEvery1Hour(cleanupRateLimitData)

    logDebug "Hubitat Rules Machine MCP Server initialized with token: ${state.accessToken}"
}

def createAccessToken() {
    if (accessToken) {
        state.accessToken = accessToken
    } else if (!state.accessToken) {
        state.accessToken = createAccessTokenForApp()
    }
    logDebug "Access token created: ${state.accessToken}"
}

// =============================================================================
// HTTP ENDPOINT MAPPINGS
// =============================================================================

mappings {
    // Rule management endpoints
    path("/rules/list") { action: [GET: "getRulesList"] }
    path("/rules/:ruleId/status") { action: [GET: "getRuleStatus"] }
    path("/rules/:ruleId/execute") { action: [POST: "executeRule"] }
    path("/rules/:ruleId/stop") { action: [POST: "stopRule"] }
    path("/rules/:ruleId/pause") { action: [POST: "pauseRule"] }
    path("/rules/:ruleId/resume") { action: [POST: "resumeRule"] }

    // Batch rule operations
    path("/rules/batch/execute") { action: [POST: "batchExecuteRules"] }
    path("/rules/batch/stop") { action: [POST: "batchStopRules"] }
    path("/rules/batch/pause") { action: [POST: "batchPauseRules"] }
    path("/rules/batch/resume") { action: [POST: "batchResumeRules"] }

    // Hub variable management
    path("/variables/list") { action: [GET: "getHubVariables"] }
    path("/variables/:name") { action: [GET: "getHubVariable", PUT: "setHubVariable", DELETE: "deleteHubVariable"] }

    // Device discovery
    path("/devices/list") { action: [GET: "getDevicesList"] }
    path("/devices/:deviceId") { action: [GET: "getDeviceDetails"] }
    path("/devices/:deviceId/capabilities") { action: [GET: "getDeviceCapabilities"] }
    path("/devices/:deviceId/attributes") { action: [GET: "getDeviceAttributes"] }
    path("/devices/:deviceId/commands") { action: [GET: "getDeviceCommands"] }

    // System information
    path("/system/info") { action: [GET: "getSystemInfo"] }
    path("/system/health") { action: [GET: "getHealthCheck"] }

    // Rule analysis endpoints
    path("/rules/:ruleId/analyze") { action: [GET: "analyzeRule"] }
    path("/rules/analyze/all") { action: [GET: "analyzeAllRules"] }
}

// =============================================================================
// AUTHENTICATION AND RATE LIMITING
// =============================================================================

def authenticateRequest() {
    if (!settings.requireAuth) return true

    def token = params.access_token ?: request.headers['Authorization']?.replace('Bearer ', '')
    if (!token || token != state.accessToken) {
        return false
    }
    return true
}

def checkRateLimit() {
    if (!settings.rateLimitRequests) return true

    def clientIP = request.headers['X-Forwarded-For'] ?: request.headers['Remote-Addr'] ?: 'unknown'
    def now = new Date().time
    def minute = (now / 60000).toLong()

    if (!state.requestCounts[clientIP]) {
        state.requestCounts[clientIP] = [:]
    }

    def count = state.requestCounts[clientIP][minute] ?: 0
    if (count >= settings.rateLimitRequests) {
        return false
    }

    state.requestCounts[clientIP][minute] = count + 1
    return true
}

def checkIPWhitelist() {
    if (!settings.allowedIPs) return true

    def clientIP = request.headers['X-Forwarded-For'] ?: request.headers['Remote-Addr'] ?: 'unknown'
    def allowedIPs = settings.allowedIPs.split(',').collect { it.trim() }

    return allowedIPs.contains(clientIP) || allowedIPs.contains('*')
}

def validateRequest() {
    if (!checkIPWhitelist()) {
        render status: 403, contentType: "application/json", data: [error: "IP not allowed"]
        return false
    }

    if (!checkRateLimit()) {
        render status: 429, contentType: "application/json", data: [error: "Rate limit exceeded"]
        return false
    }

    if (!authenticateRequest()) {
        render status: 401, contentType: "application/json", data: [error: "Authentication failed"]
        return false
    }

    return true
}

// =============================================================================
// RULE MANAGEMENT ENDPOINTS
// =============================================================================

def getRulesList() {
    if (!validateRequest()) return
    if (!settings.enableRuleDiscovery) {
        render status: 403, contentType: "application/json", data: [error: "Rule discovery disabled"]
        return
    }

    try {
        def rules = []

        // Get all Rule Machine instances
        getChildApps().each { app ->
            if (app.name?.startsWith("Rule Machine") || app.label?.contains("Rule")) {
                rules << [
                    id: app.id.toString(),
                    name: app.label ?: app.name,
                    type: app.name,
                    enabled: !app.disabled,
                    version: app.version ?: "unknown"
                ]
            }
        }

        // Also check for installed Rule Machine apps
        def installedApps = getInstalledApps()
        installedApps.each { app ->
            if (app.name?.contains("Rule") && !rules.find { it.id == app.id.toString() }) {
                rules << [
                    id: app.id.toString(),
                    name: app.label ?: app.name,
                    type: app.name,
                    enabled: !app.disabled,
                    version: app.version ?: "unknown"
                ]
            }
        }

        logDebug "Found ${rules.size()} rules"

        render contentType: "application/json", data: [
            success: true,
            rules: rules,
            count: rules.size(),
            timestamp: new Date().time
        ]
    } catch (Exception e) {
        logError "Error getting rules list: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Failed to get rules list",
            message: e.message
        ]
    }
}

def executeRule() {
    if (!validateRequest()) return
    if (!settings.enableRuleControl) {
        render status: 403, contentType: "application/json", data: [error: "Rule control disabled"]
        return
    }

    try {
        def ruleId = params.ruleId
        def app = getChildApp(ruleId.toLong()) ?: getInstalledApp(ruleId.toLong())

        if (!app) {
            render status: 404, contentType: "application/json", data: [error: "Rule not found"]
            return
        }

        // Try different methods to execute the rule
        def result = false
        if (app.hasCommand('runRule')) {
            app.runRule()
            result = true
        } else if (app.hasCommand('runRuleActs')) {
            app.runRuleActs()
            result = true
        } else if (app.hasCommand('execute')) {
            app.execute()
            result = true
        }

        logDebug "Executed rule ${ruleId}: ${result}"

        render contentType: "application/json", data: [
            success: result,
            ruleId: ruleId,
            action: "execute",
            timestamp: new Date().time
        ]
    } catch (Exception e) {
        logError "Error executing rule ${params.ruleId}: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Failed to execute rule",
            message: e.message
        ]
    }
}

def stopRule() {
    if (!validateRequest()) return
    if (!settings.enableRuleControl) {
        render status: 403, contentType: "application/json", data: [error: "Rule control disabled"]
        return
    }

    try {
        def ruleId = params.ruleId
        def app = getChildApp(ruleId.toLong()) ?: getInstalledApp(ruleId.toLong())

        if (!app) {
            render status: 404, contentType: "application/json", data: [error: "Rule not found"]
            return
        }

        def result = false
        if (app.hasCommand('stopRule')) {
            app.stopRule()
            result = true
        } else if (app.hasCommand('stop')) {
            app.stop()
            result = true
        }

        logDebug "Stopped rule ${ruleId}: ${result}"

        render contentType: "application/json", data: [
            success: result,
            ruleId: ruleId,
            action: "stop",
            timestamp: new Date().time
        ]
    } catch (Exception e) {
        logError "Error stopping rule ${params.ruleId}: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Failed to stop rule",
            message: e.message
        ]
    }
}

def pauseRule() {
    if (!validateRequest()) return
    if (!settings.enableRuleControl) {
        render status: 403, contentType: "application/json", data: [error: "Rule control disabled"]
        return
    }

    try {
        def ruleId = params.ruleId
        def app = getChildApp(ruleId.toLong()) ?: getInstalledApp(ruleId.toLong())

        if (!app) {
            render status: 404, contentType: "application/json", data: [error: "Rule not found"]
            return
        }

        def result = false
        if (app.hasCommand('pauseRule')) {
            app.pauseRule()
            result = true
        } else if (app.hasCommand('pause')) {
            app.pause()
            result = true
        }

        logDebug "Paused rule ${ruleId}: ${result}"

        render contentType: "application/json", data: [
            success: result,
            ruleId: ruleId,
            action: "pause",
            timestamp: new Date().time
        ]
    } catch (Exception e) {
        logError "Error pausing rule ${params.ruleId}: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Failed to pause rule",
            message: e.message
        ]
    }
}

def resumeRule() {
    if (!validateRequest()) return
    if (!settings.enableRuleControl) {
        render status: 403, contentType: "application/json", data: [error: "Rule control disabled"]
        return
    }

    try {
        def ruleId = params.ruleId
        def app = getChildApp(ruleId.toLong()) ?: getInstalledApp(ruleId.toLong())

        if (!app) {
            render status: 404, contentType: "application/json", data: [error: "Rule not found"]
            return
        }

        def result = false
        if (app.hasCommand('resumeRule')) {
            app.resumeRule()
            result = true
        } else if (app.hasCommand('resume')) {
            app.resume()
            result = true
        }

        logDebug "Resumed rule ${ruleId}: ${result}"

        render contentType: "application/json", data: [
            success: result,
            ruleId: ruleId,
            action: "resume",
            timestamp: new Date().time
        ]
    } catch (Exception e) {
        logError "Error resuming rule ${params.ruleId}: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Failed to resume rule",
            message: e.message
        ]
    }
}

def getRuleStatus() {
    if (!validateRequest()) return
    if (!settings.enableRuleDiscovery) {
        render status: 403, contentType: "application/json", data: [error: "Rule discovery disabled"]
        return
    }

    try {
        def ruleId = params.ruleId
        def app = getChildApp(ruleId.toLong()) ?: getInstalledApp(ruleId.toLong())

        if (!app) {
            render status: 404, contentType: "application/json", data: [error: "Rule not found"]
            return
        }

        def status = [
            id: ruleId,
            name: app.label ?: app.name,
            enabled: !app.disabled,
            type: app.name,
            version: app.version ?: "unknown"
        ]

        // Try to get additional status information
        try {
            if (app.hasProperty('rulePaused')) {
                status.paused = app.rulePaused
            }
            if (app.hasProperty('ruleEnabled')) {
                status.ruleEnabled = app.ruleEnabled
            }
        } catch (Exception e) {
            logDebug "Could not get extended status for rule ${ruleId}: ${e.message}"
        }

        render contentType: "application/json", data: [
            success: true,
            status: status,
            timestamp: new Date().time
        ]
    } catch (Exception e) {
        logError "Error getting rule status ${params.ruleId}: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Failed to get rule status",
            message: e.message
        ]
    }
}

// =============================================================================
// BATCH OPERATIONS
// =============================================================================

def batchExecuteRules() {
    if (!validateRequest()) return
    if (!settings.enableRuleControl) {
        render status: 403, contentType: "application/json", data: [error: "Rule control disabled"]
        return
    }

    try {
        def requestData = request.JSON
        def ruleIds = requestData.ruleIds

        if (!ruleIds || !ruleIds instanceof List) {
            render status: 400, contentType: "application/json", data: [error: "Invalid ruleIds parameter"]
            return
        }

        def results = [:]

        ruleIds.each { ruleId ->
            try {
                def app = getChildApp(ruleId.toLong()) ?: getInstalledApp(ruleId.toLong())
                if (app) {
                    def success = false
                    if (app.hasCommand('runRule')) {
                        app.runRule()
                        success = true
                    } else if (app.hasCommand('runRuleActs')) {
                        app.runRuleActs()
                        success = true
                    } else if (app.hasCommand('execute')) {
                        app.execute()
                        success = true
                    }
                    results[ruleId] = [success: success, error: null]
                } else {
                    results[ruleId] = [success: false, error: "Rule not found"]
                }
            } catch (Exception e) {
                results[ruleId] = [success: false, error: e.message]
            }
        }

        render contentType: "application/json", data: [
            success: true,
            action: "batch_execute",
            results: results,
            timestamp: new Date().time
        ]
    } catch (Exception e) {
        logError "Error in batch execute: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Failed to execute batch operation",
            message: e.message
        ]
    }
}

// =============================================================================
// HUB VARIABLE MANAGEMENT
// =============================================================================

def getHubVariables() {
    if (!validateRequest()) return
    if (!settings.enableHubVariables) {
        render status: 403, contentType: "application/json", data: [error: "Hub variable access disabled"]
        return
    }

    try {
        def variables = []

        // Get all hub variables
        getAllGlobalVars()?.each { name, value ->
            variables << [
                name: name,
                value: value,
                type: getGlobalVarType(name) ?: "string"
            ]
        }

        render contentType: "application/json", data: [
            success: true,
            variables: variables,
            count: variables.size(),
            timestamp: new Date().time
        ]
    } catch (Exception e) {
        logError "Error getting hub variables: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Failed to get hub variables",
            message: e.message
        ]
    }
}

def getHubVariable() {
    if (!validateRequest()) return
    if (!settings.enableHubVariables) {
        render status: 403, contentType: "application/json", data: [error: "Hub variable access disabled"]
        return
    }

    try {
        def variableName = params.name
        def value = getGlobalVar(variableName)

        if (value == null && !getAllGlobalVars().containsKey(variableName)) {
            render status: 404, contentType: "application/json", data: [error: "Variable not found"]
            return
        }

        render contentType: "application/json", data: [
            success: true,
            variable: [
                name: variableName,
                value: value,
                type: getGlobalVarType(variableName) ?: "string"
            ],
            timestamp: new Date().time
        ]
    } catch (Exception e) {
        logError "Error getting hub variable ${params.name}: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Failed to get hub variable",
            message: e.message
        ]
    }
}

def setHubVariable() {
    if (!validateRequest()) return
    if (!settings.enableHubVariables) {
        render status: 403, contentType: "application/json", data: [error: "Hub variable access disabled"]
        return
    }

    try {
        def variableName = params.name
        def requestData = request.JSON
        def value = requestData.value

        if (value == null) {
            render status: 400, contentType: "application/json", data: [error: "Value parameter required"]
            return
        }

        setGlobalVar(variableName, value)

        render contentType: "application/json", data: [
            success: true,
            variable: [
                name: variableName,
                value: value,
                type: getGlobalVarType(variableName) ?: "string"
            ],
            action: "set",
            timestamp: new Date().time
        ]
    } catch (Exception e) {
        logError "Error setting hub variable ${params.name}: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Failed to set hub variable",
            message: e.message
        ]
    }
}

// =============================================================================
// DEVICE DISCOVERY
// =============================================================================

def getDevicesList() {
    if (!validateRequest()) return
    if (!settings.enableDeviceDiscovery) {
        render status: 403, contentType: "application/json", data: [error: "Device discovery disabled"]
        return
    }

    try {
        def devices = []

        getAllDevices()?.each { device ->
            devices << [
                id: device.id.toString(),
                name: device.name,
                displayName: device.displayName,
                label: device.label,
                type: device.typeName,
                manufacturer: device.manufacturerName ?: "Unknown",
                model: device.modelName ?: "Unknown",
                capabilities: device.capabilities?.collect { it.name } ?: [],
                attributes: device.supportedAttributes?.collect { it.name } ?: [],
                commands: device.supportedCommands?.collect { it.name } ?: []
            ]
        }

        render contentType: "application/json", data: [
            success: true,
            devices: devices,
            count: devices.size(),
            timestamp: new Date().time
        ]
    } catch (Exception e) {
        logError "Error getting devices list: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Failed to get devices list",
            message: e.message
        ]
    }
}

def getDeviceDetails() {
    if (!validateRequest()) return
    if (!settings.enableDeviceDiscovery) {
        render status: 403, contentType: "application/json", data: [error: "Device discovery disabled"]
        return
    }

    try {
        def deviceId = params.deviceId
        def device = getAllDevices().find { it.id.toString() == deviceId }

        if (!device) {
            render status: 404, contentType: "application/json", data: [error: "Device not found"]
            return
        }

        def deviceDetails = [
            id: device.id.toString(),
            name: device.name,
            displayName: device.displayName,
            label: device.label,
            type: device.typeName,
            manufacturer: device.manufacturerName ?: "Unknown",
            model: device.modelName ?: "Unknown",
            room: device.roomName,
            capabilities: device.capabilities?.collect { [
                name: it.name,
                version: it.version ?: 1
            ] } ?: [],
            attributes: device.supportedAttributes?.collect { [
                name: it.name,
                dataType: it.dataType,
                values: it.values
            ] } ?: [],
            commands: device.supportedCommands?.collect { [
                name: it.name,
                parameters: it.parameters
            ] } ?: [],
            currentStates: [:]
        ]

        // Get current attribute values
        device.supportedAttributes?.each { attr ->
            try {
                def currentValue = device.currentValue(attr.name)
                deviceDetails.currentStates[attr.name] = currentValue
            } catch (Exception e) {
                logDebug "Could not get current value for ${attr.name}: ${e.message}"
            }
        }

        render contentType: "application/json", data: [
            success: true,
            device: deviceDetails,
            timestamp: new Date().time
        ]
    } catch (Exception e) {
        logError "Error getting device details ${params.deviceId}: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Failed to get device details",
            message: e.message
        ]
    }
}

// =============================================================================
// SYSTEM INFORMATION
// =============================================================================

def getSystemInfo() {
    if (!validateRequest()) return

    try {
        def systemInfo = [
            hubInfo: [
                name: location.name,
                id: location.id,
                firmwareVersion: location.hub.firmwareVersionString,
                zigbeeId: location.hub.zigbeeId,
                zigbeeEui: location.hub.zigbeeEui,
                hardwareID: location.hub.hardwareID,
                type: location.hub.type,
                name: location.hub.name,
                data: location.hub.data
            ],
            appInfo: [
                name: app.name,
                label: app.label,
                version: "1.0.0",
                id: app.id,
                namespace: app.namespace
            ],
            capabilities: [
                ruleControl: settings.enableRuleControl ?: false,
                ruleDiscovery: settings.enableRuleDiscovery ?: false,
                hubVariables: settings.enableHubVariables ?: false,
                deviceDiscovery: settings.enableDeviceDiscovery ?: false
            ],
            timestamp: new Date().time
        ]

        render contentType: "application/json", data: [
            success: true,
            system: systemInfo
        ]
    } catch (Exception e) {
        logError "Error getting system info: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Failed to get system info",
            message: e.message
        ]
    }
}

def getHealthCheck() {
    if (!validateRequest()) return

    try {
        def health = [
            status: "healthy",
            timestamp: new Date().time,
            uptime: now() - (state.installedTime ?: now()),
            capabilities: [
                ruleControl: settings.enableRuleControl ?: false,
                ruleDiscovery: settings.enableRuleDiscovery ?: false,
                hubVariables: settings.enableHubVariables ?: false,
                deviceDiscovery: settings.enableDeviceDiscovery ?: false
            ],
            stats: [
                rulesCount: getChildApps()?.size() ?: 0,
                devicesCount: getAllDevices()?.size() ?: 0,
                variablesCount: getAllGlobalVars()?.size() ?: 0
            ]
        ]

        render contentType: "application/json", data: [
            success: true,
            health: health
        ]
    } catch (Exception e) {
        logError "Error in health check: ${e.message}"
        render status: 500, contentType: "application/json", data: [
            error: "Health check failed",
            message: e.message
        ]
    }
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

def cleanupRateLimitData() {
    def now = new Date().time
    def currentMinute = (now / 60000).toLong()
    def cutoffMinute = currentMinute - 5 // Keep last 5 minutes

    state.requestCounts?.each { clientIP, minutes ->
        minutes.removeAll { minute, count -> minute < cutoffMinute }
    }

    // Remove empty client entries
    state.requestCounts?.removeAll { clientIP, minutes -> minutes.isEmpty() }
}

def logDebug(message) {
    if (settings.enableLogging) {
        log.debug message
    }
}

def logError(message) {
    log.error message
}

def getFullLocalApiServerUrl() {
    return getFullApiServerUrl() + "/apps/api/${app.id}"
}

// =============================================================================
// ERROR HANDLERS
// =============================================================================

def handleError(Exception e, String operation) {
    logError "Error in ${operation}: ${e.message}"
    render status: 500, contentType: "application/json", data: [
        error: "Internal server error",
        operation: operation,
        timestamp: new Date().time
    ]
}