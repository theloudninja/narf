# Introduction 

This is an Angular app template with MSAL (Azure AD) authentication installed. This app template is reponsive with full layout and pages already in place; along with Angular Material UI components.

# Getting Started

# Installation

WARNING: If this template is going into a OneDrive synced folder-- pause OneDrive, until such a time when you won't be developing with this template. Otherwise, you may cause corrupted tag pointers in the files (use: chkdsk C: /f /r to resolve them)

1. Run the 'npm-install.bat' to build the 'node_modules'
2. Use the 'ng-serve.bat' file to run the web application
3. Open a web browser to: 'http://localhost:4200'

# Further items

For production and Azure AD authentication: 

Create a web app in the Azure portal, define the redirect URLs. Then in the app.module.ts file, enter the web app's "clientId", and redirect URLs into the "MsalModule.forRoot" method call.

Otherwise, the template will use the "Workplace" app parameters; and will work fine for running on the http://localhost:4200/ URL.

# Software dependencies

Angular Material 15
MSAL 2.x
rmdcss 0.0.80
rmdjs 0.0.13

# Build and Test

To build for production and to publish, use:

ng-build.bat (or 'ng build' in the command line)

(the built files will be in the \dist folder)
