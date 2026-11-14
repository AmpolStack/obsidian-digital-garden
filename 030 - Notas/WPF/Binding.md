---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2025-11-28
updated: 2026-04-06
---

Perfecto — vamos a recorrer **TODO** lo importante del _binding_ en WPF de forma práctica y completa. Te explico los conceptos, la sintaxis, los modos, los escenarios reales (ViewModel, Commands, Collections), errores comunes, depuración y buenas prácticas. Mucho ejemplo de XAML y C# para que lo puedas copiar y pegar.

---

# 1) ¿Qué es el _binding_ en WPF?

El _binding_ conecta **una propiedad del UI (target)** con **una fuente de datos (source)**.  
WPF resuelve automáticamente actualizaciones (UI ←→ data) sin que escribas código para sincronizar valores.

- Target: una `DependencyProperty` de un control (p. ej. `TextBox.Text`, `Button.Command`, `ItemsControl.ItemsSource`).
    
- Source: puede ser una propiedad CLR del ViewModel, un recurso, otra control (ElementName), un BindingExpression, un `StaticResource`, un `RelativeSource`, etc.
    
- El binding se declara en XAML (o en código) y WPF se encarga de la sincronización.
    

---

# 2) DataContext: la raíz de la mayoría de bindings

`DataContext` es el objeto “por defecto” donde se resuelven las rutas de binding (Path).

```xml
<Window DataContext="{StaticResource MainViewModel}">
  <TextBox Text="{Binding Name}" />
</Window>
```

Significa: `Name` se resuelve en `MainViewModel.Name`.  
**DataContext se hereda**: si lo pones en la ventana, todos los hijos lo ven.

---

# 3) Sintaxis básica de Binding

```xml
<TextBox Text="{Binding Path=Nombre, Mode=TwoWay, UpdateSourceTrigger=PropertyChanged}" />
```

Abreviada: `{Binding Nombre}` es lo mismo que `Path=Nombre`.

Campos importantes del markup:

- `Path` — la propiedad del source (`Customer.Address.Street`, `Orders[0].Price`)
    
- `Mode` — OneWay, TwoWay, OneTime, OneWayToSource
    
- `UpdateSourceTrigger` — cuándo actualizar el source (Default varía: `TextBox.Text` por defecto es `LostFocus`)
    
- `Converter` — para transformar valores con `IValueConverter`
    
- `StringFormat` — formato simple para mostrar
    
- `FallbackValue` / `TargetNullValue` — valores alternativos
    
- `RelativeSource`, `ElementName`, `Source` — para localizar la fuente
    

---

# 4) Modos de Binding (qué hacen)

|Modo|Qué hace|Casos típicos|
|---|---|---|
|OneWay|Source → Target|Labels, TextBlocks, vistas que muestran datos|
|TwoWay|Source ↔ Target|Edición (TextBox en formularios), SelectedItem|
|OneTime|Una vez al cargar|Templates estáticos, datos que no cambian|
|OneWayToSource|Target → Source|Rare: controles que únicamente escriben en el VM|

**Defaults:** algunos controles tienen default mode distinto (p. ej. `TextBox.Text` suele ser TwoWay si DataContext soporta set; `TextBlock.Text` es OneWay).

---

# 5) UpdateSourceTrigger

Controla cuándo se escribe en el source:

- `Default` — depende de la propiedad (TextBox suele ser `LostFocus`)
    
- `PropertyChanged` — se actualiza en cada tecla
    
- `LostFocus` — al perder foco
    
- `Explicit` — sólo cuando llamas `bindingExpression.UpdateSource()`
    

Ejemplo para validar en vivo:

```xml
<TextBox Text="{Binding Nombre, UpdateSourceTrigger=PropertyChanged}" />
```

---

# 6) INotifyPropertyChanged — la notificación del ViewModel

Si quieres que la UI se actualice cuando una propiedad cambia en el ViewModel, implementa:

```csharp
public class VM : INotifyPropertyChanged
{
    public event PropertyChangedEventHandler? PropertyChanged;
    protected void OnPropertyChanged([CallerMemberName] string? name = null)
        => PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));

    private string _name;
    public string Name
    {
        get => _name;
        set { if (_name != value) { _name = value; OnPropertyChanged(); } }
    }
}
```

WPF escucha `PropertyChanged` y refresca bindings OneWay/TwoWay que apunten a esa propiedad.

---

# 7) Binding Path — acceso a subpropiedades y colecciones

Rutas válidas:

- `Customer.Name`
    
- `Order.LineItems[0].Price`
    
- `Address.Street.Length`
    
- `DataContext.SomeCollection[SelectedIndex]` (con cuidado)
    

Si alguna parte de la ruta es `null`, el binding no lanzará excepción en tiempo de ejecución — el binding falla (se ve en output de debug).

---

# 8) ElementName y RelativeSource

Para enlazar entre controles:

**ElementName**

```xml
<TextBox x:Name="tb"/>
<TextBlock Text="{Binding Text, ElementName=tb}" />
```

**RelativeSource (FindAncestor)**

```xml
<TextBlock Text="{Binding Path=DataContext.MyProp, RelativeSource={RelativeSource AncestorType=Window}}" />
```

**Self reference**

```xml
<TextBox Text="{Binding Path=Width, RelativeSource={RelativeSource Self}}" />
```

---

# 9) Binding en código

```csharp
var binding = new Binding("Name") { Source = viewModel, Mode = BindingMode.TwoWay };
BindingOperations.SetBinding(textBox, TextBox.TextProperty, binding);
```

Para casos dinámicos o cuando creas controls en runtime.

---

# 10) Conversores (IValueConverter) y MultiBinding

**IValueConverter** transforma value ↔ target:

```csharp
public class BoolToVisibilityConverter : IValueConverter
{
    public object Convert(object value, Type targetType, object param, CultureInfo c)
        => (bool)value ? Visibility.Visible : Visibility.Collapsed;

    public object ConvertBack(object value, Type targetType, object param, CultureInfo c)
        => (Visibility)value == Visibility.Visible;
}
```

Uso:

```xml
<TextBlock Visibility="{Binding IsVisible, Converter={StaticResource BoolToVisibilityConverter}}" />
```

**MultiBinding** con `IMultiValueConverter` para derivar valor de varias fuentes.

---

# 11) Validación con binding

- `IDataErrorInfo` (sencillo, sin async)
    
- `INotifyDataErrorInfo` (soporta validaciones asíncronas y múltiples errores por prop)
    
- ValidatesOnExceptions, ValidatesOnDataErrors en Binding.
    

Ejemplo:

```xml
<TextBox Text="{Binding Email, ValidatesOnDataErrors=True, UpdateSourceTrigger=PropertyChanged}" />
```

Puedes usar `Validation.ErrorTemplate` para mostrar UI personalizada de error.

---

# 12) Binding a colecciones y plantillas

- `ItemsControl.ItemsSource` ← `ObservableCollection<T>` (devuelve notificaciones de add/remove)
    
- `DataTemplate` define UI por tipo:
    

```xml
<ItemsControl ItemsSource="{Binding Items}">
    <ItemsControl.ItemTemplate>
        <DataTemplate>
            <TextBlock Text="{Binding Title}" />
        </DataTemplate>
    </ItemsControl.ItemTemplate>
</ItemsControl>
```

Para listas grandes: usar `VirtualizingStackPanel` (por defecto en ListBox/ListView) para mejorar rendimiento.

---

# 13) Commands y binding

Botones y controles usan `ICommand`:

ViewModel:

```csharp
public ICommand SaveCommand { get; }
public VM() { SaveCommand = new RelayCommand(_ => Save(), _ => CanSave()); }
```

XAML:

```xml
<Button Content="Guardar" Command="{Binding SaveCommand}" CommandParameter="{Binding SelectedItem}" />
```

`CanExecute` controla habilitado/deshabilitado del control; dispara `CanExecuteChanged`.

---

# 14) Binding a propiedades de dependencia (DependencyProperty)

Los targets son `DependencyProperty`. Son necesarios para que el motor de WPF soporte binding, animaciones, estilos, triggers, etc. Ejemplo: `TextBox.TextProperty` es DP.

Cuando haces un `SetBinding`, lo que realmente haces es registrar un BindingExpression en esa DP.

---

# 15) MultiBinding, PriorityBinding y BindingGroup

- `MultiBinding` → combina varios sources.
    
- `PriorityBinding` → prueba varios bindings en orden hasta encontrar valor válido.
    
- `BindingGroup` → agrupar validaciones entre múltiples propiedades antes de commit (útil para formularios transaccionales).
    

---

# 16) Errores comunes y cómo diagnosticar

- Binding silencioso falla: mira la salida de Visual Studio (Output) — WPF imprime mensajes de binding.
    
- Habilita trazas:
    

```xml
<TextBlock Text="{Binding Foo, PresentationTraceSources.TraceLevel=High}" />
```

- `BindingExpression` en código: `BindingOperations.GetBindingExpression(textBox, TextBox.TextProperty)` y `UpdateSource()`.
    

---

# 17) Performance y buenas prácticas

- Evita bindings excesivos en listas sin virtualización.
    
- Usa `ObservableCollection<T>` para ItemsSource (no `List<T>`).
    
- Usa `UpdateSourceTrigger=PropertyChanged` con cuidado (puede disparar muchas operaciones).
    
- Reutiliza converters como `StaticResource`.
    
- Evita `ElementName` grandes en árboles complejos (use `RelativeSource`).
    
- Minimiza uso de `ValueConverters` pesados en litros de items; preprocesa datos si es intensivo.
    

---

# 18) Binding asíncrono y Tasks

Puedes bindear a una propiedad que sea `Task<T>` y usar `Async` markup extension en frameworks modernos, pero el patrón recomendado es:

- Tener una propiedad `T Result` y exponer `IsLoading` + `LoadAsync()` en VM.
    
- O usar `AsyncCommand` para cargar datos.
    

---

# 19) Depuración: rastrear problemas

- Revisa Output window (buscar `System.Windows.Data` errores).
    
- Usa `PresentationTraceSources.TraceLevel=High`.
    
- Usa `Snoop` o `WPF Inspector` para inspeccionar DataContext y bindings en runtime.
    
- `BindingOperations.EnableCollectionSynchronization` para colecciones accedidas desde varios hilos.
    

---

# 20) Ejemplo completo — ViewModel + XAML + RelayCommand

**ViewModel**

```csharp
public class MainViewModel : INotifyPropertyChanged
{
    private string _name;
    public string Name
    {
        get => _name;
        set { if (_name != value) { _name = value; OnPropertyChanged(); } }
    }

    public ObservableCollection<string> Items { get; } = new();

    public ICommand AddCommand { get; }

    public MainViewModel()
    {
        AddCommand = new RelayCommand(_ => Add(), _ => !string.IsNullOrWhiteSpace(Name));
    }

    private void Add()
    {
        Items.Add(Name);
        Name = string.Empty;
        // lanzar CanExecuteChanged de AddCommand si tu RelayCommand soporta eso
    }

    public event PropertyChangedEventHandler? PropertyChanged;
    protected void OnPropertyChanged([CallerMemberName] string? name = null)
        => PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
}
```

**XAML**

```xml
<Window ...>
  <Window.DataContext>
    <local:MainViewModel />
  </Window.DataContext>

  <StackPanel Margin="20">
    <TextBox Text="{Binding Name, UpdateSourceTrigger=PropertyChanged}" Width="200"/>
    <Button Content="Add" Command="{Binding AddCommand}" Width="100" Margin="0,5"/>
    <ListBox ItemsSource="{Binding Items}" Width="200" Height="150"/>
  </StackPanel>
</Window>
```

---

# 21) Tips avanzados / pitfalls

- `BindingMode=TwoWay` requiere setter público.
    
- No hagas lógica pesada en eventos de setter (usa comandos/async).
    
- Evita `DataContext = this` dentro de control si luego necesitas DI; mejor inyecta ViewModel.
    
- Evita ciclos: binding de control A a B y B a A sin control puede crear loops si no controlas.
    
- `PropertyChanged?.Invoke` con `CallerMemberName` reduce errores de `nameof`.
    
- Para evitar memory leaks: si suscribes eventos en ViewModel a eventos estáticos, desuscríbete.
    

---

# 22) Checklist rápido para problemas de binding

1. ¿DataContext correctamente establecido?
    
2. ¿Path correcto y propiedad con getter/setter?
    
3. ¿INotifyPropertyChanged implementado?
    
4. ¿Modo adecuado (TwoWay si editas)?
    
5. ¿UpdateSourceTrigger correcto?
    
6. ¿Hay errores en Output (binding failures)?
    
7. ¿Necesitas converter o Null-handling?
    
8. ¿Colección es ObservableCollection?
    

---

# 23) Resumen (lo esencial)

- El binding es la columna vertebral de MVVM en WPF.
    
- `DataContext` hereda y es la forma más cómoda de exponer VM a la vista.
    
- `INotifyPropertyChanged` + `ObservableCollection` son necesarios para cambios reactivos.
    
- Usa `ICommand` para reemplazar eventos y mantener la vista “tonta”.
    
- Aprende `ElementName`, `RelativeSource`, `Converter` y `UpdateSourceTrigger`.
    
- Depura con Output y `PresentationTraceSources`.
    

---

Si quieres, **te armo un proyecto-minitutorial** con:

- MVVM + DI mínimo,
    
- ejemplo de validación (INotifyDataErrorInfo),
    
- AsyncCommand y carga de Items,
    
- DataTemplate y un converter.
    

Dime y te lo dejo listo para pegar en tu solución.