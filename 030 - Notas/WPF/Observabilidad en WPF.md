---
estado: seed
tags:
  - stack/backend
  - type/concept
created: 2025-11-28
updated: 2026-04-06
---

Aquí tienes **un informe completo, claro, ordenado y profesional**, que explica **Commands + Observables + Data Binding en WPF**, orientado a **MVVM**.  
Está redactado como documento técnico, listo para estudio o entrega.

---

# 📘 **Informe: Uso de Commands, Propiedades Observables e Integración con Data Binding en WPF (MVVM)**

## 1. Introducción

WPF (Windows Presentation Foundation) ofrece un potente sistema de **Data Binding**, el cual permite conectar la interfaz gráfica (View) con la lógica de negocio y presentación (ViewModel).  
Para lograr una separación clara de responsabilidades, el patrón **MVVM (Model–View–ViewModel)** utiliza tres elementos clave:

1. **Propiedades observables** → actualizan automáticamente la UI
    
2. **Commands** → permiten que la UI invoque comportamientos del ViewModel
    
3. **Bindings** → conectan View ↔ ViewModel sin acoplamiento
    

Estos tres elementos conforman la base de cualquier aplicación profesional en WPF.

---

# 2. Propiedades Observables

## 2.1. ¿Qué es una propiedad observable?

En WPF, una propiedad observable es una propiedad que **notifica a la UI cuando su valor cambia**.  
Esto permite que la interfaz se actualice automáticamente sin necesidad de escribir código en la vista.

Se implementan mediante la interfaz:

```csharp
public interface INotifyPropertyChanged
```

WPF escucha sus eventos para redibujar los controles vinculados.

---

## 2.2. Ejemplo de propiedad observable

```csharp
public class MainViewModel : INotifyPropertyChanged
{
    private string _username;

    public string Username
    {
        get => _username;
        set
        {
            if (_username != value)
            {
                _username = value;
                OnPropertyChanged(nameof(Username));
            }
        }
    }

    public event PropertyChangedEventHandler PropertyChanged;

    protected void OnPropertyChanged(string propertyName)
        => PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
}
```

Cuando el usuario escribe en el TextBox, WPF actualiza `Username`.  
Cuando el ViewModel modifica `Username`, WPF actualiza el TextBox.

Esto hace posible una UI **reactiva** sin código-behind.

---

# 3. Data Binding en WPF

El Data Binding es el mecanismo que permite que la View lea o escriba en las propiedades del ViewModel declaradas en el `DataContext`.

## 3.1. Ejemplo básico

```xml
<TextBox Text="{Binding Username}" />
```

Significa:

> “El TextBox mostrará y modificará la propiedad Username del DataContext.”

---

## 3.2. Modos de Binding

|Modo|Descripción|Uso típico|
|---|---|---|
|**OneWay**|La vista lee del ViewModel|Labels, TextBlocks|
|**TwoWay**|La vista lee y escribe al ViewModel|TextBox, CheckBox|
|**OneWayToSource**|Solo envía datos a la VM|Contadores o sensores|
|**OneTime**|Se lee solo una vez|Valores que nunca cambian|

Ejemplo especificando modo:

```xml
<TextBox Text="{Binding Username, Mode=TwoWay}" />
```

---

## 3.3. UpdateSourceTrigger

Controla **cuándo** se envía el valor al VM.

Ejemplos:

- `PropertyChanged` → cada modificación
    
- `LostFocus` → solo cuando sale del TextBox
    

```xml
<TextBox Text="{Binding Username, UpdateSourceTrigger=LostFocus}" />
```

---

# 4. Commands en WPF

Los **Commands** reemplazan a los eventos (`Click`, `Changed`, etc.) cuando se usa MVVM.

## 4.1. ¿Qué es un Command?

Un Command es un objeto que implementa:

```csharp
public interface ICommand
```

Y permite:

- Ejecutar acciones del ViewModel desde la UI
    
- Habilitar/deshabilitar botones automáticamente
    
- No usar code-behind
    

---

## 4.2. RelayCommand (implementación común)

```csharp
public class RelayCommand : ICommand
{
    private readonly Action _execute;
    private readonly Func<bool> _canExecute;

    public RelayCommand(Action execute, Func<bool> canExecute = null)
    {
        _execute = execute;
        _canExecute = canExecute;
    }

    public bool CanExecute(object parameter)
        => _canExecute?.Invoke() ?? true;

    public void Execute(object parameter)
        => _execute();

    public event EventHandler CanExecuteChanged;
}
```

---

# 5. Ejemplo completo: Binding + ObservableProperty + Command

### 5.1. ViewModel

```csharp
public class MainViewModel : INotifyPropertyChanged
{
    private string _username;
    public string Username
    {
        get => _username;
        set { _username = value; OnPropertyChanged(nameof(Username)); }
    }

    public ICommand SearchCommand { get; }

    public MainViewModel()
    {
        SearchCommand = new RelayCommand(Search, CanSearch);
    }

    private void Search()
    {
        // Lógica de búsqueda
        Console.WriteLine($"Buscando usuario: {Username}");
    }

    private bool CanSearch()
    {
        return !string.IsNullOrWhiteSpace(Username);
    }

    public event PropertyChangedEventHandler PropertyChanged;
    protected void OnPropertyChanged(string name)
        => PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
}
```

---

### 5.2. View (XAML)

```xml
<StackPanel Margin="20">
    <TextBox Text="{Binding Username, UpdateSourceTrigger=PropertyChanged}" />

    <Button Content="Buscar"
            Command="{Binding SearchCommand}" />
</StackPanel>
```

Aquí ocurre:

- El TextBox se enlaza a `Username`
    
- Cada cambio actualiza la propiedad
    
- El botón ejecuta `SearchCommand`
    
- `CanSearch()` automáticamente habilita o deshabilita el botón
    

---

# 6. Interaction entre Binding, Commands y Observables

### 📌 **Propiedades observables**

Actualizan **automáticamente** la UI cuando cambian.

### 📌 **Data Binding**

Conecta controles UI con propiedades del VM y comandos.

### 📌 **Commands**

Permiten a la UI ejecutar acciones del VM sin lógica en la vista.

Todo está **desacoplado**, es **testeable**, y sigue el patrón **MVVM**.

Ejemplo del flujo:

1. Usuario escribe en un TextBox
    
2. Binding actualiza `Username`
    
3. `Username` dispara `PropertyChanged`
    
4. WPF refresca controles conectados
    
5. El botón recalcula `CanExecutes`
    
6. Usuario hace clic → Command ejecuta método del VM
    

---

# 7. Buenas prácticas

✔ Siempre implementar `INotifyPropertyChanged`  
✔ Preferir `UpdateSourceTrigger=PropertyChanged` para inputs en tiempo real  
✔ Nunca colocar lógica en code-behind (excepto UI pura)  
✔ Commands para toda interacción del usuario  
✔ Usar `CanExecute` para habilitar/deshabilitar UI  
✔ Mantener ViewModel libre de referencias a la View

---

# 8. Conclusión

Los **Commands**, las **propiedades observables** y el **Data Binding** son la base del desarrollo moderno con WPF y MVVM.  
Trabajan juntos para:

- Actualizar automáticamente la interfaz
    
- Disparar acciones desde la UI sin acoplamiento
    
- Mantener la aplicación escalable, mantenible y testeable
    

Este enfoque permite construir aplicaciones robustas y profesionales, siguiendo las mejores prácticas del ecosistema WPF.

---

Si quieres, puedo prepararte:

✅ Un proyecto completo CRUD con MVVM  
✅ Un ejemplo usando MVVM Toolkit (más moderno)  
✅ Un diagrama explicativo (View ↔ Binding ↔ ViewModel)  
¿Deseas alguno?