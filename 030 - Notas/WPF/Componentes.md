---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2025-11-28
updated: 2026-04-06
---

Aquí tienes un **informe completo, bien estructurado, claro y práctico**, sobre el uso de **ComboBox, RadioButton, CheckBox y DataGrid en WPF**, orientado al aprendizaje y también útil como documento académico o técnico.

---

# 📝 **INFORME: Uso de ComboBox, RadioButton, CheckBox y DataGrid en WPF**

## **Introducción**

Windows Presentation Foundation (WPF) ofrece un conjunto robusto de controles para la construcción de interfaces gráficas modernas y flexibles. Entre estos controles, el **ComboBox**, **RadioButton**, **CheckBox** y **DataGrid** destacan por su utilidad en la captura, selección y visualización estructurada de datos.  
Este informe presenta el funcionamiento general de cada uno, sus escenarios de uso, ejemplos en XAML y cómo integrarlos adecuadamente con **MVVM**.

---

# 🔹 **1. ComboBox**

El **ComboBox** es un control que permite seleccionar un elemento de una lista desplegable. Es ideal cuando se requiere ahorrar espacio o limitar la entrada del usuario a opciones definidas.

## ✔ Funcionalidades principales

- Mostrar listas de opciones.
    
- Selección única.
    
- Permitir plantillas personalizadas (DataTemplates).
    
- Vinculación con `ItemsSource`, `SelectedItem`, `SelectedValue`.
    

## ✔ Ejemplo básico en XAML

```xml
<ComboBox>
    <ComboBoxItem>Admin</ComboBoxItem>
    <ComboBoxItem>User</ComboBoxItem>
    <ComboBoxItem>Guest</ComboBoxItem>
</ComboBox>
```

## ✔ Ejemplo con MVVM

```xml
<ComboBox ItemsSource="{Binding Roles}"
          SelectedItem="{Binding SelectedRole}" />
```

### ViewModel

```csharp
public ObservableCollection<string> Roles { get; } = 
    new ObservableCollection<string> { "Admin", "User", "Guest" };

public string SelectedRole { get; set; }
```

---

# 🔹 **2. RadioButton**

El **RadioButton** permite seleccionar una única opción dentro de un grupo mutuamente excluyente.  
Es útil para decisiones binarias o cuando se necesita asegurar que solo una opción sea válida.

## ✔ Características

- Selección única por grupo.
    
- El grupo puede definirse usando `GroupName`.
    
- Ideal para formularios o configuraciones.
    

## ✔ Ejemplo

```xml
<StackPanel>
    <RadioButton Content="Hombre" GroupName="sexo"/>
    <RadioButton Content="Mujer" GroupName="sexo"/>
    <RadioButton Content="Otro" GroupName="sexo"/>
</StackPanel>
```

## ✔ Con MVVM

```xml
<RadioButton Content="Activo" 
             IsChecked="{Binding IsActive}" />
```

ViewModel:

```csharp
public bool IsActive { get; set; }
```

---

# 🔹 **3. CheckBox**

El **CheckBox** permite seleccionar **una o múltiples opciones** de manera independiente.  
Su valor suele representarse con `bool`, pero también soporta `Nullable<bool>` (true, false, indeterminado).

## ✔ Características

- Selección múltiple.
    
- Estado de indeterminación (`IsThreeState="True"`).
    
- Perfecto para filtros, configuraciones, selección masiva.
    

## ✔ Ejemplo simple

```xml
<CheckBox Content="Aceptar términos" />
```

## ✔ Con MVVM

```xml
<CheckBox Content="Recibir notificaciones"
          IsChecked="{Binding ReceiveNotifications}" />
```

ViewModel:

```csharp
public bool ReceiveNotifications { get; set; }
```

---

# 🔹 **4. DataGrid**

El **DataGrid** es un control diseñado para mostrar **datos tabulares**.  
Es especialmente útil para CRUD, listados estructurados o cuando se requiere edición de celdas.

## ✔ Funcionalidades principales

- Mostrar datos en filas/columnas.
    
- Soporta edición, ordenamiento y auto-generación de columnas.
    
- Permite plantillas personalizadas por celda.
    
- Altamente integrable con MVVM.
    

## ✔ Ejemplo básico

```xml
<DataGrid ItemsSource="{Binding Users}" AutoGenerateColumns="True" />
```

## ✔ Definiendo columnas manualmente

```xml
<DataGrid ItemsSource="{Binding Users}" AutoGenerateColumns="False">
    <DataGrid.Columns>
        <DataGridTextColumn Header="Nombre" Binding="{Binding Name}" />
        <DataGridTextColumn Header="Email" Binding="{Binding Email}" />
        <DataGridCheckBoxColumn Header="Activo" Binding="{Binding Active}" />
    </DataGrid.Columns>
</DataGrid>
```

## ✔ Con un ViewModel

ViewModel:

```csharp
public ObservableCollection<User> Users { get; } =
    new ObservableCollection<User>
    {
        new User { Name="Juan", Email="juan@mail.com", Active=true }
    };
```

---

# 🧩 **Integración con MVVM**

Todos estos controles funcionan mejor cuando se usan con **Bindings** hacia un **ViewModel**.

### Ejemplos típicos:

|Control|Propiedad que se enlaza|Usado para|
|---|---|---|
|ComboBox|ItemsSource, SelectedItem|Listas dinámicas|
|RadioButton|IsChecked|Elecciones excluyentes|
|CheckBox|IsChecked|Selección múltiple o flags|
|DataGrid|ItemsSource|Listados tabulares|

---

# 📌 **Buenas prácticas generales**

1. **Usar ViewModels y Bindings**, no manejar la UI desde el code-behind.
    
2. Para listas dinámicas, usar **ObservableCollection**.
    
3. Evitar contenido hardcodeado, preferir `ItemsSource`.
    
4. Definir `SelectedItem` para ComboBox y DataGrid cuando se requiere saber qué item está seleccionado.
    
5. Para DataGrid:
    
    - Desactivar AutoGenerateColumns en aplicaciones grandes.
        
    - Usar DataTemplates para celdas complejas.
        

---

# **Conclusión**

El uso adecuado de **ComboBox**, **RadioButton**, **CheckBox** y **DataGrid** permite construir interfaces ricas y funcionales en WPF. Comprender su funcionamiento, propiedades clave y cómo integrarlos con MVVM garantiza una aplicación más mantenible, escalable y coherente. Cada control tiene propósitos específicos —desde selección simple hasta presentación de datos complejos— lo que permite cubrir una amplia variedad de escenarios de interacción con el usuario.

---

Si quieres, puedo convertir este informe en **PDF**, **añadir ejemplos avanzados**, o generar **ejercicios prácticos** para aprender cada control.