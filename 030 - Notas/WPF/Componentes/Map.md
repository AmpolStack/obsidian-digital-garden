---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2025-11-30
updated: 2026-04-06
---

 STRUCTURE:
 
 ```text
 AccessControl.WPF/
├── Views/
│   ├── Windows/
│   │   ├── MainWindow.xaml
│   │   ├── LoginWindow.xaml
│   │   └── ReportWindow.xaml
│   └── Controls/
│       ├── Common/
│       │   ├── HeaderControl.xaml
│       │   ├── SidebarControl.xaml
│       │   ├── UserCardControl.xaml
│       │   └── AforoIndicatorControl.xaml
│       ├── Login/
│       │   ├── LoginFormControl.xaml
│       │   └── PasswordChangeControl.xaml
│       ├── Access/
│       │   ├── AccessRegisterControl.xaml
│       │   └── AccessHistoryControl.xaml
│       └── Management/
│           ├── UserManagementControl.xaml
│           ├── EstablishmentManagementControl.xaml
│           └── UserFormControl.xaml
├── Resources/
│   ├── Styles/
│   │   ├── Colors.xaml
│   │   ├── Fonts.xaml
│   │   ├── ButtonStyles.xaml
│   │   ├── TextStyles.xaml
│   │   └── CardStyles.xaml
│   ├── Converters/
│   │   ├── BooleanToVisibilityConverter.cs
│   │   ├── RoleToColorConverter.cs
│   │   └── CapacityToColorConverter.cs
│   └── Templates/
│       ├── DataTemplates.xaml
│       └── ControlTemplates.xaml
├── Services/
│   ├── NavigationService.cs
│   ├── DialogService.cs
│   └── NotificationService.cs
├── App.xaml
├── App.xaml.cs
└── Program.cs (opcional para .NET 6)
 ```
 