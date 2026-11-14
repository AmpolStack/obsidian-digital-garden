---
estado: seed
tags:
  - type/project
created: 2025-09-14
updated: 2026-04-06
---

Se tiene cómo estándar el Algoritmo `AES-256`, 
Se define con la interfaz `EncryptionService` y de la implementación  `AESEncryptionService`.

Por defecto este algoritmo tiene las siguientes configuraciones:
- Tipo: `GCM/NoPadding`
- Longitudes del `Key` en bytes: 128 - 192 - 256
- Longitudes del `TLen` en bytes: 98 - 112 - 120 - 128
- Se codifica en Base64 con un `BytesBuffer` junto con el `IV`.

Sus métodos reciben el objeto `EncryptConfig`, el cual por estándar se recomienda usar bajo `ConfigurationProperties` con las siguientes propiedades definidas:
```yml
encrypt:  
  iv:  
    length: 12  
    t-len: 128  
	secret-key: yourSecretKey
```


La codificación se realiza con el siguiente código:
```java
var buffer = ByteBuffer.allocate(iv.getIV().length + cipherBytes.length);  
buffer.put(iv.getIV());  
buffer.put(cipherBytes);  
var combined = buffer.array();  
return Base64.getEncoder().encodeToString(combined);
```

Por norma general se siguen las siguiente reglas con el `SQL` :

| Plaintext máximo (caracteres) | Total bytes (IV + ciphertext)     | Base64 (caracteres) | Recomendación SQL (Base64) |
| ----------------------------- | --------------------------------- | ------------------- | -------------------------- |
| ≤ 50                          | 16 + ceil((50*4)/16)*16 = 240     | 304                 | `VARCHAR(350)`             |
| ≤ 100                         | 16 + ceil((100*4)/16)*16 = 432    | 572                 | `VARCHAR(600)`             |
| 101-200                       | 16 + ceil((200*4)/16)*16 = 832    | 1104                | `VARCHAR(1200)`            |
| 201-256                       | 16 + ceil((256*4)/16)*16 = 1040   | 1404                | `VARCHAR(1450)`            |
| 257-512                       | 16 + ceil((512*4)/16)*16 = 2064   | 2768                | `VARCHAR(2800)` o `TEXT`   |
| 513-1024                      | 16 + ceil((1024*4)/16)*16 = 4112  | 5500                | `TEXT`                     |
| 1025-2048                     | 16 + ceil((2048*4)/16)*16 = 8208  | 10960               | `MEDIUMTEXT`               |
| 2049-4096                     | 16 + ceil((4096*4)/16)*16 = 16400 | 21884               | `MEDIUMTEXT`               |
| 4097-8192                     | 16 + ceil((8192*4)/16)*16 = 32784 | 43728               | `LONGTEXT`                 |
| > 8192                        | > 32784                           | > 43736             | `LONGBLOB`                 |
