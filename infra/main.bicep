targetScope = 'subscription'

@minLength(1)
@maxLength(64)
@description('Name of the environment used to generate a short unique hash for resources.')
param environmentName string

@minLength(1)
@description('Primary location for all resources.')
param location string

@description('SQL administrator login name.')
param sqlAdminLogin string

@secure()
@description('SQL administrator password.')
param sqlAdminPassword string

@description('JWT signing secret for the API.')
@secure()
param jwtSecret string

@description('Google OAuth client id (optional; leave blank to use dev login).')
param googleClientId string = ''

@secure()
@description('Google OAuth client secret (optional).')
param googleClientSecret string = ''

var resourceToken = toLower(uniqueString(subscription().id, environmentName, location))
var tags = { 'azd-env-name': environmentName }

resource rg 'Microsoft.Resources/resourceGroups@2021-04-01' = {
  name: 'rg-${environmentName}'
  location: location
  tags: tags
}

module resources 'resources.bicep' = {
  name: 'resources'
  scope: rg
  params: {
    location: location
    resourceToken: resourceToken
    tags: tags
    sqlAdminLogin: sqlAdminLogin
    sqlAdminPassword: sqlAdminPassword
    jwtSecret: jwtSecret
    googleClientId: googleClientId
    googleClientSecret: googleClientSecret
  }
}

output AZURE_LOCATION string = location
output API_BASE_URL string = resources.outputs.apiBaseUrl
output WEB_BASE_URL string = resources.outputs.webBaseUrl
output APPLICATIONINSIGHTS_CONNECTION_STRING string = resources.outputs.appInsightsConnectionString
