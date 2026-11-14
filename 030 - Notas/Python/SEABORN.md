---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2025-09-03
updated: 2026-04-06
---

## 1. Instalación e Imports básicos

```python
# Instalación (si no lo tienes):
# pip install seaborn pandas matplotlib

import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

# Estilo bonito por defecto de Seaborn
sns.set_theme(style="whitegrid")
```

---

## 2. Crear un DataFrame de ejemplo

Vamos a trabajar con el dataset `tips` que ya trae Seaborn:

```python
# Dataset de propinas en un restaurante
df = sns.load_dataset("tips")
df.head()
```

👉 Columnas importantes:

- `total_bill`: cuenta total
    
- `tip`: propina
    
- `sex`: género
    
- `smoker`: si fuma o no
    
- `day`: día de la semana
    
- `time`: almuerzo/cena
    
- `size`: tamaño de la mesa
    

---

## 3. Gráficos Univariados (una variable)

### 3.1 Histograma (distribución de frecuencias)

```python
sns.histplot(data=df, x="total_bill", bins=30, kde=True)
plt.show()
```

- `bins`: número de barras.
    
- `kde=True`: curva suavizada de la distribución.
    

---

### 3.2 Gráfico de densidad

```python
sns.kdeplot(data=df, x="total_bill", shade=True)
plt.show()
```

---

### 3.3 Countplot (frecuencias categóricas)

```python
sns.countplot(data=df, x="day")
plt.show()
```

---

## 4. Gráficos Bivariados (dos variables)

### 4.1 Dispersión

```python
sns.scatterplot(data=df, x="total_bill", y="tip", hue="sex", style="smoker")
plt.show()
```

---

### 4.2 Gráfico de regresión

```python
sns.regplot(data=df, x="total_bill", y="tip")
plt.show()
```

---

### 4.3 Boxplot (distribución y outliers)

```python
sns.boxplot(data=df, x="day", y="total_bill", hue="sex")
plt.show()
```

---

### 4.4 Violinplot (similar al boxplot pero con densidad)

```python
sns.violinplot(data=df, x="day", y="total_bill", hue="sex", split=True)
plt.show()
```

---

### 4.5 Stripplot (puntos distribuidos en categorías)

```python
sns.stripplot(data=df, x="day", y="total_bill", jitter=True)
plt.show()
```

---

## 5. Gráficos Multivariados

### 5.1 Pairplot (matriz de relaciones entre variables)

```python
sns.pairplot(df, hue="sex")
plt.show()
```

---

### 5.2 Heatmap (mapa de calor con correlaciones)

```python
corr = df.corr(numeric_only=True)  # correlación entre columnas numéricas
sns.heatmap(corr, annot=True, cmap="coolwarm")
plt.show()
```

---

### 5.3 FacetGrid (gráficos separados por categorías)

```python
g = sns.FacetGrid(df, col="sex", row="smoker")
g.map_dataframe(sns.scatterplot, x="total_bill", y="tip")
plt.show()
```

---

## 6. Gráficos con Pandas directamente

Pandas también puede graficar (usando Matplotlib):

```python
df["total_bill"].plot(kind="hist", bins=20, title="Histograma con Pandas")
plt.show()
```

Pero en general Seaborn da más control y estética.

---

## 7. Personalización con Matplotlib

Seaborn es rápido, pero puedes tunear el resultado con Matplotlib:

```python
ax = sns.boxplot(data=df, x="day", y="total_bill", palette="Set2")
ax.set_title("Distribución de cuentas por día")
ax.set_xlabel("Día de la semana")
ax.set_ylabel("Cuenta total")
plt.show()
```

---

# 🚀 Resumen

- **Matplotlib** → el motor base, súper flexible.
    
- **Pandas** → gráficos rápidos pero básicos.
    
- **Seaborn** → gráficos estadísticos listos para análisis, simples y bonitos.
    

Con estas herramientas puedes cubrir casi cualquier necesidad de visualización en análisis de datos.

---

¿Quieres que te arme un **notebook en Jupyter con todos estos ejemplos listos para correr** y con explicaciones paso a paso?