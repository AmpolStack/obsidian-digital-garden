---
estado: seed
tags:
  - stack/infra
  - type/concept
created: 2026-02-05
updated: 2026-04-06
---

Buenísima pregunta — esta es **mentalidad de senior / staff**, no de principiante 👍  
Voy a darte **un temario claro, jerárquico y práctico**, no una lista caótica de servicios.

La idea es que sepas:

1. **qué pertenece a App Service**
    
2. **qué es transversal a Azure**
    
3. **cuándo App Service se queda corto y debes saltar**
    

---

# 🧠 Modelo mental primero (clave)

> **App Service es un runtime administrado**, no una plataforma completa.

Muchos conceptos que has visto:

- health checks
    
- slots
    
- scaling
    
- logs
    
- identity
    

❗ **NO son exclusivos de App Service**  
Son **conceptos de plataforma**, que Azure repite en otros servicios.

---

# 🟦 NIVEL 1 — App Service (dominio específico)

Esto es lo que **DEBES dominar al 100%** antes de saltar.

## 1️⃣ Runtime & hosting

- Linux vs Windows App Service
    
- Kestrel + reverse proxy
    
- Startup command
    
- Cold start vs warm-up
    
- Always On
    
- Límites del plan (CPU, RAM, FS)
    

👉 Si aquí ya sientes fricción → **Container Apps**

---

## 2️⃣ Scaling (CRÍTICO)

- Scale up vs scale out
    
- Auto-scale rules
    
- Instance health
    
- Stateless apps (obligatorio)
    
- Session affinity (anti-pattern)
    

👉 Si necesitas scaling por eventos → **Functions / Container Apps**

---

## 3️⃣ Deployment

- ZIP deploy
    
- GitHub Actions / Azure DevOps
    
- Slots (staging, prod)
    
- Swap, swap with preview
    
- Rollback instantáneo
    
- Warm-up path
    
- Health check gate
    

👉 Si necesitas canary real → **Front Door / Traffic Manager**

---

## 4️⃣ Configuración

- App settings
    
- Slot settings
    
- Connection strings
    
- Feature flags
    
- Key Vault references
    

👉 Si tienes secretos dinámicos → **Key Vault + Managed Identity**

---

## 5️⃣ Networking

- Inbound IPs
    
- Access restrictions
    
- VNet integration
    
- Private Endpoint
    
- NAT Gateway
    

👉 Si necesitas mTLS / zero trust → **Application Gateway**

---

## 6️⃣ Observabilidad

- Application Insights
    
- Live metrics
    
- Logs vs traces vs metrics
    
- Sampling
    
- Alerts
    

👉 Si necesitas SLOs reales → **Azure Monitor avanzado**

---

## 7️⃣ Seguridad

- HTTPS only
    
- Managed Identity
    
- OAuth / Entra ID
    
- RBAC
    
- Certificates
    

👉 Si necesitas WAF → **Front Door / App Gateway**

---

💡 **Cuando dominas esto → ya eres experto en App Service**

---

# 🟩 NIVEL 2 — Conceptos transversales (Azure Platform)

Estos aplican a **TODOS los servicios backend**.

## 8️⃣ Identity & Security

- Entra ID
    
- Managed Identity
    
- RBAC vs IAM
    
- Zero trust
    

Esto se repite en:

- App Service
    
- Functions
    
- AKS
    
- Storage
    
- SQL
    

---

## 9️⃣ Configuration & Secrets

- Key Vault
    
- Feature flags
    
- Config refresh
    
- Rotación de secretos
    

---

## 🔟 Observabilidad avanzada

- Distributed tracing
    
- Correlation IDs
    
- Logs centralizados
    
- Alerts basadas en SLI/SLO
    

---

## 1️⃣1️⃣ Networking serio

- VNets
    
- Private DNS
    
- Service endpoints
    
- Hybrid (VPN / ExpressRoute)
    

---

## 1️⃣2️⃣ Cost & governance

- Pricing models
    
- Reserved instances
    
- Budgets
    
- Tags
    
- Cost alerts
    

---

👉 **Esto no es App Service, es Azure profesional**

---

# 🟧 NIVEL 3 — Cuándo saltar de App Service

Aquí está la respuesta que muchos no saben dar.

---

## ❌ App Service NO sirve cuando:

|Necesidad|Servicio correcto|
|---|---|
|Canary real por %|Front Door|
|Scaling por eventos|Azure Functions|
|Control de runtime|Container Apps|
|Probes configurables|AKS|
|Jobs largos|WebJobs / Functions|
|Sidecars|Containers|
|Multi-region serio|Front Door + App Service|
|Infra declarativa|Terraform / Bicep|

---

## 🐳 Salto natural: Container Apps

- Sigue siendo PaaS
    
- Sin nodos
    
- Scaling por eventos
    
- Más control que App Service
    

---

## ☸️ Salto pesado: AKS

- Kubernetes real
    
- Probes configurables
    
- Canary avanzado
    
- Observabilidad compleja
    
- Mucho overhead
    

---

# 🧭 Ruta recomendada (realista)

```text
App Service
  ↓
Container Apps
  ↓
AKS (solo si es necesario)
```

🚫 **No saltar directo a AKS sin sufrir antes**

---

# 🎯 Qué hace a un backend developer “experto en Azure”

No saber todos los servicios.  
Sino saber:

✅ **cuándo usar cada uno**  
✅ **qué problemas evita**  
✅ **qué complejidad introduce**

---

Si quieres, el próximo paso ideal sería:

- un **checklist de “¿ya dominas App Service?”**
    
- o un **mapa App Service → Container Apps → AKS**
    
- o un **mini-roadmap de 90 días**
    

Tú eliges 🚀