---
estado: semilla
tags:
- Infrastructure
- Documentation
banner: https://i.pinimg.com/736x/08/ee/9a/08ee9a48582e0902d85b2494d84be8a4.jpg
created: 2026-11-12
updated: 2026-11-13
---

Este es un espacio personal que tengo con la finalidad de instruirme y documentar mi proceso de instalación de [[Arch Linux]], sin paquetes de instalación predefinidos ni nada por el estilo, la idea es instalarlo completamente desde 0 utilizando la ISO oficial.

## ISO
Si bien hay muchas maneras se bajar la ISO, y en general la comunidad de *Arch* sugiere mucho el instalarla por medio de *BitTorrent*, bajo la premisa de evitar instalar un cliente *Torrent* he decidido hacer uso de alguna de sus *Mirrors* oficiales, especialmente la siguiente: https://archlinux.juancho.com.ar/iso/2026.11.01/

> Hay una hosteada en Colombia pero me di cuenta tarde y ya había instalado la de Juancho

## Pasos

1. **Requisitos iniciales**
A considerar que se debe instalar [[Ventoy]] para poder "[[quemar o flashear]] el *USB*" con el *SO* y de esa manera instalarlo desde [[UEFI]], o en el caso de instanciarlo en maquina virtual (*VirtualBox* en mi caso) es necesario arrancar la maquina con la opción [[EFI]] activada, de esa manera el sistema emulará el comportamiento tal y como funcionaría desde *USB*.

Esta *USB* debe tener un ideal de *8GB* de almacenamiento para poder ejecutar y almacenar el *SO* sin ningún problema.

2. 