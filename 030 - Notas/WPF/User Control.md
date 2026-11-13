---
estado: semilla
tags:
- stack/backend
- tipo/concepto
created: 2025-12-01
updated: 2026-04-06
---

# **INFORME COMPLETO: UserControls en WPF**

## **1. 📝 QUÉ ES UN USERCONTROL**

Un **UserControl** es un control personalizado que combina:
- ✅ **XAML** para la interfaz visual
- ✅ **C#** para la lógica y propiedades
- ✅ **Reutilizable** en múltiples lugares
- ✅ **Encapsula** funcionalidad específica

---

## **2. 🛠️ CÓMO CREAR UN USERCONTROL**

### **Paso 1: Crear el archivo**
1. Click derecho en carpeta `Views/Controls/`
2. **Add → User Control (WPF)**
3. Nombre: `StandardButtonControl.xaml`

### **Paso 2: XAML básico**
```xml
<!-- StandardButtonControl.xaml -->
<UserControl x:Class="AccessControlApp.Views.Controls.StandardButtonControl"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
             Name="ucStandardButton">
    
    <!-- Contenido visual del control -->
    <Button Content="{Binding ButtonText, ElementName=ucStandardButton}"
            Click="Button_Click"/>
</UserControl>
```

### **Paso 3: Code-behind con Dependency Properties**
```csharp
// StandardButtonControl.xaml.cs
using System.Windows;
using System.Windows.Controls;

namespace AccessControlApp.Views.Controls
{
    public partial class StandardButtonControl : UserControl
    {
        public StandardButtonControl()
        {
            InitializeComponent();
        }

        // Dependency Property para el texto del botón
        public static readonly DependencyProperty ButtonTextProperty =
            DependencyProperty.Register("ButtonText", typeof(string), 
                typeof(StandardButtonControl), new PropertyMetadata("Button"));

        public string ButtonText
        {
            get { return (string)GetValue(ButtonTextProperty); }
            set { SetValue(ButtonTextProperty, value); }
        }

        // Dependency Property para el comando
        public static readonly DependencyProperty ButtonCommandProperty =
            DependencyProperty.Register("ButtonCommand", typeof(ICommand), 
                typeof(StandardButtonControl));

        public ICommand ButtonCommand
        {
            get { return (ICommand)GetValue(ButtonCommandProperty); }
            set { SetValue(ButtonCommandProperty, value); }
        }

        private void Button_Click(object sender, RoutedEventArgs e)
        {
            ButtonCommand?.Execute(CommandParameter);
        }
    }
}
```

---

## **3. 📦 DIFERENTES TIPOS DE REGISTRO**

### **Opción 1: Registro local en XAML (MÁS COMÚN)**
```xml
<!-- En MainWindow.xaml -->
<Window x:Class="AccessControlApp.MainWindow"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        xmlns:controls="clr-namespace:AccessControlApp.Views.Controls">
    
    <Grid>
        <!-- Usar directamente -->
        <controls:StandardButtonControl 
            ButtonText="Guardar"
            ButtonCommand="{Binding SaveCommand}"/>
    </Grid>
</Window>
```

### **Opción 2: Registro global en App.xaml**
```xml
<!-- App.xaml -->
<Application.Resources>
    <ResourceDictionary>
        <!-- Registrar como recurso global -->
        <controls:StandardButtonControl x:Key="SaveButtonControl"/>
        
        <!-- O como DataTemplate -->
        <DataTemplate x:Key="SaveButtonTemplate">
            <controls:StandardButtonControl ButtonText="Guardar"/>
        </DataTemplate>
    </ResourceDictionary>
</Application.Resources>
```

### **Opción 3: Registro para DataTemplates**
```xml
<!-- En App.xaml o DataTemplates.xaml -->
<DataTemplate DataType="{x:Type viewModels:LoginViewModel}">
    <controls:LoginFormControl/>
</DataTemplate>
```

---

## **4. 🔧 PROPIEDADES AVANZADAS**

### **UserControl con múltiples propiedades:**
```csharp
public partial class UserCardControl : UserControl
{
    // Propiedades básicas
    public static readonly DependencyProperty UserNameProperty =
        DependencyProperty.Register("UserName", typeof(string), typeof(UserCardControl));
    
    public string UserName
    {
        get { return (string)GetValue(UserNameProperty); }
        set { SetValue(UserNameProperty, value); }
    }

    // Propiedad con validación
    public static readonly DependencyProperty IsActiveProperty =
        DependencyProperty.Register("IsActive", typeof(bool), typeof(UserCardControl),
            new PropertyMetadata(true, OnIsActiveChanged));

    public bool IsActive
    {
        get { return (bool)GetValue(IsActiveProperty); }
        set { SetValue(IsActiveProperty, value); }
    }

    private static void OnIsActiveChanged(DependencyObject d, DependencyPropertyChangedEventArgs e)
    {
        var control = (UserCardControl)d;
        control.UpdateVisualState();
    }

    // Propiedad de solo lectura
    public string UserInitials
    {
        get
        {
            if (string.IsNullOrEmpty(UserName)) return "??";
            var names = UserName.Split(' ');
            return names.Length >= 2 
                ? $"{names[0][0]}{names[1][0]}"
                : UserName.Substring(0, Math.Min(2, UserName.Length)).ToUpper();
        }
    }
}
```

### **UserControl con eventos personalizados:**
```csharp
public partial class DeleteButtonControl : UserControl
{
    // Evento personalizado
    public static readonly RoutedEvent DeleteClickedEvent =
        EventManager.RegisterRoutedEvent("DeleteClicked", 
            RoutingStrategy.Bubble, typeof(RoutedEventHandler), typeof(DeleteButtonControl));

    public event RoutedEventHandler DeleteClicked
    {
        add { AddHandler(DeleteClickedEvent, value); }
        remove { RemoveHandler(DeleteClickedEvent, value); }
    }

    private void OnDeleteClick(object sender, RoutedEventArgs e)
    {
        RaiseEvent(new RoutedEventArgs(DeleteClickedEvent, this));
    }
}
```

---

## **5. 🎨 ESTILOS Y TEMPLATES PARA USERCONTROLS**

### **Definir estilo en Resources/Styles:**
```xml
<!-- ButtonStyles.xaml -->
<Style x:Key="StandardButtonControlStyle" TargetType="controls:StandardButtonControl">
    <Setter Property="Margin" Value="5"/>
    <Setter Property="ButtonPadding" Value="15,8"/>
    <Setter Property="FontSize" Value="14"/>
</Style>
```

### **UserControl con Template dinámico:**
```xml
<!-- DynamicCardControl.xaml -->
<UserControl x:Class="AccessControlApp.Views.Controls.DynamicCardControl"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">
    
    <UserControl.Template>
        <ControlTemplate TargetType="UserControl">
            <Border Background="{TemplateBinding Background}"
                    BorderBrush="{TemplateBinding BorderBrush}"
                    BorderThickness="{TemplateBinding BorderThickness}"
                    CornerRadius="8"
                    Padding="15">
                <ContentPresenter/>
            </Border>
        </ControlTemplate>
    </UserControl.Template>
    
    <StackPanel>
        <ContentControl Content="{Binding HeaderContent, RelativeSource={RelativeSource AncestorType=UserControl}}"/>
        <ContentControl Content="{Binding BodyContent, RelativeSource={RelativeSource AncestorType=UserControl}}"/>
        <ContentControl Content="{Binding FooterContent, RelativeSource={RelativeSource AncestorType=UserControl}}"/>
    </StackPanel>
</UserControl>
```

---

## **6. 🔄 COMUNICACIÓN ENTRE USERCONTROLS**

### **Opción 1: Usando Dependency Properties**
```xml
<!-- ParentControl.xaml -->
<StackPanel>
    <controls:ChildControl 
        SomeValue="{Binding ViewModelValue}"
        ValueChanged="ChildControl_ValueChanged"/>
</StackPanel>
```

### **Opción 2: Usando eventos**
```xml
<!-- ParentControl.xaml -->
<controls:ChildControl DeleteClicked="ChildControl_DeleteClicked"/>

<!-- En ParentControl code-behind -->
private void ChildControl_DeleteClicked(object sender, RoutedEventArgs e)
{
    var childControl = (ChildControl)sender;
    var itemToDelete = childControl.DataContext;
    // Lógica para eliminar
}
```

### **Opción 3: Usando ViewModel compartido (MVVM)**
```xml
<!-- Ambos controles usan el mismo DataContext -->
<Grid DataContext="{Binding SharedViewModel}">
    <controls:ControlA/>
    <controls:ControlB/>
</Grid>
```

---

## **7. 📱 USERCONTROLS REUTILIZABLES PARA TU SISTEMA**

### **1. AforoIndicatorControl:**
```xml
<!-- AforoIndicatorControl.xaml -->
<UserControl x:Class="AccessControlApp.Views.Controls.AforoIndicatorControl">
    <Border Background="{Binding CurrentCapacity, Converter={StaticResource CapacityToColorConverter}}"
            CornerRadius="10" Padding="15">
        <StackPanel>
            <TextBlock Text="AFORO" FontWeight="Bold" FontSize="12"/>
            <TextBlock Text="{Binding CurrentCapacity, StringFormat='{0}/{1}'}"
                       FontSize="24" FontWeight="Bold"/>
            <ProgressBar Value="{Binding CurrentCapacity}" 
                         Maximum="{Binding MaxCapacity}"
                         Height="8" Margin="0,5,0,0"/>
        </StackPanel>
    </Border>
</UserControl>
```

### **2. AccessRegisterControl:**
```xml
<!-- AccessRegisterControl.xaml -->
<UserControl x:Class="AccessControlApp.Views.Controls.AccessRegisterControl">
    <Border Style="{StaticResource CardContainer}">
        <StackPanel>
            <TextBlock Text="Registro de Acceso" Style="{StaticResource Heading3}"/>
            
            <TextBox x:Name="txtDocument" 
                     Text="{Binding DocumentNumber}"
                     PlaceholderText="Número de documento"
                     Margin="0,10,0,5"/>
            
            <StackPanel Orientation="Horizontal" Margin="0,10">
                <controls:StandardButtonControl 
                    ButtonText="Entrada" ButtonType="Success"
                    ButtonCommand="{Binding RegisterEntryCommand}"
                    CommandParameter="{Binding ElementName=txtDocument, Path=Text}"/>
                
                <controls:StandardButtonControl 
                    ButtonText="Salida" ButtonType="Warning"
                    ButtonCommand="{Binding RegisterExitCommand}"
                    CommandParameter="{Binding ElementName=txtDocument, Path=Text}"
                    Margin="10,0,0,0"/>
            </StackPanel>
        </StackPanel>
    </Border>
</UserControl>
```

---

## **8. 📊 PATRONES DE USO COMUNES**

### **Patrón 1: UserControl básico**
```xml
<!-- Uso simple -->
<controls:UserCardControl 
    UserName="Juan Pérez"
    UserRole="Admin"
    UserEmail="juan@empresa.com"/>
```

### **Patrón 2: UserControl con binding**
```xml
<!-- Binding a ViewModel -->
<controls:UserCardControl 
    UserName="{Binding SelectedUser.FullName}"
    UserRole="{Binding SelectedUser.Role}"
    IsActive="{Binding SelectedUser.IsActive}"/>
```

### **Patrón 3: UserControl en lista**
```xml
<!-- Lista de UserControls -->
<ItemsControl ItemsSource="{Binding Users}">
    <ItemsControl.ItemTemplate>
        <DataTemplate>
            <controls:UserCardControl 
                UserName="{Binding FullName}"
                UserRole="{Binding Role}"
                Margin="0,5"/>
        </DataTemplate>
    </ItemsControl.ItemTemplate>
</ItemsControl>
```

### **Patrón 4: UserControl con acciones**
```xml
<controls:ActionCardControl 
    Title="Eliminar Usuario"
    Description="Esta acción no se puede deshacer"
    PrimaryActionText="Confirmar"
    PrimaryActionCommand="{Binding DeleteUserCommand}"
    SecondaryActionText="Cancelar"
    SecondaryActionCommand="{Binding CancelCommand}"/>
```

---

## **9. 🚀 MEJORES PRÁCTICAS**

### **✅ HACER:**
```csharp
// 1. Usar Dependency Properties para binding
public static readonly DependencyProperty MyProperty = ...

// 2. Nombrar propiedades claramente
public string UserName { get; set; }  // ✅
public string UN { get; set; }        // ❌

// 3. Separar en carpetas lógicas
Views/Controls/
├── Common/          # Controles reutilizables
├── Login/           # Controles específicos de login
└── Management/      # Controles de gestión
```

### **❌ EVITAR:**
```csharp
// 1. Lógica de negocio en UserControls
// ❌ MAL: UserControl que hace queries a BD
// ✅ BIEN: UserControl que solo muestra datos

// 2. Referencias directas a otros controles
// ❌ controlB.Value = controlA.Value;
// ✅ Usar Dependency Properties o ViewModel
```

### **✅ TESTEAR:**
```csharp
[Test]
public void UserCardControl_ShouldDisplayUserName()
{
    // Arrange
    var control = new UserCardControl();
    control.UserName = "Test User";
    
    // Act
    // Simular renderizado
    
    // Assert
    // Verificar que se muestre el nombre
}
```

---

## **10. 📋 CHECKLIST DE IMPLEMENTACIÓN**

### **Al crear un UserControl:**
- [ ] Definir Dependency Properties para datos bindeables
- [ ] Usar nombres consistentes (PascalCase para propiedades)
- [ ] Separar UI (XAML) de lógica (C#)
- [ ] Probar con diferentes valores
- [ ] Documentar propiedades públicas

### **Al usar un UserControl:**
- [ ] Añadir xmlns en XAML padre
- [ ] Usar binding en lugar de valores hardcodeados
- [ ] Probar en diferentes contextos (lista, solo, etc.)
- [ ] Verificar que eventos funcionen correctamente

---

## **11. 🎯 RESUMEN FINAL**

| Aspecto | Recomendación |
|---------|---------------|
| **Ubicación** | `Views/Controls/[Categoria]/` |
| **Propiedades** | Dependency Properties para binding |
| **Eventos** | Routed Events personalizados |
| **Estilos** | Definir en Resources/Styles/ |
| **Comunicación** | Binding MVVM > Eventos > Code-behind |
| **Testing** | Unit tests para lógica, manual para UI |

**¿Necesitas ayuda con algún UserControl específico para tu sistema?**