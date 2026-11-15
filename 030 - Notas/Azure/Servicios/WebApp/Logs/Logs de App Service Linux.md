---
status: seed
tags:
  - stack/infra
  - type/concept
created: 2026-02-06
updated: 2026-04-06
---

```bash
2026-02-07T01:27:59.2933765Z _____

2026-02-07T01:27:59.3135593Z / _ \ __________ _________ ____

2026-02-07T01:27:59.3135891Z / /_\ \\___ / | \_ __ \_/ __ \

2026-02-07T01:27:59.3135972Z / | \/ /| | /| | \/\ ___/

2026-02-07T01:27:59.3136013Z \____|__ /_____ \____/ |__| \___ >

2026-02-07T01:27:59.313609Z \/ \/ \/

2026-02-07T01:27:59.3136128Z A P P S E R V I C E O N L I N U X

2026-02-07T01:27:59.3136163Z

2026-02-07T01:27:59.3136208Z Documentation : http://aka.ms/webapp-linux

2026-02-07T01:27:59.3136251Z Dotnet quickstart : https://aka.ms/dotnet-qs

2026-02-07T01:27:59.3136309Z ASP .NETCore Version: 10.0.0

2026-02-07T01:27:59.3136351Z Instance Name : lw0sdlwk0006J1

2026-02-07T01:27:59.3136424Z Instance Id : caed94b29cc0b9b6367f68b374b30f8fff736f34682b8469c185699a593960d6

2026-02-07T01:27:59.3136461Z

2026-02-07T01:27:59.3136499Z Note: Any data outside '/home' is not persisted

2026-02-07T01:28:09.2768904Z * Starting OpenBSD Secure Shell server sshd

2026-02-07T01:28:09.3428371Z ...done.

2026-02-07T01:28:09.3929037Z WEBSITES_INCLUDE_CLOUD_CERTS is not set to true.

2026-02-07T01:28:09.4936804Z Updating certificates in /etc/ssl/certs...

2026-02-07T01:28:41.4754191Z rehash: warning: skipping duplicate certificate in SSLcom-TLS-Root-2022-ECC.pem

2026-02-07T01:28:41.4754883Z rehash: warning: skipping duplicate certificate in SSLcom-TLS-Root-2022-RSA.pem

2026-02-07T01:28:42.1273466Z rehash: warning: skipping ca-certificates.crt,it does not contain exactly one certificate or CRL

2026-02-07T01:28:42.1880814Z 4 added, 0 removed; done.

2026-02-07T01:28:42.206665Z Running hooks in /etc/ca-certificates/update.d...

2026-02-07T01:28:42.2077939Z done.

2026-02-07T01:28:42.2472699Z CA certificates copied and updated successfully.

2026-02-07T01:28:42.8331304Z * Starting periodic command scheduler cron

2026-02-07T01:28:42.8914717Z ...done.

2026-02-07T01:28:42.9117905Z Running oryx create-script -appPath /home/site/wwwroot -output /opt/startup/startup.sh -defaultAppFilePath /defaulthome/hostingstart/hostingstart.dll -bindPort 8080 -bindPort2 '' -userStartupCommand ''

2026-02-07T01:28:43.2436859Z Could not find build manifest file at '/home/site/wwwroot/oryx-manifest.toml'

2026-02-07T01:28:43.2442049Z Could not find operation ID in manifest. Generating an operation id...

2026-02-07T01:28:43.2442173Z Build Operation ID: 722353fc-1756-4584-884b-932aee53b8ea

2026-02-07T01:28:44.6100982Z

2026-02-07T01:28:44.6273991Z Agent extension disabled

2026-02-07T01:28:44.6274116Z Before if loop >> DotNet Runtime

2026-02-07T01:28:44.7589502Z DotNet Runtime 10.0Writing output script to '/opt/startup/startup.sh'

2026-02-07T01:28:44.9121331Z Trying to find the startup DLL name...

2026-02-07T01:28:44.9207589Z Found the startup D name: AzureTestWebApp.dll

2026-02-07T01:28:44.920788Z Running the command: dotnet "AzureTestWebApp.dll"

2026-02-07T01:28:55.2739118Z info: Microsoft.Hosting.Lifetime[14]

2026-02-07T01:28:55.2739698Z Now listening on: http://[::]:8080

2026-02-07T01:28:55.5224042Z info: Microsoft.Hosting.Lifetime[0]

2026-02-07T01:28:55.5224532Z Application started. Press Ctrl+C to shut down.

2026-02-07T01:28:55.5542263Z info: Microsoft.Hosting.Lifetime[0]

2026-02-07T01:28:55.5542821Z Hosting environment: Production

2026-02-07T01:28:55.5543953Z info: Microsoft.Hosting.Lifetime[0]

2026-02-07T01:28:55.5544039Z Content root path: /home/site/wwwroot

2026-02-07T01:28:58.5785421Z warn: Microsoft.AspNetCore.HttpsPolicy.HttpsRedirectionMiddleware[3]

2026-02-07T01:28:58.5785997Z Failed to determine the https port for redirect.

2026-02-07T01:43:47.9441211Z _____

2026-02-07T01:43:47.9447601Z / _ \ __________ _________ ____

2026-02-07T01:43:47.9447756Z / /_\ \\___ / | \_ __ \_/ __ \

2026-02-07T01:43:47.9447792Z / | \/ /| | /| | \/\ ___/

2026-02-07T01:43:47.9447828Z \____|__ /_____ \____/ |__| \___ >

2026-02-07T01:43:47.9447883Z \/ \/ \/

2026-02-07T01:43:47.9447962Z A P P S E R V I C E O N L I N U X

2026-02-07T01:43:47.9447994Z

2026-02-07T01:43:47.9448117Z Documentation : http://aka.ms/webapp-linux

2026-02-07T01:43:47.944816Z Dotnet quickstart : https://aka.ms/dotnet-qs

2026-02-07T01:43:47.9448197Z ASP .NETCore Version: 10.0.0

2026-02-07T01:43:47.9448232Z Instance Name : lw0sdlwk0006J1

2026-02-07T01:43:47.9448275Z Instance Id : caed94b29cc0b9b6367f68b374b30f8fff736f34682b8469c185699a593960d6

2026-02-07T01:43:47.9448308Z

2026-02-07T01:43:47.9448344Z Note: Any data outside '/home' is not persisted

2026-02-07T01:43:52.2634187Z * Starting OpenBSD Secure Shell server sshd

2026-02-07T01:43:52.322534Z ...done.

2026-02-07T01:43:52.344115Z WEBSITES_INCLUDE_CLOUD_CERTS is not set to true.

2026-02-07T01:43:52.4173745Z Updating certificates in /etc/ssl/certs...

2026-02-07T01:44:24.7557013Z rehash: warning: skipping duplicate certificate in SSLcom-TLS-Root-2022-ECC.pem

2026-02-07T01:44:24.7661709Z rehash: warning: skipping duplicate certificate in SSLcom-TLS-Root-2022-RSA.pem

2026-02-07T01:44:25.268418Z rehash: warning: skipping ca-certificates.crt,it does not contain exactly one certificate or CRL

2026-02-07T01:44:25.3275576Z 4 added, 0 removed; done.

2026-02-07T01:44:25.327622Z Running hooks in /etc/ca-certificates/update.d...

2026-02-07T01:44:25.3478856Z done.

2026-02-07T01:44:25.3886057Z CA certificates copied and updated successfully.

2026-02-07T01:44:25.6232002Z * Starting periodic command scheduler cron

2026-02-07T01:44:25.6822335Z ...done.

2026-02-07T01:44:25.712301Z Running oryx create-script -appPath /home/site/wwwroot -output /opt/startup/startup.sh -defaultAppFilePath /defaulthome/hostingstart/hostingstart.dll -bindPort 8080 -bindPort2 '' -userStartupCommand ''

2026-02-07T01:44:26.0917143Z Could not find build manifest file at '/home/site/wwwroot/oryx-manifest.toml'

2026-02-07T01:44:26.0934501Z Could not find operation ID in manifest. Generating an operation id...

2026-02-07T01:44:26.0934995Z Build Operation ID: 8ecd2bc0-2ff4-4f47-9956-dfd98dfacba7

2026-02-07T01:44:27.4871106Z

2026-02-07T01:44:27.5058251Z Agent extension disabled

2026-02-07T01:44:27.5058728Z Before if loop >> DotNet Runtime

2026-02-07T01:44:27.6478629Z DotNet Runtime 10.0Writing output script to '/opt/startup/startup.sh'

2026-02-07T01:44:27.8565545Z Trying to find the startup DLL name...

2026-02-07T01:44:27.8584248Z Found the startup D name: AzureTestWebApp.dll

2026-02-07T01:44:27.8602255Z Running the command: dotnet "AzureTestWebApp.dll"

2026-02-07T01:44:37.6501453Z info: Microsoft.Hosting.Lifetime[14]

2026-02-07T01:44:37.6502118Z Now listening on: http://[::]:8080

2026-02-07T01:44:38.3610563Z info: Microsoft.Hosting.Lifetime[0]

2026-02-07T01:44:38.3611311Z Application started. Press Ctrl+C to shut down.

2026-02-07T01:44:38.3723715Z info: Microsoft.Hosting.Lifetime[0]

2026-02-07T01:44:38.372441Z Hosting environment: Production

2026-02-07T01:44:38.373257Z info: Microsoft.Hosting.Lifetime[0]

2026-02-07T01:44:38.373277Z Content root path: /home/site/wwwroot

2026-02-07T01:44:38.9235746Z warn: Microsoft.AspNetCore.HttpsPolicy.HttpsRedirectionMiddleware[3]

2026-02-07T01:44:38.9245163Z Failed to determine the https port for redirect.

2026-02-07T01:46:42.238854Z _____

2026-02-07T01:46:42.2390504Z / _ \ __________ _________ ____

2026-02-07T01:46:42.2390565Z / /_\ \\___ / | \_ __ \_/ __ \

2026-02-07T01:46:42.2390599Z / | \/ /| | /| | \/\ ___/

2026-02-07T01:46:42.2390633Z \____|__ /_____ \____/ |__| \___ >

2026-02-07T01:46:42.2390675Z \/ \/ \/

2026-02-07T01:46:42.2390708Z A P P S E R V I C E O N L I N U X

2026-02-07T01:46:42.2390739Z

2026-02-07T01:46:42.2390801Z Documentation : http://aka.ms/webapp-linux

2026-02-07T01:46:42.2390839Z Dotnet quickstart : https://aka.ms/dotnet-qs

2026-02-07T01:46:42.2390872Z ASP .NETCore Version: 10.0.0

2026-02-07T01:46:42.2390906Z Instance Name : lw0sdlwk0006J1

2026-02-07T01:46:42.2390945Z Instance Id : caed94b29cc0b9b6367f68b374b30f8fff736f34682b8469c185699a593960d6

2026-02-07T01:46:42.2390978Z

2026-02-07T01:46:42.2391029Z Note: Any data outside '/home' is not persisted

2026-02-07T01:46:52.8335264Z * Starting OpenBSD Secure Shell server sshd

2026-02-07T01:46:52.9310576Z ...done.

2026-02-07T01:46:52.9623323Z WEBSITES_INCLUDE_CLOUD_CERTS is not set to true.

2026-02-07T01:46:53.0712579Z Updating certificates in /etc/ssl/certs...

2026-02-07T01:47:43.9096702Z rehash: warning: skipping duplicate certificate in SSLcom-TLS-Root-2022-ECC.pem

2026-02-07T01:47:43.9097263Z rehash: warning: skipping duplicate certificate in SSLcom-TLS-Root-2022-RSA.pem

2026-02-07T01:47:44.8324894Z rehash: warning: skipping ca-certificates.crt,it does not contain exactly one certificate or CRL

2026-02-07T01:47:44.9630414Z 4 added, 0 removed; done.

2026-02-07T01:47:44.9726195Z Running hooks in /etc/ca-certificates/update.d...

2026-02-07T01:47:45.0041921Z done.

2026-02-07T01:47:45.0131659Z CA certificates copied and updated successfully.

2026-02-07T01:47:45.4450469Z * Starting periodic command scheduler cron

2026-02-07T01:47:45.5046733Z ...done.

2026-02-07T01:47:45.5335204Z Running oryx create-script -appPath /home/site/wwwroot -output /opt/startup/startup.sh -defaultAppFilePath /defaulthome/hostingstart/hostingstart.dll -bindPort 8080 -bindPort2 '' -userStartupCommand ''

2026-02-07T01:47:46.2949189Z Could not find build manifest file at '/home/site/wwwroot/oryx-manifest.toml'

2026-02-07T01:47:46.2950084Z Could not find operation ID in manifest. Generating an operation id...

2026-02-07T01:47:46.2950132Z Build Operation ID: a3a457f6-418a-4c96-832a-602bc4b39d9e

2026-02-07T01:47:48.4083268Z

2026-02-07T01:47:48.4083664Z Agent extension disabled

2026-02-07T01:47:48.4083778Z Before if loop >> DotNet Runtime

2026-02-07T01:47:48.5597041Z DotNet Runtime 10.0Writing output script to '/opt/startup/startup.sh'

2026-02-07T01:47:48.820736Z Trying to find the startup DLL name...

2026-02-07T01:47:48.8207819Z Found the startup D name: AzureTestWebApp.dll

2026-02-07T01:47:48.8207868Z Running the command: dotnet "AzureTestWebApp.dll"

2026-02-07T01:48:12.9535306Z info: Microsoft.Hosting.Lifetime[14]

2026-02-07T01:48:12.9535923Z Now listening on: http://[::]:8080

2026-02-07T01:48:13.7502484Z info: Microsoft.Hosting.Lifetime[0]

2026-02-07T01:48:13.7503322Z Application started. Press Ctrl+C to shut down.

2026-02-07T01:48:13.8791306Z info: Microsoft.Hosting.Lifetime[0]

2026-02-07T01:48:13.8792323Z Hosting environment: Production

2026-02-07T01:48:13.8877845Z info: Microsoft.Hosting.Lifetime[0]

2026-02-07T01:48:13.8878655Z Content root path: /home/site/wwwroot

2026-02-07T01:48:14.4092282Z warn: Microsoft.AspNetCore.HttpsPolicy.HttpsRedirectionMiddleware[3]

2026-02-07T01:48:14.409292Z Failed to determine the https port for redirect.
```

2:16 sin healthcheck