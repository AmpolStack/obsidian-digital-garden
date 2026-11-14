---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2025-11-30
updated: 2026-04-06
---

**Te muestro cómo crear un botón estándar con Enum para definir el tipo y color automáticamente:**

## **1. ENUM Y CLASE BASE**

```csharp
// AccessControl.Core/Enums/ButtonType.cs
namespace AccessControl.Core.Enums
{
    public enum ButtonType
    {
        Primary,
        Secondary,
        Success,
        Danger,
        Warning,
        Info,
        Light,
        Dark
    }
}
```

## **2. USERCONTROL DEL BOTÓN**

```xml
<!-- StandardButtonControl.xaml -->
<UserControl x:Class="AccessControl.WPF.Views.Controls.Common.StandardButtonControl"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
             xmlns:enums="clr-namespace:AccessControl.Core.Enums;assembly=AccessControl.Core"
             Name="ucStandardButton">
    
    <UserControl.Resources>
        <!-- Converter para ButtonType a Color -->
        <ResourceDictionary>
            <ResourceDictionary.MergedDictionaries>
                <ResourceDictionary Source="../../Resources/Styles/Colors.xaml"/>
            </ResourceDictionary.MergedDictionaries>
        </ResourceDictionary>
    </UserControl.Resources>

    <Button x:Name="btnMain"
            Content="{Binding ButtonText, ElementName=ucStandardButton}"
            Command="{Binding ButtonCommand, ElementName=ucStandardButton}"
            CommandParameter="{Binding CommandParameter, ElementName=ucStandardButton}"
            Style="{StaticResource StandardButtonBase}"
            Background="{Binding ButtonType, ElementName=ucStandardButton, Converter={StaticResource ButtonTypeToBackgroundConverter}}"
            Foreground="{Binding ButtonType, ElementName=ucStandardButton, Converter={StaticResource ButtonTypeToForegroundConverter}}"
            BorderBrush="{Binding ButtonType, ElementName=ucStandardButton, Converter={StaticResource ButtonTypeToBorderConverter}}"
            Padding="{Binding ButtonPadding, ElementName=ucStandardButton}"
            Margin="{Binding ButtonMargin, ElementName=ucStandardButton}"
            FontSize="{Binding FontSize, ElementName=ucStandardButton}"
            FontWeight="{Binding FontWeight, ElementName=ucStandardButton}"
            Cursor="Hand">
        
        <!-- Template con icono opcional -->
        <Button.Template>
            <ControlTemplate TargetType="Button">
                <Border x:Name="border" 
                        Background="{TemplateBinding Background}"
                        BorderBrush="{TemplateBinding BorderBrush}"
                        BorderThickness="{TemplateBinding BorderThickness}"
                        CornerRadius="8"
                        Padding="{TemplateBinding Padding}">
                    
                    <Grid>
                        <Grid.ColumnDefinitions>
                            <ColumnDefinition Width="Auto"/>
                            <ColumnDefinition Width="*"/>
                            <ColumnDefinition Width="Auto"/>
                        </Grid.ColumnDefinitions>
                        
                        <!-- Icono izquierdo -->
                        <ContentControl x:Name="leftIcon" 
                                      Content="{Binding LeftIcon, ElementName=ucStandardButton}"
                                      Grid.Column="0" 
                                      Margin="0,0,8,0"
                                      VerticalAlignment="Center"
                                      Visibility="{Binding LeftIcon, ElementName=ucStandardButton, Converter={StaticResource NullToVisibilityConverter}}"/>
                        
                        <!-- Texto -->
                        <TextBlock x:Name="contentText" 
                                   Text="{TemplateBinding Content}"
                                   Grid.Column="1"
                                   HorizontalAlignment="Center"
                                   VerticalAlignment="Center"
                                   Foreground="{TemplateBinding Foreground}"
                                   FontSize="{TemplateBinding FontSize}"
                                   FontWeight="{TemplateBinding FontWeight}"
                                   TextWrapping="NoWrap"/>
                        
                        <!-- Icono derecho -->
                        <ContentControl x:Name="rightIcon" 
                                      Content="{Binding RightIcon, ElementName=ucStandardButton}"
                                      Grid.Column="2" 
                                      Margin="8,0,0,0"
                                      VerticalAlignment="Center"
                                      Visibility="{Binding RightIcon, ElementName=ucStandardButton, Converter={StaticResource NullToVisibilityConverter}}"/>
                    </Grid>
                </Border>
                
                <ControlTemplate.Triggers>
                    <Trigger Property="IsMouseOver" Value="True">
                        <Setter TargetName="border" Property="Opacity" Value="0.9"/>
                        <Setter TargetName="border" Property="RenderTransform">
                            <Setter.Value>
                                <ScaleTransform ScaleX="1.02" ScaleY="1.02"/>
                            </Setter.Value>
                        </Setter>
                    </Trigger>
                    
                    <Trigger Property="IsPressed" Value="True">
                        <Setter TargetName="border" Property="Opacity" Value="0.8"/>
                    </Trigger>
                    
                    <Trigger Property="IsEnabled" Value="False">
                        <Setter TargetName="border" Property="Opacity" Value="0.5"/>
                    </Trigger>
                </ControlTemplate.Triggers>
            </ControlTemplate>
        </Button.Template>
    </Button>
</UserControl>
```

## **3. CODE BEHIND CON DEPENDENCY PROPERTIES**

```csharp
// StandardButtonControl.xaml.cs
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using AccessControl.Core.Enums;

namespace AccessControl.WPF.Views.Controls.Common
{
    public partial class StandardButtonControl : UserControl
    {
        public StandardButtonControl()
        {
            InitializeComponent();
        }

        #region Dependency Properties

        // Button Type
        public static readonly DependencyProperty ButtonTypeProperty =
            DependencyProperty.Register("ButtonType", typeof(ButtonType), typeof(StandardButtonControl), 
                new PropertyMetadata(ButtonType.Primary));

        public ButtonType ButtonType
        {
            get { return (ButtonType)GetValue(ButtonTypeProperty); }
            set { SetValue(ButtonTypeProperty, value); }
        }

        // Button Text
        public static readonly DependencyProperty ButtonTextProperty =
            DependencyProperty.Register("ButtonText", typeof(string), typeof(StandardButtonControl), 
                new PropertyMetadata("Button"));

        public string ButtonText
        {
            get { return (string)GetValue(ButtonTextProperty); }
            set { SetValue(ButtonTextProperty, value); }
        }

        // Command
        public static readonly DependencyProperty ButtonCommandProperty =
            DependencyProperty.Register("ButtonCommand", typeof(ICommand), typeof(StandardButtonControl));

        public ICommand ButtonCommand
        {
            get { return (ICommand)GetValue(ButtonCommandProperty); }
            set { SetValue(ButtonCommandProperty, value); }
        }

        // Command Parameter
        public static readonly DependencyProperty CommandParameterProperty =
            DependencyProperty.Register("CommandParameter", typeof(object), typeof(StandardButtonControl));

        public object CommandParameter
        {
            get { return GetValue(CommandParameterProperty); }
            set { SetValue(CommandParameterProperty, value); }
        }

        // Icons
        public static readonly DependencyProperty LeftIconProperty =
            DependencyProperty.Register("LeftIcon", typeof(object), typeof(StandardButtonControl));

        public object LeftIcon
        {
            get { return GetValue(LeftIconProperty); }
            set { SetValue(LeftIconProperty, value); }
        }

        public static readonly DependencyProperty RightIconProperty =
            DependencyProperty.Register("RightIcon", typeof(object), typeof(StandardButtonControl));

        public object RightIcon
        {
            get { return GetValue(RightIconProperty); }
            set { SetValue(RightIconProperty, value); }
        }

        // Styling
        public static readonly DependencyProperty ButtonPaddingProperty =
            DependencyProperty.Register("ButtonPadding", typeof(Thickness), typeof(StandardButtonControl),
                new PropertyMetadata(new Thickness(16, 10, 16, 10)));

        public Thickness ButtonPadding
        {
            get { return (Thickness)GetValue(ButtonPaddingProperty); }
            set { SetValue(ButtonPaddingProperty, value); }
        }

        public static readonly DependencyProperty ButtonMarginProperty =
            DependencyProperty.Register("ButtonMargin", typeof(Thickness), typeof(StandardButtonControl),
                new PropertyMetadata(new Thickness(0)));

        public Thickness ButtonMargin
        {
            get { return (Thickness)GetValue(ButtonMarginProperty); }
            set { SetValue(ButtonMarginProperty, value); }
        }

        public static readonly DependencyProperty FontSizeProperty =
            DependencyProperty.Register("FontSize", typeof(double), typeof(StandardButtonControl),
                new PropertyMetadata(14.0));

        public double FontSize
        {
            get { return (double)GetValue(FontSizeProperty); }
            set { SetValue(FontSizeProperty, value); }
        }

        public static readonly DependencyProperty FontWeightProperty =
            DependencyProperty.Register("FontWeight", typeof(FontWeight), typeof(StandardButtonControl),
                new PropertyMetadata(FontWeights.SemiBold));

        public FontWeight FontWeight
        {
            get { return (FontWeight)GetValue(FontWeightProperty); }
            set { SetValue(FontWeightProperty, value); }
        }

        #endregion
    }
}
```

## **4. CONVERTERS PARA LOS COLORES**

```csharp
// ButtonTypeToBackgroundConverter.cs
using System;
using System.Globalization;
using System.Windows.Data;
using System.Windows.Media;
using AccessControl.Core.Enums;

namespace AccessControl.WPF.Resources.Converters
{
    public class ButtonTypeToBackgroundConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
        {
            if (value is ButtonType buttonType)
            {
                return buttonType switch
                {
                    ButtonType.Primary => new SolidColorBrush(Color.FromRgb(37, 99, 235)),    // #2563EB
                    ButtonType.Secondary => new SolidColorBrush(Color.FromRgb(100, 116, 139)), // #64748B
                    ButtonType.Success => new SolidColorBrush(Color.FromRgb(16, 185, 129)),    // #10B981
                    ButtonType.Danger => new SolidColorBrush(Color.FromRgb(239, 68, 68)),      // #EF4444
                    ButtonType.Warning => new SolidColorBrush(Color.FromRgb(245, 158, 11)),    // #F59E0B
                    ButtonType.Info => new SolidColorBrush(Color.FromRgb(59, 130, 246)),       // #3B82F6
                    ButtonType.Light => new SolidColorBrush(Color.FromRgb(248, 250, 252)),     // #F8FAFC
                    ButtonType.Dark => new SolidColorBrush(Color.FromRgb(30, 41, 59)),         // #1E293B
                    _ => new SolidColorBrush(Color.FromRgb(37, 99, 235))
                };
            }
            return new SolidColorBrush(Color.FromRgb(37, 99, 235));
        }

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture)
        {
            throw new NotImplementedException();
        }
    }

    public class ButtonTypeToForegroundConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
        {
            if (value is ButtonType buttonType)
            {
                // Para botones claros, texto oscuro. Para oscuros, texto claro.
                return buttonType switch
                {
                    ButtonType.Light => new SolidColorBrush(Color.FromRgb(30, 41, 59)), // Texto oscuro
                    _ => Brushes.White // Texto blanco para los demás
                };
            }
            return Brushes.White;
        }

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture)
        {
            throw new NotImplementedException();
        }
    }

    public class ButtonTypeToBorderConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
        {
            if (value is ButtonType buttonType)
            {
                return buttonType switch
                {
                    ButtonType.Light => new SolidColorBrush(Color.FromRgb(226, 232, 240)), // #E2E8F0
                    _ => Brushes.Transparent
                };
            }
            return Brushes.Transparent;
        }

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture)
        {
            throw new NotImplementedException();
        }
    }
}
```

## **5. REGISTRAR CONVERTERS EN APP.XAML**

```xml
<!-- En App.xaml o Converters.xaml -->
<ResourceDictionary>
    <converters:ButtonTypeToBackgroundConverter x:Key="ButtonTypeToBackgroundConverter"/>
    <converters:ButtonTypeToForegroundConverter x:Key="ButtonTypeToForegroundConverter"/>
    <converters:ButtonTypeToBorderConverter x:Key="ButtonTypeToBorderConverter"/>
</ResourceDictionary>
```

## **6. USO EN XAML**

```xml
<!-- Ejemplos de uso -->
<StackPanel Margin="20" Width="200">
    <!-- Botón primario -->
    <controls:StandardButtonControl 
        ButtonType="Primary"
        ButtonText="Guardar Usuario"
        ButtonCommand="{Binding SaveUserCommand}"
        LeftIcon="💾"
        Margin="0,5"/>
    
    <!-- Botón éxito -->
    <controls:StandardButtonControl 
        ButtonType="Success"
        ButtonText="Aprobar Acceso"
        ButtonCommand="{Binding ApproveAccessCommand}"
        LeftIcon="✅"
        Margin="0,5"/>
    
    <!-- Botón peligro -->
    <controls:StandardButtonControl 
        ButtonType="Danger"
        ButtonText="Eliminar Usuario"
        ButtonCommand="{Binding DeleteUserCommand}"
        LeftIcon="🗑️"
        Margin="0,5"/>
    
    <!-- Botón secundario -->
    <controls:StandardButtonControl 
        ButtonType="Secondary"
        ButtonText="Cancelar"
        ButtonCommand="{Binding CancelCommand}"
        Margin="0,5"/>
    
    <!-- Botón con icono derecho -->
    <controls:StandardButtonControl 
        ButtonType="Info"
        ButtonText="Ver Reporte"
        ButtonCommand="{Binding ViewReportCommand}"
        RightIcon="📊"
        Margin="0,5"/>
    
    <!-- Botón light -->
    <controls:StandardButtonControl 
        ButtonType="Light"
        ButtonText="Editar"
        ButtonCommand="{Binding EditCommand}"
        LeftIcon="✏️"
        Margin="0,5"/>
</StackPanel>
```

## **7. USO EN VIEWMODELS**

```csharp
// En tu ViewModel
public ICommand SaveUserCommand { get; }
public ICommand DeleteUserCommand { get; }
public ICommand ApproveAccessCommand { get; }

public UserManagementViewModel()
{
    SaveUserCommand = new RelayCommand(SaveUser);
    DeleteUserCommand = new RelayCommand(DeleteUser, CanDeleteUser);
    ApproveAccessCommand = new RelayCommand(ApproveAccess);
}

private void SaveUser()
{
    // Lógica para guardar usuario
}

private void DeleteUser()
{
    // Lógica para eliminar usuario
}

private bool CanDeleteUser()
{
    return SelectedUser != null;
}
```

## **8. VENTAJAS DE ESTE ENFOQUE**

### **✅ Consistencia Total:**
- Mismos colores para cada tipo en toda la aplicación
- Mismo comportamiento y animaciones
- Mismo spacing y tipografía

### **✅ Mantenibilidad:**
- Cambias un color en el Converter → Actualiza en TODOS los botones
- Modificas el Template → Todos los botones se actualizan

### **✅ Productividad:**
```xml
<!-- En lugar de esto: -->
<Button Content="Guardar" Background="#2563EB" Foreground="White" Padding="16,10" .../>

<!-- Usas esto: -->
<controls:StandardButtonControl ButtonType="Primary" ButtonText="Guardar"/>
```

### **✅ Flexibilidad:**
- Fácil agregar nuevos tipos de botón
- Icons opcionales
- Customización granular cuando necesitas

**¿Quieres que agregue algún tipo específico de botón o modifique alguna funcionalidad?**