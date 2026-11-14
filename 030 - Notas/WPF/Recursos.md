---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2025-11-30
updated: 2026-04-06
---

**Te explico cómo funcionan los Resources en WPF y el App.xaml - es SUPER importante para aplicaciones profesionales:**

## **1. JERARQUÍA DE RECURSOS EN WPF**

```
Application Resources (App.xaml)
          ↓
Window Resources (MainWindow.xaml)  
          ↓
UserControl Resources (MiControl.xaml)
          ↓
Element Resources (Grid.Resources)
```

---

## **2. APP.XAML - RECURSOS GLOBALES**

### **¿Qué es App.xaml?**
Es el punto de entrada de tu aplicación donde defines recursos **GLOBALES** que estarán disponibles en TODA la app.

```xml
<!-- App.xaml -->
<Application x:Class="TuProjeto.App"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
             StartupUri="MainWindow.xaml">
    
    <Application.Resources>
        <!-- 🔥 RECURSOS GLOBALES - Disponibles en TODA la app -->
        
        <!-- 1. COLORES CORPORATIVOS -->
        <Color x:Key="PrimaryColor">#2563EB</Color>
        <Color x:Key="SecondaryColor">#64748B</Color>
        <Color x:Key="SuccessColor">#10B981</Color>
        <Color x:Key="DangerColor">#EF4444</Color>
        
        <SolidColorBrush x:Key="PrimaryBrush" Color="{StaticResource PrimaryColor}"/>
        <SolidColorBrush x:Key="SecondaryBrush" Color="{StaticResource SecondaryColor}"/>
        
        <!-- 2. FUENTES GLOBALES -->
        <FontFamily x:Key="InterRegular">./Fonts/Inter/Inter-Regular.ttf#Inter</FontFamily>
        <FontFamily x:Key="InterBold">./Fonts/Inter/Inter-Bold.ttf#Inter</FontFamily>
        
        <!-- 3. ESTILOS DE BOTONES -->
        <Style x:Key="PrimaryButton" TargetType="Button">
            <Setter Property="Background" Value="{StaticResource PrimaryBrush}"/>
            <Setter Property="Foreground" Value="White"/>
            <Setter Property="FontFamily" Value="{StaticResource InterBold}"/>
            <Setter Property="FontSize" Value="14"/>
            <Setter Property="Padding" Value="20,10"/>
            <Setter Property="BorderThickness" Value="0"/>
            <Setter Property="Cursor" Value="Hand"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border Background="{TemplateBinding Background}" 
                                CornerRadius="8"
                                Padding="{TemplateBinding Padding}">
                            <ContentPresenter HorizontalAlignment="Center" 
                                              VerticalAlignment="Center"/>
                        </Border>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>
        
        <!-- 4. ESTILOS DE TEXTBOX -->
        <Style x:Key="ModernTextBox" TargetType="TextBox">
            <Setter Property="FontFamily" Value="{StaticResource InterRegular}"/>
            <Setter Property="FontSize" Value="14"/>
            <Setter Property="Padding" Value="12"/>
            <Setter Property="BorderThickness" Value="1"/>
            <Setter Property="BorderBrush" Value="#E2E8F0"/>
            <Setter Property="Background" Value="#F8FAFC"/>
        </Style>
        
        <!-- 5. PLANTILLA PARA TARJETAS -->
        <Style x:Key="CardContainer" TargetType="Border">
            <Setter Property="Background" Value="White"/>
            <Setter Property="BorderBrush" Value="#E2E8F0"/>
            <Setter Property="BorderThickness" Value="1"/>
            <Setter Property="CornerRadius" Value="8"/>
            <Setter Property="Padding" Value="20"/>
            <Setter Property="Effect">
                <Setter.Value>
                    <DropShadowEffect BlurRadius="10" Opacity="0.1" ShadowDepth="2"/>
                </Setter.Value>
            </Setter>
        </Style>
    </Application.Resources>
</Application>
```

---

## **3. USO EN TODA LA APLICACIÓN**

### **En MainWindow.xaml:**
```xml
<Window x:Class="TuProjeto.MainWindow"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">
    
    <Grid Margin="20">
        <StackPanel>
            <!-- Usando recursos GLOBALES sin necesidad de definirlos aquí -->
            <Button Content="Guardar Usuario" 
                    Style="{StaticResource PrimaryButton}"/>
            
            <TextBox Style="{StaticResource ModernTextBox}" 
                     Margin="0,10,0,0"/>
            
            <Border Style="{StaticResource CardContainer}" 
                    Margin="0,20,0,0">
                <TextBlock Text="Información del usuario" 
                           FontFamily="{StaticResource InterBold}"/>
            </Border>
        </StackPanel>
    </Grid>
</Window>
```

### **En UserControls:**
```xml
<UserControl x:Class="TuProjeto.LoginControl"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">
    
    <Border Style="{StaticResource CardContainer}">
        <StackPanel>
            <TextBox Style="{StaticResource ModernTextBox}" 
                     PlaceholderText="Email"/>
            <PasswordBox Style="{StaticResource ModernTextBox}" 
                         Margin="0,10,0,0"/>
            <Button Content="Ingresar" 
                    Style="{StaticResource PrimaryButton}"
                    Margin="0,15,0,0"/>
        </StackPanel>
    </Border>
</UserControl>
```

---

## **4. RECURSOS POR NIVEL - JERARQUÍA**

### **Window-Level Resources:**
```xml
<!-- MainWindow.xaml -->
<Window.Resources>
    <!-- Recursos solo disponibles en ESTA ventana -->
    <Style x:Key="WindowSpecificButton" TargetType="Button">
        <Setter Property="Background" Value="Purple"/>
        <!-- Sobrescribe el estilo global si tiene misma key -->
    </Style>
</Window.Resources>
```

### **UserControl-Level Resources:**
```xml
<!-- MiUserControl.xaml -->
<UserControl.Resources>
    <!-- Solo disponible en ESTE UserControl -->
    <Style x:Key="ControlSpecificStyle" TargetType="TextBlock">
        <Setter Property="FontSize" Value="16"/>
    </Style>
</UserControl.Resources>
```

### **Element-Level Resources:**
```xml
<Grid>
    <Grid.Resources>
        <!-- Solo disponible en ESTE Grid y sus hijos -->
        <Style x:Key="GridSpecificStyle" TargetType="TextBox">
            <Setter Property="Margin" Value="5"/>
        </Style>
    </Grid.Resources>
    
    <TextBox Style="{StaticResource GridSpecificStyle}"/>
</Grid>
```

---

## **5. RESOURCEDICTIONARY - ORGANIZACIÓN AVANZADA**

### **Archivos separados para mejor organización:**
```
Resources/
├── Colors.xaml
├── Fonts.xaml
├── ButtonStyles.xaml
├── TextStyles.xaml
└── CardStyles.xaml
```

### **Colors.xaml:**
```xml
<ResourceDictionary xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
                    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">
    
    <!-- Palette de colores -->
    <Color x:Key="Primary500">#2563EB</Color>
    <Color x:Key="Primary600">#1D4ED8</Color>
    <Color x:Key="Gray100">#F1F5F9</Color>
    <Color x:Key="Gray200">#E2E8F0</Color>
    
    <SolidColorBrush x:Key="Primary500Brush" Color="{StaticResource Primary500}"/>
</ResourceDictionary>
```

### **App.xaml uniendo todo:**
```xml
<Application.Resources>
    <ResourceDictionary>
        <ResourceDictionary.MergedDictionaries>
            <ResourceDictionary Source="Resources/Colors.xaml"/>
            <ResourceDictionary Source="Resources/Fonts.xaml"/>
            <ResourceDictionary Source="Resources/ButtonStyles.xaml"/>
            <ResourceDictionary Source="Resources/TextStyles.xaml"/>
        </ResourceDictionary.MergedDictionaries>
    </ResourceDictionary>
</Application.Resources>
```

---

## **6. VENTAJAS DE ESTE ENFOQUE**

### **✅ Consistencia Visual:**
```xml
<!-- MISMO estilo en toda la app -->
<Button Style="{StaticResource PrimaryButton}"/>  <!-- En login -->
<Button Style="{StaticResource PrimaryButton}"/>  <!-- En gestión usuarios -->
<Button Style="{StaticResource PrimaryButton}"/>  <!-- En reportes -->
```

### **✅ Mantenibilidad:**
```xml
<!-- Cambias en UN lugar → se actualiza en TODA la app -->
<Style x:Key="PrimaryButton">
    <Setter Property="Background" Value="#NEW_COLOR"/>  <!-- 🔥 Solo aquí -->
</Style>
```

### **✅ Escalabilidad:**
- Agregas nuevos estilos fácilmente
- Temas dark/light switching
- Multi-idioma con recursos

### **✅ Performance:**
- Recursos compilados
- Reutilización de instancias
- Cache eficiente

---

## **7. EJEMPLO REAL - SISTEMA CONTROL ACCESO**

### **App.xaml con recursos del sistema:**
```xml
<Application.Resources>
    <!-- Estilos específicos para tu sistema -->
    <Style x:Key="AforoIndicator" TargetType="Border">
        <Setter Property="Background" Value="#10B981"/>
        <Setter Property="CornerRadius" Value="20"/>
        <Setter Property="Padding" Value="15,8"/>
    </Style>
    
    <Style x:Key="EstablishmentCard" TargetType="Border">
        <Setter Property="Background" Value="White"/>
        <Setter Property="BorderBrush" Value="#E2E8F0"/>
        <Setter Property="BorderThickness" Value="1"/>
        <Setter Property="CornerRadius" Value="12"/>
        <Setter Property="Padding" Value="20"/>
    </Style>
    
    <Style x:Key="UserListItem" TargetType="Border">
        <Setter Property="Background" Value="#F8FAFC"/>
        <Setter Property="CornerRadius" Value="8"/>
        <Setter Property="Padding" Value="15"/>
        <Setter Property="Margin" Value="0,5"/>
    </Style>
</Application.Resources>
```

### **Uso consistente:**
```xml
<!-- En ventana de aforo -->
<Border Style="{StaticResource AforoIndicator}">
    <TextBlock Text="Aforo: 45/100" Foreground="White" FontWeight="Bold"/>
</Border>

<!-- En ventana de establecimientos -->
<Border Style="{StaticResource EstablishmentCard}">
    <TextBlock Text="Sucursal Centro" FontWeight="SemiBold"/>
</Border>

<!-- En lista de usuarios -->
<Border Style="{StaticResource UserListItem}">
    <TextBlock Text="Juan Pérez - Admin"/>
</Border>
```

---

## **8. RESUMEN - CUÁNDO USAR CADA NIVEL**

| Nivel | Cuándo Usar | Ejemplo |
|-------|-------------|---------|
| **Application** | Recursos GLOBALES | Colores, fuentes, estilos base |
| **Window** | Estilos específicos de ventana | Layout único de main window |
| **UserControl** | Estilos del componente | Estilos de LoginControl |
| **Element** | Estilos muy específicos | Margins de un Grid particular |

**¿Quieres que te ayude a estructurar los recursos específicos para tu sistema de control de acceso?**