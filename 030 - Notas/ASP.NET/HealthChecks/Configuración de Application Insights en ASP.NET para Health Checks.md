---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2026-02-09
updated: 2026-08-14
---

# Configuración de Application Insights en ASP.NET para Health Checks

> ❌ **La app NO debería enviar mensajes a Slack**  
> ✅ **La infraestructura detecta el fallo y notifica**

Tu app **solo expone señales** (Health Checks, logs, métricas).  
**Azure / infra** decide **cuándo alertar y a quién**.

---

## 🧩 El stack típico (Azure)

```
ASP.NET
 ├─ Health Checks (/health/ready)
 ├─ Logs
 └─ Metrics
        ↓
Application Insights
        ↓
Azure Monitor
        ↓
Alert Rule
        ↓
Action Group
        ↓
Slack / Email / Teams / SMS
```

---

# 1️⃣ Paso 1 — Expón bien los Health Checks (base)

Ya lo tienes, pero el mínimo correcto es:

```csharp
app.MapHealthChecks("/health/ready");
```

👉 Este endpoint **es la verdad absoluta** de si tu app puede recibir tráfico.

---

# 2️⃣ Paso 2 — Conecta Application Insights

### Paquete

```bash
dotnet add package Microsoft.ApplicationInsights.AspNetCore
```

### `Program.cs`

```csharp
builder.Services.AddApplicationInsightsTelemetry();
```

En Azure App Service:

- Application Insights → **Enable**
    
- O agrega `APPLICATIONINSIGHTS_CONNECTION_STRING`
    

---

# 3️⃣ Paso 3 — Azure Monitor (donde ocurre la magia)

### Qué Azure Monitor puede vigilar:

- ❌ Health Check falla
    
- ❌ App Service reinicia
    
- ❌ HTTP 5xx
    
- ❌ Dependencia lenta
    
- ❌ Excepciones
    
- ❌ CPU / memoria
    
- ❌ Requests caen a cero
    

👉 Tú eliges **qué significa “se cayó”**

---

# 4️⃣ Paso 4 — Crea una Alert Rule

### Ejemplo REALISTA: Health Check caído

**Signal type**  
👉 Availability / Metric / Log

#### Opción A (muy común)

- Métrica: **Failed requests**
    
- Condición: `> 0`
    
- Periodo: `5 min`
    

#### Opción B (más precisa)

- Log query (KQL):
    

```kusto
requests
| where url contains "/health/ready"
| where success == false
```

---

# 5️⃣ Paso 5 — Action Group (el notificador)

Aquí defines **qué pasa cuando se dispara la alerta**.

Un Action Group puede:

- 📧 Email
    
- 📱 SMS
    
- 📞 Voice
    
- 🟣 **Webhook**
    
- 🟢 Azure Function
    
- 🟡 Logic App
    

👉 Para Slack, usamos **Webhook o Logic App**.

---

# 6️⃣ Paso 6 — Slack (forma correcta)

## 🔹 Opción A — Webhook directo (simple)

### En Slack:

1. Apps → Incoming Webhooks
    
2. Crear webhook
    
3. Elegir canal
    
4. Copiar URL
    

### En Azure Action Group:

- Tipo: **Webhook**
    
- URL: `https://hooks.slack.com/services/...`
    

⚠️ Limitación: mensaje genérico

---

## 🔹 Opción B — Logic App (PROFESIONAL ⭐)

👉 **La más usada en empresas**

### Flujo:

```
Azure Monitor
   ↓
Action Group
   ↓
Logic App
   ↓
Slack
```

### Ventajas:

- Mensajes bonitos
    
- Emojis según severidad
    
- Enlaces a App Insights
    
- Deduplicación
    
- Reglas complejas
    

---

### Ejemplo mensaje Slack real:

```
🚨 API DOWN 🚨
Service: user-api
Environment: Production
Status: Unhealthy
Dependency: SQL Server
Time: 2026-02-09 14:32 UTC
🔗 View in Azure
```

---

# 7️⃣ Severidad (IMPORTANTÍSIMO)

Define niveles:

|Severity|Qué pasa|
|---|---|
|Sev 0|SMS + llamada|
|Sev 1|Slack + email|
|Sev 2|Solo Slack|
|Sev 3|Log|

👉 No todo merece despertarte a las 3am 😅

---

# 8️⃣ Anti-patrones (NO hacer)

❌ Enviar Slack desde el código  
❌ `try/catch` que notifica  
❌ Health Check con lógica pesada  
❌ Alertas por cada request  
❌ Sin cooldown (spam)

---

# 9️⃣ ¿Y si NO uso Azure?

El patrón es **idéntico**:

|Plataforma|Equivalente|
|---|---|
|AWS|CloudWatch + SNS|
|GCP|Cloud Monitoring|
|Kubernetes|Prometheus + Alertmanager|
|On-prem|Prometheus|

---

# 🔥 Nivel avanzado (cuando ya sabes)

- Alertas basadas en **SLI / SLO**
    
- Burn rate
    
- Error budget
    
- Correlación con deploys
    
- Alertas inteligentes (AI)
    

---

# 🧠 Regla de oro final

> **La app informa su estado.  
> La plataforma decide cuándo gritar.**
