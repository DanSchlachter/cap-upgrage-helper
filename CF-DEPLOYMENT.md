# Cloud Foundry Deployment Guide

## Prerequisites

1. **Cloud Foundry CLI installed**
   ```bash
   # Check if installed
   cf --version
   
   # Install if needed:
   # macOS: brew install cloudfoundry/tap/cf-cli
   # Windows: Download from https://github.com/cloudfoundry/cli/releases
   ```

2. **CF Account & Credentials**
   - API endpoint
   - Username/Password or SSO
   - Org and Space names

---

## Quick Deployment Steps

### 1. Login to Cloud Foundry
```bash
# Login with username/password
cf login -a <api-endpoint>

# Or with SSO
cf login -a <api-endpoint> --sso
```

**Common SAP BTP API endpoints:**
- EU10: `https://api.cf.eu10.hana.ondemand.com`
- EU20: `https://api.cf.eu20.hana.ondemand.com`
- US10: `https://api.cf.us10.hana.ondemand.com`
- AP21: `https://api.cf.ap21.hana.ondemand.com`

### 2. Target Your Org and Space
```bash
# List available orgs and spaces
cf orgs
cf spaces

# Target specific org and space
cf target -o <your-org> -s <your-space>
```

### 3. Deploy the Application
```bash
# From the project root directory
cf push

# Or with custom name
cf push my-cap-migration-guide
```

### 4. Get Your Application URL
```bash
# List all apps and their URLs
cf apps

# Get specific app details
cf app cap-migration-guide
```

Your app will be accessible at something like:
`https://cap-migration-guide-happy-giraffe-xy.cfapps.eu10.hana.ondemand.com`

---

## Monitoring & Management

### View Application Logs
```bash
# Stream live logs
cf logs cap-migration-guide

# View recent logs
cf logs cap-migration-guide --recent
```

### Check Application Health
```bash
# View app status
cf app cap-migration-guide

# View app events (crashes, restarts)
cf events cap-migration-guide
```

### Scale the Application
```bash
# Scale memory
cf scale cap-migration-guide -m 512M

# Scale instances
cf scale cap-migration-guide -i 2

# Scale both
cf scale cap-migration-guide -m 512M -i 2
```

### Restart the Application
```bash
# Restart app
cf restart cap-migration-guide

# Restage (rebuild) app
cf restage cap-migration-guide
```

### Stop/Start the Application
```bash
# Stop
cf stop cap-migration-guide

# Start
cf start cap-migration-guide
```

---

## Custom Deployment Options

### Use Custom Route (instead of random)
Edit `manifest.yml`:
```yaml
applications:
  - name: cap-migration-guide
    routes:
      - route: cap-migrations.cfapps.eu10.hana.ondemand.com
    # Remove or comment out: random-route: true
```

### Deploy to Specific Space
```bash
cf push -f manifest.yml -o <your-org> -s <your-space>
```

### Deploy with Different Name
```bash
cf push my-migration-tool -f manifest.yml
```

---

## Troubleshooting

### Deployment Fails
```bash
# Check detailed logs
cf logs cap-migration-guide --recent

# Check app events
cf events cap-migration-guide

# Verify manifest syntax
cf push --var-errs-only
```

### App Won't Start
```bash
# Check if port is correctly read from environment
cf env cap-migration-guide | grep PORT

# SSH into container (if enabled)
cf ssh cap-migration-guide

# View app files
cf ssh cap-migration-guide -c "ls -la"
```

### Memory Issues
```bash
# Increase memory allocation
cf scale cap-migration-guide -m 512M -f

# Check memory usage
cf app cap-migration-guide
```

---

## Clean Up

### Delete Application
```bash
# Delete app (keeps route)
cf delete cap-migration-guide

# Delete app and route
cf delete cap-migration-guide -r

# Force delete without confirmation
cf delete cap-migration-guide -f
```

### Delete Route Only
```bash
# List routes
cf routes

# Delete specific route
cf delete-route cfapps.eu10.hana.ondemand.com --hostname cap-migration-guide-happy-giraffe-xy
```

---

## Files Created for CF Deployment

1. **manifest.yml** - Cloud Foundry deployment configuration
   - App name, memory, instances
   - Health check settings
   - Buildpack configuration

2. **.cfignore** - Excludes unnecessary files from deployment
   - Similar to .gitignore
   - Reduces upload size and deployment time

3. **.npmrc** - NPM configuration for faster builds
   - Disables progress output
   - Reduces logging

4. **server.js** (modified) - Updated for CF compatibility
   - Dynamic PORT from environment
   - Health check endpoint at `/health`
   - Cache headers for static assets

---

## Useful CF Commands Reference

```bash
# Authentication
cf login                          # Interactive login
cf logout                         # Logout
cf auth <username> <password>     # Non-interactive login

# Targeting
cf target                         # Show current target
cf target -o <org> -s <space>     # Switch org/space

# Applications
cf apps                           # List all apps
cf app <app-name>                 # Show app details
cf push                           # Deploy app
cf delete <app-name>              # Delete app
cf restart <app-name>             # Restart app
cf restage <app-name>             # Restage app

# Logs & Debugging
cf logs <app-name>                # Stream logs
cf logs <app-name> --recent       # Recent logs
cf events <app-name>              # Show app events
cf ssh <app-name>                 # SSH into container

# Scaling
cf scale <app-name> -m <memory>   # Scale memory
cf scale <app-name> -i <count>    # Scale instances

# Environment
cf env <app-name>                 # Show environment variables
cf set-env <app> <name> <value>   # Set env variable
cf unset-env <app> <name>         # Remove env variable

# Routes
cf routes                         # List all routes
cf map-route <app> <domain> --hostname <host>    # Add route
cf unmap-route <app> <domain> --hostname <host>  # Remove route

# Services (if needed later)
cf marketplace                    # Show available services
cf services                       # List service instances
cf create-service                 # Create service instance
cf bind-service                   # Bind service to app

# Buildpacks
cf buildpacks                     # List available buildpacks

# Organizations & Spaces
cf orgs                           # List organizations
cf spaces                         # List spaces
cf create-space <name>            # Create new space
```

---

## Application Configuration

The app is configured in `manifest.yml` with these settings:

- **Memory**: 256M (sufficient for this lightweight app)
- **Disk**: 512M
- **Instances**: 1 (can be scaled up)
- **Buildpack**: Node.js buildpack (auto-detected)
- **Health Check**: HTTP endpoint at `/health`
- **Stack**: cflinuxfs4 (latest Linux stack)

---

## Security Notes

⚠️ **Public Access**: By default, this app is publicly accessible (no authentication)

If you need to restrict access, you have options:

1. **Route Service with Authentication**
2. **App Router + XSUAA**
3. **Network Policies**
4. **Custom Authentication in server.js**

Let me know if you need help implementing any security measures!

---

## Next Steps After Deployment

1. ✅ Access your app at the provided URL
2. ✅ Test all features (search, export, checkboxes)
3. ✅ Monitor logs for any errors
4. ✅ Share the URL with your team
5. ✅ Consider adding authentication if needed
6. ✅ Set up monitoring/alerting if desired

---

## Support

For CF-specific issues:
- SAP BTP Cockpit: https://cockpit.btp.cloud.sap
- CF CLI Docs: https://docs.cloudfoundry.org/cf-cli/
- SAP Help: https://help.sap.com/docs/btp

For app-specific issues:
- Check application logs: `cf logs cap-migration-guide --recent`
- Verify health endpoint: `curl https://<your-app-url>/health`
- Check server.js for errors

---

**Ready to deploy!** 🚀

Just run: `cf login` → `cf target` → `cf push`
