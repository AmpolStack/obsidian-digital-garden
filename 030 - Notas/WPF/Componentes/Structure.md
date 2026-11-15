---
status: seed
tags:
  - stack/backend
  - type/concept
created: 2025-11-30
updated: 2026-04-06
---

```text
AccessControlApp/
├── Core/
│   ├── Models/
│   │   ├── Entities/
│   │   │   ├── User.cs
│   │   │   ├── Establishment.cs
│   │   │   └── AccessRecord.cs
│   │   └── DTOs/
│   │       ├── LoginResultDto.cs
│   │       ├── UserDto.cs
│   │       └── CapacityInfoDto.cs
│   ├── ViewModels/
│   │   ├── Base/
│   │   │   └── ViewModelBase.cs
│   │   ├── LoginViewModel.cs
│   │   ├── MainViewModel.cs
│   │   ├── UserManagementViewModel.cs
│   │   └── AccessControlViewModel.cs
│   └── Interfaces/
│       ├── Services/
│       │   ├── IAuthenticationService.cs
│       │   ├── IUserService.cs
│       │   └── IAccessControlService.cs
│       └── Repositories/
│           ├── IUserRepository.cs
│           └── IEstablishmentRepository.cs
├── Infrastructure/
│   ├── Services/
│   │   ├── AuthenticationService.cs
│   │   ├── UserService.cs
│   │   └── AccessControlService.cs
│   ├── Repositories/
│   │   ├── UserRepository.cs
│   │   └── EstablishmentRepository.cs
│   └── Database/
│       ├── AppDbContext.cs
│       └── Configurations/
├── Views/
│   ├── Windows/
│   │   ├── MainWindow.xaml
│   │   └── LoginWindow.xaml
│   └── Controls/
│       ├── Common/
│       │   ├── StandardButtonControl.xaml
│       │   ├── UserCardControl.xaml
│       │   └── AforoIndicatorControl.xaml
│       ├── Login/
│       │   └── LoginFormControl.xaml
│       └── Management/
│           └── UserManagementControl.xaml
├── Resources/
│   ├── Styles/
│   │   ├── Colors.xaml
│   │   ├── Fonts.xaml
│   │   └── ButtonStyles.xaml
│   └── Converters/
│       ├── BooleanToVisibilityConverter.cs
│       └── RoleToColorConverter.cs
├── Services/
│   ├── NavigationService.cs
│   └── DialogService.cs
└── App.xaml
```